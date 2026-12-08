package main

import (
	"context"
	"embed"
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"runtime"
	"syscall"
	"time"

	"github.com/a-h/templ"
	"github.com/delaneyj/toolbelt/db"
)

//go:embed sql/migrations/*.sql static/*.css static/*.js
var assets embed.FS

//go:embed static/reference-critical.css
var storeCSS string

// Reserve the two mobile header controls before the browser finishes parsing them.
var storefrontStyles = templ.Raw("<style>" + storeCSS + `
@media (max-width: 900px) {
  .header-actions { min-inline-size: calc(34px + 1.95rem); }
}
</style>`)

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}

func run() error {
	file := flag.String("db", "../data/data-faster.db", "SQLite database path")
	dump := flag.String("seed", "", "import the NextFaster data.zip and exit")
	addr := flag.String("listen", "127.0.0.1:3345", "HTTP listen address")
	precache := flag.Bool("precache-images", false, "load all prepared image responses into memory at startup")
	warm := flag.Bool("warm-images", false, "prepare all WebP sizes and encodings, then exit")
	workers := flag.Int("image-workers", min(16, runtime.GOMAXPROCS(0)), "parallel image preparation workers")
	flag.Parse()
	if *workers < 1 {
		return fmt.Errorf("image-workers must be positive")
	}
	migrations, err := db.MigrationsFromFS(assets, "sql/migrations")
	if err != nil {
		return err
	}
	ctx := context.Background()
	database, err := db.NewDatabase(ctx, db.DatabaseWithFilename(*file), db.DatabaseWithMigrations(migrations), db.DatabaseWithPragmas("foreign_keys=ON"))
	if err != nil {
		return err
	}
	defer database.Close()
	if *dump != "" {
		if err := seed(ctx, database, *dump); err != nil || !*warm {
			return err
		}
	}
	if *warm {
		ctx, stop := signal.NotifyContext(ctx, os.Interrupt, syscall.SIGTERM)
		defer stop()
		return warmImages(ctx, database, *workers)
	}
	handler, err := newStore(ctx, database, *precache)
	if err != nil {
		return fmt.Errorf("load catalog: %w", err)
	}
	log.Printf("serving http://%s", *addr)
	return (&http.Server{Addr: *addr, Handler: handler, ReadHeaderTimeout: 5 * time.Second}).ListenAndServe()
}
