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

The build prerenders text-only home, tier-list, character-list, and character-detail pages and generates `dist/sitemap.xml`. Images are loaded after the age warning is accepted; text and direct image URLs remain public. After deployment, add the URL-prefix property `https://cyclehit.github.io/h-wiki/` in Google Search Console, submit `https://cyclehit.github.io/h-wiki/sitemap.xml`, and request indexing for important pages with URL Inspection. Google may take days or weeks to recrawl; indexing and search appearance are not guaranteed.

Google's [site names](https://developers.google.com/search/docs/appearance/site-names) and [search favicons](https://developers.google.com/search/docs/appearance/favicon-in-search) apply to the hostname, not individual subdirectories. The `WebSite` markup and favicon on `/h-wiki/` do not by themselves establish a separate Google site name or favicon. To make H Wiki eligible for those signals, control the root `https://cyclehit.github.io/` (currently a 404) and publish its homepage with the `WebSite` name and favicon link, or use a dedicated domain/subdomain. The PNG favicon must be accessible to Googlebot-Image.

The included `/h-wiki/robots.txt` is for testing; Google reads robots.txt from the domain root instead.

Run `npm run build && node --test scripts/seo.test.mjs` to verify the generated search pages.
