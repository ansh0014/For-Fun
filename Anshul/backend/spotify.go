package main

import (
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"
)

const (
	spotifyAuthEndpoint     = "https://accounts.spotify.com/authorize"
	spotifyTokenEndpoint    = "https://accounts.spotify.com/api/token"
	spotifyCurrentlyPlaying = "https://api.spotify.com/v1/me/player/currently-playing"
	spotifyRecentlyPlayed   = "https://api.spotify.com/v1/me/player/recently-played?limit=1"
	spotifyScopes           = "user-read-currently-playing user-read-recently-played"
)

type SpotifyClient struct {
	clientID     string
	clientSecret string
	redirectURI  string
	store        *PresenceStore
	http         *http.Client

	tokenMu     sync.Mutex
	accessToken string
	tokenExpiry time.Time

	fetchMu sync.Mutex
}

func newSpotifyClient(cfg Config, store *PresenceStore) *SpotifyClient {
	return &SpotifyClient{
		clientID:     cfg.SpotifyClientID,
		clientSecret: cfg.SpotifyClientSecret,
		redirectURI:  cfg.SpotifyRedirectURI,
		store:        store,
		http:         &http.Client{Timeout: 8 * time.Second},
	}
}

func (c *SpotifyClient) Configured() bool {
	return c.clientID != "" && c.clientSecret != ""
}

func (c *SpotifyClient) AuthURL(state string) string {
	params := url.Values{
		"response_type": {"code"},
		"client_id":     {c.clientID},
		"scope":         {spotifyScopes},
		"redirect_uri":  {c.redirectURI},
		"state":         {state},
		"show_dialog":   {"true"},
	}
	return spotifyAuthEndpoint + "?" + params.Encode()
}

func (c *SpotifyClient) ExchangeCode(ctx context.Context, code string) (string, error) {
	form := url.Values{
		"grant_type":   {"authorization_code"},
		"code":         {code},
		"redirect_uri": {c.redirectURI},
	}
	resp, err := c.postToken(ctx, form)
	if err != nil {
		return "", err
	}
	if resp.RefreshToken == "" {
		return "", errors.New("spotify did not return a refresh_token")
	}

	c.tokenMu.Lock()
	c.accessToken = resp.AccessToken
	c.tokenExpiry = time.Now().Add(time.Duration(resp.ExpiresIn-60) * time.Second)
	c.tokenMu.Unlock()

	c.store.SetRefreshToken(resp.RefreshToken)
	return resp.RefreshToken, nil
}

// RefreshIfStale fetches Spotify status at most once per 20s TTL and returns true if state changed.
func (c *SpotifyClient) RefreshIfStale(ctx context.Context) (bool, error) {
	if !c.Configured() || c.store.RefreshToken() == "" {
		return false, nil
	}
	if c.store.IsSpotifyFresh() {
		return false, nil
	}

	c.fetchMu.Lock()
	defer c.fetchMu.Unlock()
	if c.store.IsSpotifyFresh() {
		return false, nil
	}

	token, err := c.getAccessToken(ctx)
	if err != nil {
		return false, err
	}

	status, err := c.fetchCurrentlyPlaying(ctx, token)
	if err != nil {
		return false, err
	}
	if status == nil {
		status, err = c.fetchRecentlyPlayed(ctx, token)
		if err != nil {
			return false, err
		}
	}
	if status == nil {
		return false, nil
	}
	return c.store.SetSpotify(*status), nil
}

func (c *SpotifyClient) getAccessToken(ctx context.Context) (string, error) {
	c.tokenMu.Lock()
	defer c.tokenMu.Unlock()

	if c.accessToken != "" && time.Now().Before(c.tokenExpiry) {
		return c.accessToken, nil
	}

	refresh := c.store.RefreshToken()
	if refresh == "" {
		return "", errors.New("missing SPOTIFY_REFRESH_TOKEN")
	}

	form := url.Values{
		"grant_type":    {"refresh_token"},
		"refresh_token": {refresh},
	}
	resp, err := c.postToken(ctx, form)
	if err != nil {
		return "", err
	}
	c.accessToken = resp.AccessToken
	c.tokenExpiry = time.Now().Add(time.Duration(max(60, resp.ExpiresIn-60)) * time.Second)
	if resp.RefreshToken != "" {
		c.store.SetRefreshToken(resp.RefreshToken)
	}
	return c.accessToken, nil
}

