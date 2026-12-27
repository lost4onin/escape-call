package server

import "testing"

func TestLoadConfig(t *testing.T) {
	for text, want := range map[string]int{
		"": defaultRateLimit, "1": 1, "10000": 10_000,
		"0": 0, "-3": 0, "10001": 0, "many": 0, "1.5": 0,
	} {
		config, err := LoadConfig(func(string) string { return text })
		if config.RateLimitPerMinute != want || (err != nil) != (want == 0) {
			t.Errorf("%q: got %+v, %v", text, config, err)
		}
	}
}
