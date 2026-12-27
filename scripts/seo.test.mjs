import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const read = (path) => readFileSync(path, 'utf8')
const json = (path) => JSON.parse(read(path))
const escapeHtml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#x27;')

test('prerendered age gate is hidden before React only for accepted visitors', () => {
  const html = read('dist/index.html')
  const head = html.split('</head>')[0]
  const script = head.match(/<script>([\s\S]*?)<\/script>/)?.[1]
  assert.ok(script, 'early age-check script missing from head')
  assert.match(head, /html\.age-accepted #root\s*\{\s*display:\s*none/)

  for (const [storedValue, expected] of [['true', true], ['false', false], [null, false]]) {
    let hidden = false
    runInNewContext(script, {
      localStorage: { getItem: (key) => key === 'h-wiki-age-18-accepted' ? storedValue : null },
      document: { documentElement: { classList: { add: (name) => { hidden = name === 'age-accepted' } } } },
    })
    assert.equal(hidden, expected, `Unexpected result for ${storedValue}`)
  }
})

for (const [id, name] of [['zone-nova', 'Zone Nova'], ['sin-phantom', 'Sin Phantom']]) {
  test(`${name} tier list is prerendered without images using current rankings`, () => {
    const html = read(`dist/${id}/tier-list/index.html`)
    const tierList = json(`src/data/${id}/tier-list.json`)
    const characters = json(`src/data/${id}/characters.json`)
    const remembrances = json(`src/data/${id}/remembrances.json`)
    const url = `https://cyclehit.github.io/h-wiki/${id}/tier-list/`

    assert.ok(html.includes(`<h1>${name} Tier List</h1>`))
    assert.ok(html.includes('role="dialog"'))
    assert.ok(!/<img\b/i.test(html))
    assert.ok(html.includes(`<link rel="canonical" href="${url}"`))
    assert.ok(read('dist/sitemap.xml').includes(`<loc>${url}</loc>`))

    for (const [category, label] of [['pvp', 'PvP'], ['pve', 'PvE'], ['remembrances', 'Remembrances']]) {
      assert.ok(html.includes(`<h2>${label}</h2>`))
      const entries = category === 'remembrances' ? remembrances : characters
      const ids = tierList[category].flatMap(({ ranks }) => Object.values(ranks).flat())
      const entry = entries.find(({ id: entryId }) => ids.includes(entryId))
      assert.ok(entry, `No ${category} entry found in ${name} data`)
      assert.ok(html.includes(escapeHtml(entry.name)), `${entry.name} missing from ${category}`)
    }
  })

  test(`${name} characters are prerendered without images using current data`, () => {
    const html = read(`dist/${id}/characters/index.html`)
    const characters = json(`src/data/${id}/characters.json`)
    const url = `https://cyclehit.github.io/h-wiki/${id}/characters/`

    assert.ok(html.includes(`<title>${name} Characters`))
    assert.ok(html.includes(`<h1>${name} Characters</h1>`))
    assert.ok(html.includes('role="dialog"'))
    assert.ok(!/<img\b/i.test(html))
    assert.ok(html.includes(`<link rel="canonical" href="${url}"`))
    assert.ok(read('dist/sitemap.xml').includes(`<loc>${url}</loc>`))
    assert.ok(characters.length > 0)
    for (const character of characters) {
      assert.ok(html.includes(escapeHtml(character.name)), `${character.name} missing`)
    }
  })
}
