package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"sync"
	"time"
)

const (
	vscodeOfflineAfter = 5 * time.Minute
	spotifyCacheTTL    = 20 * time.Second

	redisKeySpotify = "presence:spotify"
	redisKeyVSCode  = "presence:vscode"
	redisKeyRefresh = "auth:spotify:refresh_token"
)

type SpotifyStatus struct {
	IsPlaying bool      `json:"isPlaying"`
	Title     string    `json:"title"`
	Artist    string    `json:"artist"`
	AlbumArt  string    `json:"albumArt"`
	TrackURL  string    `json:"trackUrl"`
	UpdatedAt time.Time `json:"updatedAt"`
}

type VSCodeStatus struct {
	IsCoding      bool      `json:"isCoding"`
	Workspace     string    `json:"workspace"`
	Language      string    `json:"language"`
	File          string    `json:"file,omitempty"`
	StartedAt     time.Time `json:"startedAt,omitempty"`
	LastHeartbeat time.Time `json:"lastHeartbeat"`
}

type PresenceSnapshot struct {
	Spotify SpotifyStatus `json:"spotify"`
	VSCode  VSCodeStatus  `json:"vscode"`
}

type PresenceStore struct {
	mu           sync.RWMutex
	spotify      SpotifyStatus
	spotifyAt    time.Time
	vscode       VSCodeStatus
	refreshToken string
	redis        *upstashClient
}

func newPresenceStore(cfg Config) *PresenceStore {
	var redis *upstashClient
	if cfg.UpstashRedisURL != "" && cfg.UpstashRedisToken != "" {
		redis = &upstashClient{
			baseURL: cfg.UpstashRedisURL,
			token:   cfg.UpstashRedisToken,
			http:    &http.Client{Timeout: 4 * time.Second},
		}
	}

	s := &PresenceStore{
		refreshToken: cfg.SpotifyRefreshToken,
		redis:        redis,
	}

	// Hydrate persisted state from Upstash Redis on startup (e.g. Render cold start).
	if redis != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 4*time.Second)
		defer cancel()
		if raw, ok := redis.get(ctx, redisKeySpotify); ok {
			var cached SpotifyStatus
			if json.Unmarshal([]byte(raw), &cached) == nil {
				s.spotify = cached
			}
		}
		if raw, ok := redis.get(ctx, redisKeyVSCode); ok {
			var cached VSCodeStatus
			if json.Unmarshal([]byte(raw), &cached) == nil {
				s.vscode = cached
			}
		}
		if tok, ok := redis.get(ctx, redisKeyRefresh); ok && tok != "" {
			s.refreshToken = tok
		}
	}

	return s
}

func (s *PresenceStore) Snapshot() PresenceSnapshot {
	s.mu.RLock()
	spotify := s.spotify
	vscode := s.vscode
	s.mu.RUnlock()

	if vscode.IsCoding && (vscode.LastHeartbeat.IsZero() || time.Since(vscode.LastHeartbeat) > vscodeOfflineAfter) {
		vscode.IsCoding = false
		vscode.Workspace = ""
		vscode.Language = ""
		vscode.File = ""
		vscode.StartedAt = time.Time{}
	}
	return PresenceSnapshot{Spotify: spotify, VSCode: vscode}
}

func (s *PresenceStore) IsSpotifyFresh() bool {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return !s.spotifyAt.IsZero() && time.Since(s.spotifyAt) < spotifyCacheTTL
}

// SetSpotify stores the latest Spotify state and returns true if visible fields changed.
func (s *PresenceStore) SetSpotify(next SpotifyStatus) bool {
	s.mu.Lock()
	changed := s.spotify.IsPlaying != next.IsPlaying ||
		s.spotify.Title != next.Title ||
		s.spotify.Artist != next.Artist ||
		s.spotify.TrackURL != next.TrackURL
	s.spotify = next
	s.spotifyAt = time.Now().UTC()
	redis := s.redis
	s.mu.Unlock()

	if redis != nil {
		if data, err := json.Marshal(next); err == nil {
			go func() {
				ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
				defer cancel()
				// Persist last known track for 24h so cold starts still show "Last played".
				_ = redis.set(ctx, redisKeySpotify, string(data), 86400)
			}()
		}
	}
	return changed
}

