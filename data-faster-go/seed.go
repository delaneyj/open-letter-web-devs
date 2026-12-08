package main

import (
	"archive/zip"
	"bufio"
	"context"
	_ "embed"
	"errors"
	"fmt"
	"io"
	"math"
	"strconv"
	"strings"

	"github.com/delaneyj/toolbelt/db"
	"remix-revolt/data-faster-go/sql/zz"
	"zombiezen.com/go/sqlite"
	"zombiezen.com/go/sqlite/sqlitex"
)

//go:embed sql/catalog_indexes.sql
var catalogIndexes string

func createCatalogIndexes(tx *sqlite.Conn) error {
	return sqlitex.ExecuteScript(tx, catalogIndexes, nil)
}

func seed(ctx context.Context, database *db.Database, filename string) error {
	archive, err := zip.OpenReader(filename)
	if err != nil {
		return err
	}
	defer archive.Close()
	file, err := archive.Open("data.sql")
	if err != nil {
		return err
	}
	defer file.Close()
	return database.WriteTX(ctx, func(tx *sqlite.Conn) error {
		count, err := zz.OnceProductCount(tx)
		if err != nil {
			return err
		}
		if count != 0 {
			return errors.New("catalog already seeded")
		}
		return importCatalog(tx, file)
	})
}

func importCatalog(tx *sqlite.Conn, input io.Reader) error {
	products := zz.CreateProduct(tx)
	categories := zz.CreateCategory(tx)
	collections := zz.CreateCollection(tx)
	subs := zz.CreateSubcategory(tx)
	groups := zz.CreateSubcollection(tx)
	sizes := map[string]int{"products": 6, "collections": 3, "categories": 4, "subcategories": 4, "subcollections": 3}
	unescape := strings.NewReplacer(`\\`, `\`, `\t`, "\t", `\n`, "\n", `\r`, "\r")
	scanner := bufio.NewScanner(input)
	scanner.Buffer(make([]byte, 65536), 4<<20)
	table := ""
	seen := map[string]int{}
	for scanner.Scan() {
		line := scanner.Text()
		if table == "" {
			if rest, ok := strings.CutPrefix(line, "COPY public."); ok {
				name, _, _ := strings.Cut(rest, " ")
				if sizes[name] > 0 {
					table = name
				}
			}
			continue
		}
		if line == `\.` {
			table = ""
			continue
		}
		cols := strings.Split(line, "\t")
		if len(cols) != sizes[table] {
			return fmt.Errorf("%s: unexpected column count", table)
		}
		for i, v := range cols {
			if v == `\N` {
				cols[i] = ""
			} else {
				cols[i] = unescape.Replace(v)
			}
		}
		var err error
		switch table {
		case "products":
			price, e := strconv.ParseFloat(cols[3], 64)
			if e != nil {
				return e
			}
			err = products.Run(&zz.ProductModel{Slug: cols[0], Name: cols[1], Description: cols[2], Cents: int64(math.Round(price * 100)), SubcategorySlug: cols[4], Image: cols[5]})
		case "collections", "subcollections":
			id, e := strconv.ParseInt(cols[0], 10, 64)
			if e != nil {
				return e
			}
			if table == "collections" {
				err = collections.Run(&zz.CollectionModel{Id: id, Name: cols[1], Slug: cols[2]})
			} else {
				err = groups.Run(&zz.SubcollectionModel{Id: id, Name: cols[1], CategorySlug: cols[2]})
			}
		case "categories", "subcategories":
			id, e := strconv.ParseInt(cols[2], 10, 64)
			if e != nil {
				return e
			}
			if table == "categories" {
				err = categories.Run(&zz.CategoryModel{Slug: cols[0], Name: cols[1], CollectionId: id, Image: cols[3]})
			} else {
				err = subs.Run(&zz.SubcategoryModel{Slug: cols[0], Name: cols[1], SubcollectionId: id, Image: cols[3]})
			}
		}
		if err != nil {
			return fmt.Errorf("import %s %q: %w", table, cols[0], err)
		}
		seen[table]++
	}
	if err := scanner.Err(); err != nil {
		return err
	}
	if table != "" || len(seen) != len(sizes) {
		return errors.New("incomplete catalog dump")
	}
	if err := sqlitex.ExecuteScript(tx, `
        INSERT INTO product_search(product_search) VALUES('rebuild');
        INSERT INTO product_search(product_search) VALUES('optimize');
    `, nil); err != nil {
		return err
	}
	return createCatalogIndexes(tx)
}
