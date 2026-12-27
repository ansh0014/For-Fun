package main

import (
	"context"
	"crypto/rand"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path"
	"strings"
	"syscall"
	"time"
)

func main() {
	cfg := loadConfig()
	store := newPresenceStore(cfg)
	spotify := newSpotifyClient(cfg, store)
	broker := newSSEBroker()

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	// Background ticker: polls Spotify every 20s ONLY while SSE visitors are connected,
	// and checks VS Code 5-minute staleness timeout.
	go func() {
		ticker := time.NewTicker(20 * time.Second)
		defer ticker.Stop()
		for {
			select {
			case <-ctx.Done():
				return
			case <-ticker.C:
				changed := store.ExpireVSCodeIfStale()
				if broker.ClientCount() > 0 {
					pollCtx, cancel := context.WithTimeout(ctx, 8*time.Second)
					spChanged, err := spotify.RefreshIfStale(pollCtx)
					cancel()
					if err != nil {
						log.Printf("spotify refresh: %v", err)
					}
					if spChanged {
						changed = true
					}
				}
				if changed {
					broker.Broadcast(store.Snapshot())
				}
			}
		}
	}()

	mux := http.NewServeMux()
	statusLimiter := newIPRateLimiter(60, 15)
	heartbeatLimiter := newIPRateLimiter(20, 6)

	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte("ok"))
	})

	mux.HandleFunc("GET /api/status", statusLimiter.wrap(func(w http.ResponseWriter, r *http.Request) {
		if _, err := spotify.RefreshIfStale(r.Context()); err != nil {
			log.Printf("spotify status refresh: %v", err)
		}
		writeJSON(w, http.StatusOK, store.Snapshot())
	}))

	mux.HandleFunc("GET /api/stream", statusLimiter.wrap(func(w http.ResponseWriter, r *http.Request) {
		if _, err := spotify.RefreshIfStale(r.Context()); err != nil {
			log.Printf("spotify stream refresh: %v", err)
		}
		broker.ServeHTTP(w, r, store.Snapshot())
	}))

	mux.HandleFunc("POST /api/vscode/heartbeat", heartbeatLimiter.wrap(func(w http.ResponseWriter, r *http.Request) {
		if cfg.VSCodeAPISecret == "" {
			http.Error(w, "vscode heartbeat disabled", http.StatusServiceUnavailable)
			return
		}
		token := strings.TrimPrefix(r.Header.Get("Authorization"), "Bearer ")
		if !secureEqual(token, cfg.VSCodeAPISecret) {
			http.Error(w, "unauthorized", http.StatusUnauthorized)
			return
		}

		r.Body = http.MaxBytesReader(w, r.Body, 4096)
		var payload struct {
			Workspace string `json:"workspace"`
			Language  string `json:"language"`
			File      string `json:"file"`
		}
		if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
			http.Error(w, "invalid json", http.StatusBadRequest)
			return
		}
		workspace := strings.TrimSpace(payload.Workspace)
		language := strings.TrimSpace(payload.Language)
		file := strings.TrimSpace(payload.File)
		if file != "" {
			file = path.Base(strings.ReplaceAll(file, "\\", "/"))
			if file == "." || file == "/" {
				file = ""
			}
		}
		if len(workspace) > 80 {
			workspace = workspace[:80]
		}
		if len(language) > 40 {
			language = language[:40]
		}
		if len(file) > 64 {
			file = file[:64]
		}

		if store.SetVSCode(workspace, language, file) {
			broker.Broadcast(store.Snapshot())
		}
		writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
	}))

	// Protected Spotify OAuth flow to obtain or rotate the 180-day refresh token.
	mux.HandleFunc("GET /auth/spotify", func(w http.ResponseWriter, r *http.Request) {
		if !spotify.Configured() {
			http.Error(w, "SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET not set", http.StatusServiceUnavailable)
			return
		}
		if cfg.AuthAdminSecret != "" {
			provided := r.URL.Query().Get("secret")
			if !secureEqual(provided, cfg.AuthAdminSecret) {
				http.Error(w, "unauthorized: pass ?secret=<AUTH_ADMIN_SECRET>", http.StatusUnauthorized)
				return
			}
		}

		state := randomHex(16)
		isHTTPS := cfg.ForceSSL || r.TLS != nil || strings.EqualFold(r.Header.Get("X-Forwarded-Proto"), "https")
		http.SetCookie(w, &http.Cookie{
			Name:     "spotify_oauth_state",
			Value:    state,
			Path:     "/auth/spotify/callback",
			HttpOnly: true,
			Secure:   isHTTPS,
			SameSite: http.SameSiteLaxMode,
			MaxAge:   300,
		})
		http.Redirect(w, r, spotify.AuthURL(state), http.StatusFound)
	})

	mux.HandleFunc("GET /auth/spotify/callback", func(w http.ResponseWriter, r *http.Request) {
		if errParam := r.URL.Query().Get("error"); errParam != "" {
			http.Error(w, "spotify auth error: "+errParam, http.StatusBadRequest)
			return
		}
		cookie, err := r.Cookie("spotify_oauth_state")
		if err != nil || !secureEqual(cookie.Value, r.URL.Query().Get("state")) {
			http.Error(w, "invalid oauth state", http.StatusBadRequest)
			return
		}
		code := r.URL.Query().Get("code")
		if code == "" {
			http.Error(w, "missing code", http.StatusBadRequest)
			return
		}

		refreshToken, err := spotify.ExchangeCode(r.Context(), code)
		if err != nil {
			http.Error(w, "token exchange failed: "+err.Error(), http.StatusBadGateway)
			return
		}

		// Immediately fetch initial Spotify track and broadcast to connected clients.
		if _, err := spotify.RefreshIfStale(r.Context()); err == nil {
			broker.Broadcast(store.Snapshot())
		}

		w.Header().Set("Content-Type", "text/plain; charset=utf-8")
		fmt.Fprintf(w, "Spotify authorized successfully!\n\nSave this in your .env and Render environment variables:\n\nSPOTIFY_REFRESH_TOKEN=%s\n", refreshToken)
	})

	server := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           securityMiddleware(cfg.ForceSSL, corsMiddleware(cfg.AllowedOrigins, mux)),
		ReadHeaderTimeout: 5 * time.Second,
	}

	go func() {
		log.Printf("Live presence server listening on :%s (ssl=%v, redis=%v, spotify=%v)", cfg.Port, cfg.ForceSSL, cfg.UpstashRedisURL != "", spotify.Configured())
		if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("server error: %v", err)
		}
	}()

	<-ctx.Done()
	log.Println("Shutting down gracefully...")
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := server.Shutdown(shutdownCtx); err != nil {
		log.Printf("shutdown error: %v", err)
	}
}

