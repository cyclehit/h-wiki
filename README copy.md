# H Wiki

Static gacha game wiki built with Vite, React, and TypeScript.

## Development

```bash
nvm use
npm install
npm start
```

## Build

```bash
npm run build
npm run preview
```

## Deployment

Create and push a `v*` tag to start the GitHub Actions workflow:

```bash
git tag v1.0.0
git push origin v1.0.0
```

The workflow builds the static site and publishes `dist/` to the `public` branch. To roll back, run the workflow for an earlier tag.

The site uses browser routes under `/h-wiki/`; `dist/404.html` provides GitHub Pages fallback for direct route access.
