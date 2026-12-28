package server

import (
	"bytes"
	"context"
	_ "embed"
	"encoding/json"
	"fmt"
	"log/slog"
	"net/http"
	"slices"
	"strings"
	"unicode"
	"unicode/utf16"
)

const maxNameLength = 40

// The tunes the page can play. It synthesises them, so only the names travel.
var ringtones = []string{"bell", "pager", "chime"}

// Preset is somebody who might plausibly call.
type Preset struct {
	Label    string `json:"label"`
	Name     string `json:"name"`
	Ringtone string `json:"ringtone"`
}

// PresetStore knows who might call.
type PresetStore interface {
	Presets(ctx context.Context) ([]Preset, error)
}

//go:embed presets.json
var builtInPresets []byte

type staticPresets []Preset

func (s staticPresets) Presets(context.Context) ([]Preset, error) { return s, nil }

// parsePresets reads a list of presets the page is able to show and play.
func parsePresets(data []byte) (staticPresets, error) {
	decoder := json.NewDecoder(bytes.NewReader(data))
	decoder.DisallowUnknownFields()
	var presets staticPresets
	if err := decoder.Decode(&presets); err != nil {
		return nil, fmt.Errorf("presets: %w", err)
	}
	for i, preset := range presets {
		if !presentable(preset.Label) || !presentable(preset.Name) || !slices.Contains(ringtones, preset.Ringtone) {
			return nil, fmt.Errorf("presets: number %d cannot be used", i+1)
		}
	}
	return presets, nil
}

// presentable follows the page's rule for names, down to counting length as JavaScript does.
func presentable(text string) bool {
	return text == strings.TrimSpace(text) &&
		len(utf16.Encode([]rune(text))) <= maxNameLength &&
		strings.ContainsFunc(text, visible) && !strings.ContainsFunc(text, unshowable)
}

func visible(r rune) bool { return !unicode.In(r, unicode.Cc, unicode.Cf, unicode.Z) }

// unshowable finds control characters and those that turn the text around them.
func unshowable(r rune) bool {
	return unicode.IsControl(r) || (r >= 0x202A && r <= 0x202E) || (r >= 0x2066 && r <= 0x2069)
}

func listPresets(store PresetStore, logger *slog.Logger) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		presets, err := store.Presets(r.Context())
		if err != nil {
			logger.ErrorContext(r.Context(), "presets", "request_id", requestID(r.Context()), "error", err)
			fail(w, r, KindInternal)
			return
		}
		w.Header().Set("Cache-Control", "public, max-age=3600")
		respond(w, r, http.StatusOK, map[string][]Preset{"presets": presets})
	}
}
