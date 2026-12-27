package server

import (
	"fmt"
	"strconv"
)

// Config is everything the environment may change.
type Config struct {
	// RateLimitPerMinute is how many requests one visitor gets.
	RateLimitPerMinute int
}

const defaultRateLimit = 60

// LoadConfig reads the settings, and refuses a bad one rather than guess.
func LoadConfig(getenv func(string) string) (Config, error) {
	config := Config{RateLimitPerMinute: defaultRateLimit}
	if text := getenv("RATE_LIMIT_PER_MINUTE"); text != "" {
		limit, err := strconv.Atoi(text)
		if err != nil || limit < 1 || limit > 10_000 {
			return Config{}, fmt.Errorf("RATE_LIMIT_PER_MINUTE must be a whole number from 1 to 10000")
		}
		config.RateLimitPerMinute = limit
	}
	return config, nil
}
