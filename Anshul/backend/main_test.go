package main

import (
	"net/http"
	"net/http/httptest"
	"testing"
	"time"
)

func TestCORSMiddlewareStrict(t *testing.T) {
	handler := corsMiddleware([]string{"https://anshul.dev"}, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	}))

	// Allowed origin receives ACAO header.
	req := httptest.NewRequest(http.MethodGet, "/api/status", nil)
	req.Header.Set("Origin", "https://anshul.dev")
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)
	if got := rec.Header().Get("Access-Control-Allow-Origin"); got != "https://anshul.dev" {
		t.Fatalf("expected allowed origin header, got %q", got)
	}

	// Disallowed origin gets 403 on preflight and no ACAO header.
	bad := httptest.NewRequest(http.MethodOptions, "/api/status", nil)
	bad.Header.Set("Origin", "https://evil.example")
	recBad := httptest.NewRecorder()
	handler.ServeHTTP(recBad, bad)
	if recBad.Code != http.StatusForbidden {
		t.Fatalf("expected 403 for disallowed preflight, got %d", recBad.Code)
	}
	if got := recBad.Header().Get("Access-Control-Allow-Origin"); got != "" {
		t.Fatalf("expected empty ACAO for disallowed origin, got %q", got)
	}
}

func TestVSCodePresenceExpiry(t *testing.T) {
	store := newPresenceStore(Config{})
	if !store.SetVSCode("Anshul", "go", "main.go") {
		t.Fatal("expected initial SetVSCode to report change")
	}
	snap := store.Snapshot()
	if !snap.VSCode.IsCoding || snap.VSCode.Workspace != "Anshul" || snap.VSCode.Language != "go" || snap.VSCode.File != "main.go" {
		t.Fatalf("unexpected active snapshot: %+v", snap.VSCode)
	}

	// Simulate >5 minutes elapsed since last heartbeat.
	store.mu.Lock()
	store.vscode.LastHeartbeat = time.Now().Add(-6 * time.Minute)
	store.mu.Unlock()

	if !store.ExpireVSCodeIfStale() {
		t.Fatal("expected stale VS Code presence to expire")
	}
	expired := store.Snapshot()
	if expired.VSCode.IsCoding {
		t.Fatalf("expected isCoding=false after expiry, got %+v", expired.VSCode)
	}
}

func TestIPRateLimiter(t *testing.T) {
	limiter := newIPRateLimiter(60, 2)
	if !limiter.allow("1.2.3.4") || !limiter.allow("1.2.3.4") {
		t.Fatal("expected first two burst requests to be allowed")
	}
	if limiter.allow("1.2.3.4") {
		t.Fatal("expected third immediate request to be rate-limited")
	}
	if !limiter.allow("5.6.7.8") {
		t.Fatal("expected separate IP to have its own bucket")
	}
}

func TestSecurityMiddlewareForceSSL(t *testing.T) {
	handler := securityMiddleware(true, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
	}))

	// Plain HTTP request to /api/status redirects to HTTPS with HSTS header.
	reqHTTP := httptest.NewRequest(http.MethodGet, "http://api.example.com/api/status", nil)
	recHTTP := httptest.NewRecorder()
	handler.ServeHTTP(recHTTP, reqHTTP)
	if recHTTP.Code != http.StatusMovedPermanently {
		t.Fatalf("expected 301 redirect for HTTP, got %d", recHTTP.Code)
	}
	if got := recHTTP.Header().Get("Location"); got != "https://api.example.com/api/status" {
		t.Fatalf("unexpected redirect location: %q", got)
	}
	if recHTTP.Header().Get("Strict-Transport-Security") == "" {
		t.Fatal("expected HSTS header when forceSSL=true")
	}

	// Internal /healthz over HTTP is exempt so Render/Docker healthchecks pass.
	reqHealth := httptest.NewRequest(http.MethodGet, "http://127.0.0.1:8080/healthz", nil)
	recHealth := httptest.NewRecorder()
	handler.ServeHTTP(recHealth, reqHealth)
	if recHealth.Code != http.StatusOK {
		t.Fatalf("expected /healthz to bypass HTTPS redirect, got %d", recHealth.Code)
	}

	// Proxied HTTPS request (X-Forwarded-Proto: https) passes through.
	reqHTTPS := httptest.NewRequest(http.MethodGet, "http://api.example.com/api/status", nil)
	reqHTTPS.Header.Set("X-Forwarded-Proto", "https")
	recHTTPS := httptest.NewRecorder()
	handler.ServeHTTP(recHTTPS, reqHTTPS)
	if recHTTPS.Code != http.StatusOK {
		t.Fatalf("expected 200 for X-Forwarded-Proto=https, got %d", recHTTPS.Code)
	}
}
