package main

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"errors"
	"fmt"
	"image"
	_ "image/jpeg"
	_ "image/png"
	"io"
	"log"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"strconv"
	"time"

	lru "github.com/hashicorp/golang-lru/v2"
	_ "golang.org/x/image/webp"
	"golang.org/x/sync/singleflight"
)

// Sources come from the seeded catalog. Image requests can only select a known source and size.
type catalogImages struct {
	codecs   *encoders
	variants *lru.Cache[string, []byte]
	prepared map[string]map[string][]byte
	dir      string
	keys     map[string]string
	sources  map[string]string
	pending  singleflight.Group
	slots    chan struct{}
	client   *http.Client
}

func newCatalogImages(databasePath string, codecs *encoders) (*catalogImages, error) {
	variants, err := lru.New[string, []byte](1200)
	if err != nil {
		return nil, err
	}
	return &catalogImages{
		variants: variants, codecs: codecs,
		dir:     filepath.Join(filepath.Dir(databasePath), "data-faster-go-images"),
		keys:    make(map[string]string),
		sources: make(map[string]string),
		slots:   make(chan struct{}, 8),
		client:  &http.Client{Timeout: 15 * time.Second},
	}, nil
}

func (im *catalogImages) register(urls []string) {
	for _, src := range urls {
		hash := sha256.Sum256([]byte(src))
		key := hex.EncodeToString(hash[:16]) + ".webp"
		im.keys[src] = key
		im.sources[key] = src
	}
}

func (im *catalogImages) path(src string, size int) string {
	if key, ok := im.keys[src]; ok {
		return "/img/" + strconv.Itoa(size) + "/" + key
	}
	return ""
}

// Reuse the same WebP as the standalone route. A missing rendition keeps the normal image URL.
func (im *catalogImages) inlineHero(imagePath string) string {
	const maxSize = 32 << 10
	file, err := os.Open(filepath.Join(im.dir, "256", filepath.Base(imagePath)))
	if err != nil {
		return ""
	}
	defer file.Close()
	body, err := io.ReadAll(io.LimitReader(file, maxSize+1))
	if err != nil || len(body) == 0 || len(body) > maxSize {
		return ""
	}
	return "data:image/webp;base64," + base64.StdEncoding.EncodeToString(body)
}

func imageTag(size, key, coding string) string {
	tag := size + "-" + key
	if coding != "identity" {
		tag += "-" + coding
	}
	return tag
}

func (im *catalogImages) serve(w http.ResponseWriter, r *http.Request) {
	key, size := r.PathValue("key"), r.PathValue("size")
	src, ok := im.sources[key]
	if !ok || (size != "40" && size != "48" && size != "256") {
		http.NotFound(w, r)
		return
	}
	coding, ok := selectCoding(w, r, "zstd")
	if !ok {
		return
	}
	tag := imageTag(size, key, coding)
	data, hit := im.prepared[size][tag]
	if !hit {
		data, hit = im.variants.Get(tag)
	}
	if !hit {
		done := im.pending.DoChan(tag, func() (any, error) {
			if cached, ok := im.variants.Get(tag); ok {
				return cached, nil
			}
			file := filepath.Join(im.dir, size, key)
			var raw []byte
			var err error
			if coding != "identity" {
				raw, err = os.ReadFile(file + "." + coding)
				if err != nil && !errors.Is(err, os.ErrNotExist) {
					return nil, err
				}
			}
			if raw == nil {
				raw, err = os.ReadFile(file)
				if errors.Is(err, os.ErrNotExist) {
					ctx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), 30*time.Second)
					defer cancel()
					if err = im.prepare(ctx, src, size, file); err != nil {
						return nil, err
					}
					raw, err = os.ReadFile(file)
				}
				if err != nil {
					return nil, err
				}
				if coding != "identity" {
					raw, err = im.codecs.encode(coding, raw)
					if err != nil {
						return nil, err
					}
				}
			}
			im.variants.Add(tag, raw)
			return raw, nil
		})
		select {
		case <-r.Context().Done():
			return
		case result := <-done:
			if result.Err != nil {
				log.Printf("image %s/%s: %v", size, key, result.Err)
				http.Error(w, "Image temporarily unavailable", http.StatusBadGateway)
				return
			}
			data = result.Val.([]byte)
		}
	}
	w.Header().Set("Content-Type", "image/webp")
	w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
	w.Header().Set("ETag", strconv.Quote(tag))
	// ServeContent handles byte ranges and conditional requests.
	if r.Header.Get("Range") == "" && r.Header.Get("If-Match") == "" && r.Header.Get("If-None-Match") == "" {
		w.Header().Set("Accept-Ranges", "bytes")
		if err := writeRepresentation(w, r, coding, data); err != nil {
			log.Printf("write image %s: %v", key, err)
		}
		return
	}
	if coding != "identity" {
		w.Header().Set("Content-Encoding", coding)
	}
	http.ServeContent(w, r, key, time.Time{}, bytes.NewReader(data))
}

