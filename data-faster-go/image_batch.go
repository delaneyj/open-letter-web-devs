package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"os"
	"path/filepath"
	"sync"
	"sync/atomic"

	"github.com/delaneyj/toolbelt/db"
	"github.com/klauspost/compress/zstd"
	"remix-revolt/data-faster-go/sql/zz"
	"zombiezen.com/go/sqlite"
)

func warmImages(ctx context.Context, database *db.Database, workers int) error {
	var sources []string
	if err := database.ReadTX(ctx, func(tx *sqlite.Conn) error {
		var err error
		sources, err = zz.OnceCatalogImageSources(tx)
		return err
	}); err != nil {
		return err
	}
	if len(sources) == 0 {
		return errors.New("no catalog images to warm")
	}
	codecs, err := newEncoders(17, 3, zstd.SpeedFastest, min(4, workers))
	if err != nil {
		return err
	}
	defer codecs.zstd.Close()
	im, err := newCatalogImages(database.Path(), codecs)
	if err != nil {
		return err
	}
	im.register(sources)
	workers = min(workers, len(sources))
	im.slots = make(chan struct{}, workers)
	jobs := make(chan string)
	var group sync.WaitGroup
	var completed, failed atomic.Int64
	log.Printf("preparing %d catalog images with %d workers", len(sources), workers)
	for range workers {
		group.Go(func() {
			for src := range jobs {
				key := im.keys[src]
				var err error
				for _, size := range []string{"48", "40", "256"} {
					file := filepath.Join(im.dir, size, key)
					if err = im.prepare(ctx, src, size, file); err != nil {
						break
					}
					if err = im.prepareEncodings(file); err != nil {
						break
					}
				}
				if err != nil {
					failed.Add(1)
					log.Printf("prepare %s: %v", key, err)
				}
				if n := completed.Add(1); n%250 == 0 {
					log.Printf("processed %d/%d images", n, len(sources))
				}
			}
		})
	}
send:
	for _, src := range sources {
		select {
		case jobs <- src:
		case <-ctx.Done():
			break send
		}
	}
	close(jobs)
	group.Wait()
	if err := ctx.Err(); err != nil {
		return err
	}
	if n := failed.Load(); n != 0 {
		return fmt.Errorf("%d of %d images failed; rerun to resume", n, len(sources))
	}
	log.Printf("ready: %d images, %d resized WebPs", len(sources), len(sources)*3)
	return nil
}

func (im *catalogImages) prepareEncodings(file string) error {
	var raw []byte
	for _, coding := range []string{"br", "zstd"} {
		dest := file + "." + coding
		if _, err := os.Stat(dest); err == nil {
			continue
		} else if !errors.Is(err, os.ErrNotExist) {
			return err
		}
		if raw == nil {
			var err error
			raw, err = os.ReadFile(file)
			if err != nil {
				return err
			}
		}
		encoded, err := im.codecs.encode(coding, raw)
		if err != nil {
			return err
		}
		if err := writeImageFile(dest, encoded); err != nil {
			return err
		}
	}
	return nil
}

func writeImageFile(dest string, data []byte) error {
	tmp, err := os.CreateTemp(filepath.Dir(dest), ".image-*")
	if err != nil {
		return err
	}
	defer os.Remove(tmp.Name())
	_, err = tmp.Write(data)
	closeErr := tmp.Close()
	if err != nil {
		return err
	}
	if closeErr != nil {
		return closeErr
	}
	return os.Rename(tmp.Name(), dest)
}
