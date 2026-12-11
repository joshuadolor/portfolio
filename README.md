# Joshua Dolor — Portfolio

Vite + React portfolio site.

## Scripts

```bash
npm install
npm run dev      # local development
npm run build    # production build → dist/
npm run lint
npm run preview
```

## CI/CD

GitHub Actions:

- **CI** (`.github/workflows/ci.yml`) — lint + build on push/PR to `master`
- **Deploy** (`.github/workflows/deploy.yml`) — on push to `master`, lint + build and deploy the static `dist/` to the Hostinger website `joshuadolor.com` through the Hostinger API, then verify the live page matches the build.

Required repository secret: `HOSTINGER_API_TOKEN` (hPanel → API). Add it under **Settings → Secrets and variables → Actions**; the deploy job fails with a clear message until it exists. The old Docker/GHCR + SSH server path in [`deploy/`](deploy/README.md) is no longer used.