func (im *catalogImages) prepare(ctx context.Context, src, size, file string) error {
	_, err, _ := im.pending.Do(file, func() (any, error) {
		if _, err := os.Stat(file); !errors.Is(err, os.ErrNotExist) {
			return nil, err
		}
		select {
		case im.slots <- struct{}{}:
			defer func() { <-im.slots }()
		case <-ctx.Done():
			return nil, ctx.Err()
		}
		return nil, im.convert(ctx, src, size, file)
	})
	return err
}

func (im *catalogImages) convert(ctx context.Context, src, size, file string) error {
	original := filepath.Join(im.dir, "originals", filepath.Base(file)+".source")
	// Every output size uses the same source, including across server restarts.
	_, err, _ := im.pending.Do(original, func() (any, error) {
		if _, err := os.Stat(original); !os.IsNotExist(err) {
			return nil, err
		}
		req, err := http.NewRequestWithContext(ctx, http.MethodGet, src, nil)
		if err != nil {
			return nil, err
		}
		resp, err := im.client.Do(req)
		if err != nil {
			return nil, err
		}
		defer resp.Body.Close()
		if resp.StatusCode != http.StatusOK {
			return nil, fmt.Errorf("fetch image: HTTP %d", resp.StatusCode)
		}
		const limit = 8 << 20
		data, err := io.ReadAll(io.LimitReader(resp.Body, limit+1))
		if err != nil {
			return nil, err
		}
		if len(data) > limit {
			return nil, fmt.Errorf("catalog image exceeds %d bytes", limit)
		}
		cfg, _, err := image.DecodeConfig(bytes.NewReader(data))
		if err != nil {
			return nil, err
		}
		if cfg.Width <= 0 || cfg.Height <= 0 || cfg.Width > 8192 || cfg.Height > 8192 || int64(cfg.Width)*int64(cfg.Height) > 16000000 {
			return nil, fmt.Errorf("unsupported image dimensions %dx%d", cfg.Width, cfg.Height)
		}
		// Check the complete image before making it available to future requests.
		if _, _, err := image.Decode(bytes.NewReader(data)); err != nil {
			return nil, err
		}
		dir := filepath.Dir(original)
		if err := os.MkdirAll(dir, 0755); err != nil {
			return nil, err
		}
		return nil, writeImageFile(original, data)
	})
	if err != nil {
		return err
	}

	source, err := os.Open(original)
	if err != nil {
		return err
	}
	cfg, _, decodeErr := image.DecodeConfig(source)
	closeErr := source.Close()
	if decodeErr != nil {
		return decodeErr
	}
	if closeErr != nil {
		return closeErr
	}
	side := min(cfg.Width, cfg.Height)
	quality := "65"
	if size == "256" {
		quality = "80"
	}
	cmd := exec.CommandContext(ctx, "cwebp", "-quiet",
		"-crop", strconv.Itoa((cfg.Width-side)/2), strconv.Itoa((cfg.Height-side)/2), strconv.Itoa(side), strconv.Itoa(side),
		"-resize", size, size, "-q", quality, "-o", "-", "--", original,
	)
	dir := filepath.Dir(file)
	if err := os.MkdirAll(dir, 0755); err != nil {
		return err
	}
	tmp, err := os.CreateTemp(dir, ".webp-*")
	if err != nil {
		return err
	}
	defer os.Remove(tmp.Name())
	cmd.Stdout = tmp
	err = cmd.Run()
	closeErr = tmp.Close()
	if err != nil {
		return err
	}
	if closeErr != nil {
		return closeErr
	}
	return os.Rename(tmp.Name(), file)
}
