# Escape call

A fake incoming call for leaving real conversations. Made for phone browsers.

## Run it

Needs Node 22 or newer.

```sh
npm ci
npm start        # http://localhost:4173
npm test
npm run test:e2e # once: npx playwright install chromium
```

To run the browser tests on an installed Edge or Chrome instead, set
`E2E_CHANNEL` to `msedge` or `chrome`.

## Deploy

Import the repository in Vercel and keep the defaults. `vercel.json` publishes
`public/` and sets the security headers. There are no environment variables.