// SetVSCode updates active VS Code presence and returns true if visible fields changed.
func (s *PresenceStore) SetVSCode(workspace, language, file string) bool {
	now := time.Now().UTC()

	s.mu.Lock()
	sessionActive := s.vscode.IsCoding &&
		!s.vscode.LastHeartbeat.IsZero() &&
		time.Since(s.vscode.LastHeartbeat) <= vscodeOfflineAfter &&
		!s.vscode.StartedAt.IsZero()

	startedAt := now
	if sessionActive {
		startedAt = s.vscode.StartedAt
	}

	next := VSCodeStatus{
		IsCoding:      true,
		Workspace:     workspace,
		Language:      language,
		File:          file,
		StartedAt:     startedAt,
		LastHeartbeat: now,
	}

	changed := !s.vscode.IsCoding ||
		s.vscode.Workspace != workspace ||
		s.vscode.Language != language ||
		s.vscode.File != file
	s.vscode = next
	redis := s.redis
	s.mu.Unlock()

	if redis != nil {
		if data, err := json.Marshal(next); err == nil {
			go func() {
				ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
				defer cancel()
				_ = redis.set(ctx, redisKeyVSCode, string(data), int(vscodeOfflineAfter.Seconds()))
			}()
		}
	}
	return changed
}

// ExpireVSCodeIfStale marks VS Code offline if >5m since last heartbeat and returns true on transition.
func (s *PresenceStore) ExpireVSCodeIfStale() bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.vscode.IsCoding && time.Since(s.vscode.LastHeartbeat) > vscodeOfflineAfter {
		s.vscode.IsCoding = false
		s.vscode.Workspace = ""
		s.vscode.Language = ""
		s.vscode.File = ""
		s.vscode.StartedAt = time.Time{}
		return true
	}
	return false
}

func (s *PresenceStore) RefreshToken() string {
	s.mu.RLock()
	defer s.mu.RUnlock()
	return s.refreshToken
}

func (s *PresenceStore) SetRefreshToken(token string) {
	if token == "" {
		return
	}
	s.mu.Lock()
	s.refreshToken = token
	redis := s.redis
	s.mu.Unlock()

	if redis != nil {
		go func() {
			ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
			defer cancel()
			_ = redis.set(ctx, redisKeyRefresh, token, 0)
		}()
	}
}

// Minimal zero-dependency Upstash Redis REST client.
type upstashClient struct {
	baseURL string
	token   string
	http    *http.Client
}

func (u *upstashClient) get(ctx context.Context, key string) (string, bool) {
	body, _ := json.Marshal([]string{"GET", key})
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, u.baseURL, bytes.NewReader(body))
	if err != nil {
		return "", false
	}
	req.Header.Set("Authorization", "Bearer "+u.token)
	req.Header.Set("Content-Type", "application/json")

	resp, err := u.http.Do(req)
	if err != nil {
		return "", false
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return "", false
	}

	var out struct {
		Result *string `json:"result"`
	}
	if err := json.NewDecoder(resp.Body).Decode(&out); err != nil || out.Result == nil {
		return "", false
	}
	return *out.Result, true
}

func (u *upstashClient) set(ctx context.Context, key, value string, ttlSeconds int) error {
	cmd := []any{"SET", key, value}
	if ttlSeconds > 0 {
		cmd = append(cmd, "EX", ttlSeconds)
	}
	body, _ := json.Marshal(cmd)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, u.baseURL, bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+u.token)
	req.Header.Set("Content-Type", "application/json")

	resp, err := u.http.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("upstash status %d", resp.StatusCode)
	}
	return nil
}
