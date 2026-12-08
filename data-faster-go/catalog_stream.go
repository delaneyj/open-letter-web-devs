package main

import (
	"bytes"
	"context"
	"net/http"
	"strconv"

	"github.com/andybalholm/brotli"
	"github.com/klauspost/compress/zstd"
	"github.com/starfederation/datastar-go/datastar"
)

// Each representation is a complete SSE response with a flush boundary after
// each group of collections. All clients read the same immutable byte slices.
type catalogStream map[string][][]byte

func newCatalogStream(ctx context.Context, catalog []section) (catalogStream, error) {
	var brBuf, zstdBuf bytes.Buffer
	br := brotli.NewWriterOptions(&brBuf, brotli.WriterOptions{Quality: 5, LGWin: 17})
	z, err := zstd.NewWriter(&zstdBuf, zstd.WithEncoderConcurrency(1), zstd.WithWindowSize(1<<17))
	if err != nil {
		return nil, err
	}

	stream := catalogStream{}
	frame := fragmentResponse{header: make(http.Header)}
	events := datastar.NewSSE(&frame, (&http.Request{}).WithContext(ctx))
	for first := 1; first < len(catalog); first += 3 {
		end := min(first+3, len(catalog))
		frame.Reset()
		if err := events.PatchElementTempl(catalogBlocks(catalog[first:end], first)); err != nil {
			return nil, err
		}
		raw := bytes.Clone(frame.Bytes())
		stream["identity"] = append(stream["identity"], raw)
		if _, err := br.Write(raw); err != nil {
			return nil, err
		}
		if _, err := z.Write(raw); err != nil {
			return nil, err
		}
		if err := br.Flush(); err != nil {
			return nil, err
		}
		if err := z.Flush(); err != nil {
			return nil, err
		}
		stream["br"] = append(stream["br"], bytes.Clone(brBuf.Bytes()))
		stream["zstd"] = append(stream["zstd"], bytes.Clone(zstdBuf.Bytes()))
		brBuf.Reset()
		zstdBuf.Reset()
	}
	if err := br.Close(); err != nil {
		return nil, err
	}
	if err := z.Close(); err != nil {
		return nil, err
	}
	stream["br"] = append(stream["br"], brBuf.Bytes())
	stream["zstd"] = append(stream["zstd"], zstdBuf.Bytes())
	return stream, nil
}

func (s catalogStream) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	coding, ok := selectCoding(w, r, "br")
	if !ok {
		return
	}
	chunks := s[coding]
	total := 0
	for _, chunk := range chunks {
		total += len(chunk)
	}
	w.Header().Set("Content-Type", "text/event-stream")
	w.Header().Set("Cache-Control", "private, max-age=15, no-transform")
	w.Header().Set("X-Accel-Buffering", "no")
	w.Header().Set("Content-Length", strconv.Itoa(total))
	if coding != "identity" {
		w.Header().Set("Content-Encoding", coding)
	}
	if r.Method == http.MethodHead {
		return
	}
	controller := http.NewResponseController(w)
	for _, chunk := range chunks {
		if len(chunk) == 0 {
			continue
		}
		if _, err := w.Write(chunk); err != nil {
			return
		}
		if err := controller.Flush(); err != nil {
			return
		}
	}
}
