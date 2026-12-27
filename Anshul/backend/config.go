package main

import (
	"bufio"
	"os"
	"strings"
)

type Config struct {
	Port                string
	ForceSSL            bool
	AllowedOrigins      []string
	SpotifyClientID     string
	SpotifyClientSecret string
	SpotifyRefreshToken string
	SpotifyRedirectURI  string
	AuthAdminSecret     string
	VSCodeAPISecret     string
	UpstashRedisURL     string
	UpstashRedisToken   string
}

func loadConfig() Config {
	// Load local .env if present (Render/production env vars always take precedence).
	loadDotEnv(".env")

	port := strings.TrimSpace(os.Getenv("PORT"))
	if port == "" {
		port = "8080"
	}

	rawOrigins := strings.TrimSpace(os.Getenv("ALLOWED_ORIGIN"))
	var origins []string
	for _, part := range strings.Split(rawOrigins, ",") {
		trimmed := strings.TrimRight(strings.TrimSpace(part), "/")
		if trimmed != "" && trimmed != "*" {
			origins = append(origins, trimmed)
		}
	}

	redirectURI := strings.TrimSpace(os.Getenv("SPOTIFY_REDIRECT_URI"))
	if redirectURI == "" {
		redirectURI = "http://127.0.0.1:" + port + "/auth/spotify/callback"
	}

	forceSSL := strings.EqualFold(strings.TrimSpace(os.Getenv("FORCE_SSL")), "true")

	return Config{
		Port:                port,
		ForceSSL:            forceSSL,
		AllowedOrigins:      origins,
		SpotifyClientID:     strings.TrimSpace(os.Getenv("SPOTIFY_CLIENT_ID")),
		SpotifyClientSecret: strings.TrimSpace(os.Getenv("SPOTIFY_CLIENT_SECRET")),
		SpotifyRefreshToken: strings.TrimSpace(os.Getenv("SPOTIFY_REFRESH_TOKEN")),
		SpotifyRedirectURI:  redirectURI,
		AuthAdminSecret:     strings.TrimSpace(os.Getenv("AUTH_ADMIN_SECRET")),
		VSCodeAPISecret:     strings.TrimSpace(os.Getenv("VSCODE_API_SECRET")),
		UpstashRedisURL:     strings.TrimRight(strings.TrimSpace(os.Getenv("UPSTASH_REDIS_REST_URL")), "/"),
		UpstashRedisToken:   strings.TrimSpace(os.Getenv("UPSTASH_REDIS_REST_TOKEN")),
	}
}

func loadDotEnv(path string) {
	file, err := os.Open(path)
	if err != nil {
		return
	}
	defer file.Close()

	scanner := bufio.NewScanner(file)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		key, value, ok := strings.Cut(line, "=")
		if !ok {
			continue
		}
		key = strings.TrimSpace(key)
		value = strings.Trim(strings.TrimSpace(value), `"'`)
		if key != "" && os.Getenv(key) == "" {
			_ = os.Setenv(key, value)
		}
	}
}