type spotifyTokenResponse struct {
	AccessToken  string `json:"access_token"`
	RefreshToken string `json:"refresh_token"`
	ExpiresIn    int    `json:"expires_in"`
	Error        string `json:"error"`
	ErrorDesc    string `json:"error_description"`
}

func (c *SpotifyClient) postToken(ctx context.Context, form url.Values) (*spotifyTokenResponse, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, spotifyTokenEndpoint, strings.NewReader(form.Encode()))
	if err != nil {
		return nil, err
	}
	basic := base64.StdEncoding.EncodeToString([]byte(c.clientID + ":" + c.clientSecret))
	req.Header.Set("Authorization", "Basic "+basic)
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")

	res, err := c.http.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()

	body, _ := io.ReadAll(io.LimitReader(res.Body, 16*1024))
	var parsed spotifyTokenResponse
	_ = json.Unmarshal(body, &parsed)
	if res.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("spotify token error (%d): %s %s", res.StatusCode, parsed.Error, parsed.ErrorDesc)
	}
	return &parsed, nil
}

type spotifyTrack struct {
	Name    string `json:"name"`
	Artists []struct {
		Name string `json:"name"`
	} `json:"artists"`
	Album struct {
		Images []struct {
			URL string `json:"url"`
		} `json:"images"`
	} `json:"album"`
	ExternalURLs struct {
		Spotify string `json:"spotify"`
	} `json:"external_urls"`
}

func (t spotifyTrack) toStatus(isPlaying bool) SpotifyStatus {
	artists := make([]string, 0, len(t.Artists))
	for _, a := range t.Artists {
		if a.Name != "" {
			artists = append(artists, a.Name)
		}
	}
	art := ""
	if len(t.Album.Images) > 0 {
		// Pick medium-sized thumbnail if available (usually index 1, ~300px) to keep payload light.
		idx := min(1, len(t.Album.Images)-1)
		art = t.Album.Images[idx].URL
	}
	return SpotifyStatus{
		IsPlaying: isPlaying,
		Title:     t.Name,
		Artist:    strings.Join(artists, ", "),
		AlbumArt:  art,
		TrackURL:  t.ExternalURLs.Spotify,
		UpdatedAt: time.Now().UTC(),
	}
}

func (c *SpotifyClient) fetchCurrentlyPlaying(ctx context.Context, accessToken string) (*SpotifyStatus, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, spotifyCurrentlyPlaying, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)

	res, err := c.http.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()

	if res.StatusCode == http.StatusNoContent {
		return nil, nil
	}
	if res.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("currently-playing status %d", res.StatusCode)
	}

	var payload struct {
		IsPlaying bool          `json:"is_playing"`
		Item      *spotifyTrack `json:"item"`
	}
	if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
		return nil, err
	}
	if payload.Item == nil || !payload.IsPlaying {
		return nil, nil
	}
	status := payload.Item.toStatus(true)
	return &status, nil
}

func (c *SpotifyClient) fetchRecentlyPlayed(ctx context.Context, accessToken string) (*SpotifyStatus, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, spotifyRecentlyPlayed, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Authorization", "Bearer "+accessToken)

	res, err := c.http.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()

	if res.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("recently-played status %d", res.StatusCode)
	}

	var payload struct {
		Items []struct {
			Track spotifyTrack `json:"track"`
		} `json:"items"`
	}
	if err := json.NewDecoder(res.Body).Decode(&payload); err != nil {
		return nil, err
	}
	if len(payload.Items) == 0 {
		return nil, nil
	}
	status := payload.Items[0].Track.toStatus(false)
	return &status, nil
}
