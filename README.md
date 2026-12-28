# Escape call

A fake incoming call for leaving real conversations. Made for phone browsers.

## Run it

Needs Go 1.27 and Node 22 or newer.

```sh
npm ci
npm start        # http://localhost:4173
go test ./...
npm test
npm run test:e2e # once: npx playwright install chromium
```

To run the browser tests on an installed Edge or Chrome instead, set
`E2E_CHANNEL` to `msedge` or `chrome`.

On a phone, "Add to Home Screen" gives it an icon and hides the address bar.

## What a browser will not do

- Ring while the phone is locked or the page is closed. The screen is kept on
  while a call is planned, where the browser allows it.
- Vibrate on an iPhone. No iPhone browser can.
- Ring over the silent switch or a volume of zero.
- Feel a shake without permission. Some browsers ask first; if refused, use the button.

## How it is built

- `public/` is the page: plain modules, no build step. The caller's name never leaves it.
- `api/` holds one Go function per address, `server/` what they do: `/api/presets`
  lists the usual callers, `/healthz` says whether anyone is home.
- `cmd/local` serves both on your machine, with the headers from `vercel.json`.

To change the usual callers, edit `server/presets.json`.

## Deploy

Import the repository in Vercel and keep the defaults. `vercel.json` publishes
`public/`, builds `api/` and sets the security headers. `RATE_LIMIT_PER_MINUTE` is the
only setting, and optional (see `.env.example`). The limit is held in memory by each
running function, so it is best effort.

To check a deployment, open `/healthz`: it answers `{"status":"ok"}`.
