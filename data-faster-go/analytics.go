package main

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"sort"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"syscall"
	"time"

	"github.com/starfederation/datastar-go/datastar"
	"remix-revolt/data-faster-go/sql/zz"
	"zombiezen.com/go/sqlite"
)

const latencyBuckets = 6

type analyticsTelemetry struct {
	total   atomic.Uint64
	streams atomic.Int64
	samples [latencyBuckets][256]atomic.Int64
	indices [latencyBuckets]atomic.Uint64
	mu      sync.Mutex
	viewers map[string]analyticsViewer
	history []analyticsPoint
	last    time.Time
	lastCPU float64
}

type analyticsViewer struct {
	ID, Hub, Path string
	Seen          time.Time
}
type analyticsLatency struct {
	Name          string
	Count         uint64
	P50, P90, P99 float64
}
type analyticsPoint struct{ Page, RAM, Streams float64 }
type analyticsSnapshot struct {
	Views                  uint64
	Users, Streams         int64
	CPU, UsedRAM, TotalRAM float64
	Viewers                []analyticsViewer
	Latencies              []analyticsLatency
	History                []analyticsPoint
}

func (t *analyticsTelemetry) observe(bucket int, duration time.Duration) {
	index := t.indices[bucket].Add(1)
	t.samples[bucket][(index-1)%256].Store(duration.Nanoseconds())
}

func (t *analyticsTelemetry) wrap(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		route := r.URL.Path
		if route == "/analytics/stream" || route == "/wishlist/updates" || route == "/catalog/blocks" || route == "/order/updates" {
			t.streams.Add(1)
			defer t.streams.Add(-1)
			next.ServeHTTP(w, r)
			return
		}
		bucket := 0
		switch {
		case strings.HasPrefix(route, "/static/"):
			bucket = 2
		case strings.HasPrefix(route, "/img/"):
			bucket = 3
		case strings.HasPrefix(route, "/api/") || r.Method == http.MethodPost:
			bucket = 1
		}
		var viewerID string
		if bucket == 0 && r.Method == http.MethodGet && r.Header.Get("Sec-Fetch-Mode") == "navigate" {
			if cookie, err := r.Cookie("starmaster_viewer"); err == nil && len(cookie.Value) == 26 {
				viewerID = cookie.Value
			} else {
				viewerID = rand.Text()
				http.SetCookie(w, &http.Cookie{Name: "starmaster_viewer", Value: viewerID, Path: "/", HttpOnly: true, SameSite: http.SameSiteLaxMode, Secure: r.TLS != nil})
			}
		}
		next.ServeHTTP(w, r)
		if route == "/analytics" {
			return
		}
		t.observe(bucket, time.Since(start))
		if bucket != 0 || r.Method != http.MethodGet || r.Pattern == "" ||
			(!strings.HasPrefix(w.Header().Get("Content-Type"), "text/html") && w.Header().Get("ETag") == "") {
			return
		}
		t.total.Add(1)
		if viewerID == "" {
			return
		}
		digest := sha256.Sum256([]byte(viewerID))
		id := hex.EncodeToString(digest[:6])
		hubs := analyticsHubs
		t.mu.Lock()
		defer t.mu.Unlock()
		if t.viewers == nil {
			t.viewers = make(map[string]analyticsViewer, 128)
		}
		if len(t.viewers) >= 4096 {
			for key, v := range t.viewers {
				if start.Sub(v.Seen) > 45*time.Second {
					delete(t.viewers, key)
				}
			}
		}
		if len(t.viewers) < 4096 {
			t.viewers[id] = analyticsViewer{ID: id, Hub: hubs[int(digest[6])%len(hubs)], Path: route, Seen: start}
		}
	})
}

