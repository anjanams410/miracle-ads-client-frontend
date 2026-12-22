# Miracle Ads: public website

The public classifieds website for Miracle Ads (Jobs · Vehicles · Property).
Next.js 15 (server-rendered for SEO), Tailwind CSS, Sinhala/English.

It talks to the Miracle Ads API. Category fields and forms come from the API
(`GET /meta/categories`), so the website and future mobile apps share one source.

## Run locally

You need the API running locally on port 8000 (separate repo).

```bash
cp .env.example .env.local      # fill in values
npm install
npm run dev                     # http://localhost:3000
```

## Checks (same as CI)

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Configuration

All settings are in `.env.example`. `NEXT_PUBLIC_*` values are built into the
browser bundle, so never put a secret in them.

## Docker

```bash
docker build -t miracle-ads-web \
  --build-arg NEXT_PUBLIC_API_URL=<api url> \
  --build-arg NEXT_PUBLIC_SITE_URL=<site url> .
```

In production the image runs next to the API with Docker Compose. Server-side
rendering reaches the API through `API_INTERNAL_URL`.
