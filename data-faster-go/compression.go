package main

import (
	"bytes"
	"io"
	"io/fs"
	"mime"
	"net/http"
	urlpath "path"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/andybalholm/brotli"
	"github.com/benbjohnson/hashfs"
	"github.com/klauspost/compress/zstd"
)

type encoders struct {
	br   chan *brotli.Writer
	zstd *zstd.Encoder
}

func newEncoders(window, quality int, level zstd.EncoderLevel, parallel int) (*encoders, error) {
	z, err := zstd.NewWriter(nil, zstd.WithWindowSize(1<<window), zstd.WithEncoderLevel(level), zstd.WithEncoderConcurrency(parallel))
	if err != nil {
		return nil, err
	}
	writers := make(chan *brotli.Writer, parallel)
	for range parallel {
		writers <- brotli.NewWriterOptions(io.Discard, brotli.WriterOptions{Quality: quality, LGWin: window})
	}
	return &encoders{zstd: z, br: writers}, nil
}

func (e *encoders) encode(coding string, raw []byte) ([]byte, error) {
	if coding == "zstd" {
		return e.zstd.EncodeAll(raw, nil), nil
	}
	return e.encodeBrotli(raw, 0)
}

func (e *encoders) encodeBrotli(raw []byte, flushAt int) ([]byte, error) {
	var buf bytes.Buffer
	writer := <-e.br
	defer func() { writer.Reset(io.Discard); e.br <- writer }()
	writer.Reset(&buf)
	if flushAt > 0 {
		if _, err := writer.Write(raw[:flushAt]); err != nil {
			return nil, err
		}
		if err := writer.Flush(); err != nil {
			return nil, err
		}
		raw = raw[flushAt:]
	}
	if n, err := writer.Write(raw); err != nil || n != len(raw) {
		if err != nil {
			return nil, err
		}
		return nil, io.ErrShortWrite
	}
	if err := writer.Close(); err != nil {
		return nil, err
	}
	return buf.Bytes(), nil
}

// An early frame lets the browser parse visible HTML before a large document arrives.
func (e *encoders) encodeHTML(coding string, raw []byte, home bool) ([]byte, error) {
	firstFrame := 8 << 10
	if home {
		// The inline stylesheet and navigation precede the homepage heading.
		firstFrame = 32 << 10
	}
	if home && coding == "br" {
		// Let the browser paint the heading while the rest of the catalog arrives.
		stop := bytes.Index(raw, []byte("</h1>"))
		if stop >= 0 {
			return e.encodeBrotli(raw, stop+len("</h1>"))
		}
	}
	if coding == "zstd" && len(raw) > firstFrame {
		body := e.zstd.EncodeAll(raw[:firstFrame], nil)
		return e.zstd.EncodeAll(raw[firstFrame:], body), nil
	}
	if coding == "identity" {
		return raw, nil
	}
	return e.encode(coding, raw)
}

// On equal client preferences, use the faster live encoder (zstd) or the smaller static variant (br).
func selectCoding(w http.ResponseWriter, r *http.Request, prefer string) (string, bool) {
	w.Header().Add("Vary", "Accept-Encoding")
	q := map[string]float64{}
	for _, header := range r.Header.Values("Accept-Encoding") {
		for item := range strings.SplitSeq(strings.ToLower(header), ",") {
			name, param, hasParam := strings.Cut(item, ";")
			weight := 1.0
			if hasParam {
				k, value, ok := strings.Cut(param, "=")
				if !ok || strings.TrimSpace(k) != "q" {
					continue
				}
				v, err := strconv.ParseFloat(strings.TrimSpace(value), 64)
				if err != nil || !(v >= 0 && v <= 1) {
					continue
				}
				weight = v
			}
			q[strings.TrimSpace(name)] = weight
		}
	}
	other := "br"
	if prefer == "br" {
		other = "zstd"
	}
	best := ""
	maxWeight := 0.0
	for _, coding := range []string{prefer, other, "identity"} {
		weight, set := q[coding]
		if !set {
			weight = q["*"]
			if coding == "identity" {
				if wildcard, present := q["*"]; !present || wildcard > 0 {
					if best != "" {
						continue
					}
					weight = 1
				}
			}
		}
		if weight > maxWeight {
			best, maxWeight = coding, weight
		}
	}
	if best == "" {
		http.Error(w, "No acceptable content encoding", http.StatusNotAcceptable)
		return "", false
	}
	return best, true
}

func (e *encoders) write(w http.ResponseWriter, r *http.Request, coding string, raw []byte) error {
	if coding != "identity" {
		buf, err := e.encode(coding, raw)
		if err != nil {
			return err
		}
		raw = buf
	}
	return writeRepresentation(w, r, coding, raw)
}

func writeRepresentation(w http.ResponseWriter, r *http.Request, coding string, raw []byte) error {
	if coding != "identity" {
		w.Header().Set("Content-Encoding", coding)
	}
	w.Header().Set("Content-Length", strconv.Itoa(len(raw)))
	if r.Method == http.MethodHead {
		return nil
	}
	n, err := w.Write(raw)
	if err == nil && n != len(raw) {
		return io.ErrShortWrite
	}
	return err
}

// Static files are compressed once at startup, so they get the best Brotli (quality 11) and zstd levels.
var staticHandler = sync.OnceValues(func() (http.Handler, error) {
	encoder, err := newEncoders(16, 11, zstd.SpeedBestCompression, 1)
	if err != nil {
		return nil, err
	}
	defer encoder.zstd.Close()
	mux := http.NewServeMux()
	mux.Handle("/", hashfs.FileServer(staticFiles))
	err = fs.WalkDir(assets, "static", func(name string, entry fs.DirEntry, err error) error {
		if err != nil || entry.IsDir() {
			return err
		}
		raw, err := assets.ReadFile(name)
		if err != nil {
			return err
		}
		variants := map[string][]byte{"identity": raw}
		for _, coding := range []string{"br", "zstd"} {
			variants[coding], err = encoder.encode(coding, raw)
			if err != nil {
				return err
			}
		}
		hashed := "/" + staticFiles.HashName(name)
		contentType := mime.TypeByExtension(urlpath.Ext(name))
		if contentType == "" {
			contentType = http.DetectContentType(raw)
		}
		handler := func(w http.ResponseWriter, r *http.Request) {
			coding, ok := selectCoding(w, r, "br")
			if !ok {
				return
			}
			if r.URL.Path == hashed {
				w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
			}
			w.Header().Set("ETag", strconv.Quote(urlpath.Base(hashed)+"-"+coding))
			w.Header().Set("Content-Type", contentType)
			buf := variants[coding]
			if coding != "identity" {
				w.Header().Set("Content-Encoding", coding)
			}
			http.ServeContent(w, r, name, time.Time{}, bytes.NewReader(buf))
		}
		mux.HandleFunc(hashed, handler)
		mux.HandleFunc("/"+name, handler)
		return nil
	})
	return mux, err
})