func securityMiddleware(forceSSL bool, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("X-Content-Type-Options", "nosniff")
		w.Header().Set("X-Frame-Options", "DENY")
		w.Header().Set("Referrer-Policy", "no-referrer")

		if forceSSL {
			w.Header().Set("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload")
			isHTTPS := r.TLS != nil || strings.EqualFold(r.Header.Get("X-Forwarded-Proto"), "https")
			if !isHTTPS && r.URL.Path != "/healthz" {
				target := "https://" + r.Host + r.URL.RequestURI()
				http.Redirect(w, r, target, http.StatusMovedPermanently)
				return
			}
		}

		next.ServeHTTP(w, r)
	})
}

func corsMiddleware(allowed []string, next http.Handler) http.Handler {
	allowedSet := make(map[string]struct{}, len(allowed))
	for _, o := range allowed {
		allowedSet[o] = struct{}{}
	}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		if origin != "" {
			if _, ok := allowedSet[origin]; ok {
				w.Header().Set("Access-Control-Allow-Origin", origin)
				w.Header().Set("Vary", "Origin")
				w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
				w.Header().Set("Access-Control-Allow-Headers", "Authorization, Content-Type")
			} else if r.Method == http.MethodOptions {
				http.Error(w, "origin not allowed", http.StatusForbidden)
				return
			}
		}
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func secureEqual(a, b string) bool {
	if len(a) == 0 || len(a) != len(b) {
		return false
	}
	return subtle.ConstantTimeCompare([]byte(a), []byte(b)) == 1
}

func randomHex(n int) string {
	b := make([]byte, n)
	_, _ = rand.Read(b)
	return hex.EncodeToString(b)
}
