import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const server = await createServer({
  appType: 'custom',
  server: { middlewareMode: true },
})

try {
  await server.ssrLoadModule('/src/i18n/index.ts')
  const { default: AgeGate } = await server.ssrLoadModule('/src/components/AgeGate.tsx')
  const { gameIds, games } = await server.ssrLoadModule('/src/data/games.ts')
  const { getSeoPage, getSeoMetaTags, getSeoStructuredData } = await server.ssrLoadModule('/src/utils/seo.ts')
  const template = await readFile('dist/index.html', 'utf8')
  const paths = ['/', ...gameIds.flatMap((id) => [
    `/${id}/tier-list/`,
    `/${id}/characters/`,
    ...games[id].characters.map((character) => `/${id}/characters/${encodeURIComponent(character.id)}/`),
  ])]
  const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const urls = []

  if (!template.includes('<title>H Wiki</title>') || !template.includes('<div id="root"></div>')) {
    throw new Error('Cannot find expected title or root element in dist/index.html')
  }

  for (const pathname of paths) {
    const page = getSeoPage(pathname)
    if (!page) throw new Error(`Missing SEO metadata for ${pathname}`)
    const content = renderToStaticMarkup(createElement(AgeGate, {
      pathname,
      onAccept: () => {},
      onDecline: () => {},
    }))
    const structuredData = getSeoStructuredData(page)
    const head = [
      `<title>${escapeHtml(page.title)}</title>`,
      `<meta name="description" content="${escapeHtml(page.description)}" />`,
      `<link rel="canonical" href="${escapeHtml(page.url)}" />`,
      ...getSeoMetaTags(page).map(({ attribute, key, content }) => `<meta ${attribute}="${key}" content="${escapeHtml(content)}" />`),
      ...(structuredData ? [`<script type="application/ld+json" data-seo>${JSON.stringify(structuredData).replaceAll('<', '\\u003c')}</script>`] : []),
    ].join('\n    ')
    const html = template
      .replace('<title>H Wiki</title>', head)
      .replace('<div id="root"></div>', `<div id="root">${content}</div>`)
    const directory = join('dist', pathname)
    await mkdir(directory, { recursive: true })
    await writeFile(join(directory, 'index.html'), html)
    urls.push(page.url)
  }

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${escapeHtml(url)}</loc></url>`).join('\n')}\n</urlset>\n`
  await writeFile('dist/sitemap.xml', sitemap)
} finally {
  await server.close()
}