func (s *store) analyticsSnapshot(ctx context.Context) (analyticsSnapshot, error) {
	t := &s.telemetry
	result := analyticsSnapshot{Views: t.total.Load(), Streams: t.streams.Load()}
	err := s.readTX(ctx, func(tx *sqlite.Conn) error {
		var readErr error
		result.Users, readErr = zz.OnceRegisteredAccounts(tx)
		return readErr
	})
	if err != nil {
		return result, err
	}
	for bucket, name := range []string{"Page HTML", "API", "Static", "Images", "DB query", "SSE initial"} {
		count := t.indices[bucket].Load()
		values := make([]int64, 0, 256)
		for i := range t.samples[bucket] {
			if v := t.samples[bucket][i].Load(); v > 0 {
				values = append(values, v)
			}
		}
		sort.Slice(values, func(i, j int) bool { return values[i] < values[j] })
		metric := analyticsLatency{Name: name, Count: count}
		if len(values) > 0 {
			metric.P50 = float64(values[(len(values)-1)*50/100]) / 1e6
			metric.P90 = float64(values[(len(values)-1)*90/100]) / 1e6
			metric.P99 = float64(values[(len(values)-1)*99/100]) / 1e6
		}
		result.Latencies = append(result.Latencies, metric)
	}
	if mem, err := os.ReadFile("/proc/meminfo"); err == nil {
		var available float64
		for line := range strings.SplitSeq(string(mem), "\n") {
			fields := strings.Fields(line)
			if len(fields) < 2 {
				continue
			}
			if fields[0] != "MemTotal:" && fields[0] != "MemAvailable:" {
				continue
			}
			amount, err := strconv.ParseFloat(fields[1], 64)
			if err != nil {
				continue
			}
			if fields[0] == "MemTotal:" {
				result.TotalRAM = amount / 1024
			} else {
				available = amount / 1024
			}
		}
		result.UsedRAM = max(0, result.TotalRAM-available)
	}
	var usage syscall.Rusage
	cpu := 0.0
	if syscall.Getrusage(syscall.RUSAGE_SELF, &usage) == nil {
		cpu = float64(usage.Utime.Nano()+usage.Stime.Nano()) / 1e9
	}
	now := time.Now()
	t.mu.Lock()
	defer t.mu.Unlock()
	for id, v := range t.viewers {
		if now.Sub(v.Seen) > 45*time.Second {
			delete(t.viewers, id)
			continue
		}
		result.Viewers = append(result.Viewers, v)
	}
	sort.Slice(result.Viewers, func(i, j int) bool { return result.Viewers[i].Seen.After(result.Viewers[j].Seen) })
	if !t.last.IsZero() && cpu >= t.lastCPU {
		result.CPU = (cpu - t.lastCPU) / now.Sub(t.last).Seconds() * 100
	}
	if now.Sub(t.last) >= time.Second {
		if len(t.history) == 24 {
			copy(t.history, t.history[1:])
			t.history = t.history[:23]
		}
		t.history = append(t.history, analyticsPoint{Page: result.Latencies[0].P50, RAM: result.UsedRAM, Streams: float64(result.Streams)})
		t.last, t.lastCPU = now, cpu
	}
	result.History = append([]analyticsPoint(nil), t.history...)
	return result, nil
}

func (s *store) analyticsUpdates(w http.ResponseWriter, r *http.Request) {
	start := time.Now()
	stream := datastar.NewSSE(w, r, datastar.WithCompression())
	ticker := time.NewTicker(3 * time.Second)
	defer ticker.Stop()
	for {
		snapshot, err := s.analyticsSnapshot(r.Context())
		if err != nil {
			return
		}
		if err := stream.PatchElementTempl(analyticsDashboard(snapshot, true)); err != nil {
			return
		}
		if !start.IsZero() {
			s.telemetry.observe(5, time.Since(start))
			start = time.Time{}
		}
		select {
		case <-r.Context().Done():
			return
		case <-ticker.C:
		}
	}
}

// The 11 hubs of the Remix demo (WORLD_HUBS), in its order; Dublin first, arcs route into it.
// <starmaster-globe> (static/analytics-globe.js) keeps the same list with coordinates.
var analyticsHubs = []string{"Dublin", "London", "Paris", "New York", "Tokyo", "Singapore", "Sydney", "Mumbai", "São Paulo", "Berlin", "Dubai"}

// analyticsHubCounts is the viewers per hub, in analyticsHubs order, for the globe's counts prop.
func analyticsHubCounts(viewers []analyticsViewer) string {
	counts := make([]string, len(analyticsHubs))
	for i, hub := range analyticsHubs {
		n := 0
		for _, viewer := range viewers {
			if viewer.Hub == hub {
				n++
			}
		}
		counts[i] = strconv.Itoa(n)
	}
	return strings.Join(counts, ",")
}

func (s *store) readTX(ctx context.Context, fn func(*sqlite.Conn) error) error {
	start := time.Now()
	err := s.db.ReadTX(ctx, fn)
	s.telemetry.observe(4, time.Since(start))
	return err
}

func (s *store) writeTX(ctx context.Context, fn func(*sqlite.Conn) error) error {
	start := time.Now()
	err := s.db.WriteBatchTX(ctx, fn)
	s.telemetry.observe(4, time.Since(start))
	return err
}

func (s *store) healthPerformance(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	token := strings.TrimSpace(os.Getenv("PERF_TOKEN"))
	if token == "" && os.Getenv("NODE_ENV") == "production" {
		http.NotFound(w, r)
		return
	}
	bearer, _ := strings.CutPrefix(r.Header.Get("Authorization"), "Bearer ")
	query := r.URL.Query().Get("token")
	if token != "" && subtle.ConstantTimeCompare([]byte(token), []byte(bearer)) != 1 &&
		subtle.ConstantTimeCompare([]byte(token), []byte(query)) != 1 {
		http.Error(w, "Valid performance token required.", http.StatusUnauthorized)
		return
	}
	snapshot, err := s.analyticsSnapshot(r.Context())
	if err != nil {
		fail(w, r, err)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(snapshot.Latencies); err != nil {
		log.Print(err)
	}
}
