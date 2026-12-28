package server

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"strings"
	"testing"
	"time"
)

func TestPresetsAreListed(t *testing.T) {
	response := ask(Default.Presets, http.MethodGet)
	var body struct{ Presets []Preset }
	if err := json.Unmarshal(response.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	if response.Code != http.StatusOK || len(body.Presets) == 0 {
		t.Fatalf("%d %s", response.Code, response.Body)
	}
	if want := (Preset{Label: "Mum", Name: "Mum", Ringtone: "bell"}); body.Presets[0] != want {
		t.Errorf("first is %+v", body.Presets[0])
	}
	if got := response.Header().Get("Cache-Control"); got != "public, max-age=3600" {
		t.Errorf("Cache-Control = %q", got)
	}
}

type brokenStore struct{}

func (brokenStore) Presets(context.Context) ([]Preset, error) {
	return nil, errors.New("the address book is on fire")
}

func TestBrokenStoreIsAnInternalError(t *testing.T) {
	handler := New(roomy, brokenStore{}, quiet(), time.Now).Presets
	response := ask(handler, http.MethodGet)
	if response.Code != http.StatusInternalServerError || failureOf(t, response).Error.Kind != KindInternal {
		t.Errorf("%d %s", response.Code, response.Body)
	}
	if strings.Contains(response.Body.String(), "fire") {
		t.Error("the visitor was told about the fire")
	}
}

func TestUnusablePresetsAreRefused(t *testing.T) {
	const good = `{"label":"Mum","name":"Mum","ringtone":"bell"}`
	if presets, err := parsePresets([]byte("[" + good + "]")); err != nil || len(presets) != 1 {
		t.Fatalf("%v, %v", presets, err)
	}
	for _, bad := range []string{
		`{"label":"","name":"Mum","ringtone":"bell"}`,
		`{"label":"Mum","name":" Mum","ringtone":"bell"}`,
		`{"label":"Mum","name":"M\u0007m","ringtone":"bell"}`,
		`{"label":"Mum","name":"` + strings.Repeat("x", maxNameLength+1) + `","ringtone":"bell"}`,
		`{"label":"Mum","name":"Mum","ringtone":"polka"}`,
		`{"label":"Mum","name":"Mum","ringtone":"bell","mood":"cross"}`,
		`{`,
	} {
		if _, err := parsePresets([]byte("[" + good + "," + bad + "]")); err == nil {
			t.Errorf("%s was accepted", bad)
		}
	}
}

// The page's tests read the same file, so page and server cannot disagree about a name.
func TestNamesFollowThePagesRule(t *testing.T) {
	data, err := os.ReadFile("testdata/names.json")
	if err != nil {
		t.Fatal(err)
	}
	var names struct{ Accepted, Refused []string }
	if err := json.Unmarshal(data, &names); err != nil {
		t.Fatal(err)
	}
	for _, name := range names.Accepted {
		if !presentable(name) {
			t.Errorf("%q was refused", name)
		}
	}
	for _, name := range names.Refused {
		if presentable(name) {
			t.Errorf("%q was accepted", name)
		}
	}
}
