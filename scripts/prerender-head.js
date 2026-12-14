/**
 * Post-build step: emits one `index.html` per route and locale, each a copy of
 * the built SPA shell with its own <html lang>, <title>, description,
 * canonical, OG/Twitter tags, JSON-LD description and hreflang alternates,
 * plus the route's rendered page content inside `#root`. Also writes
 * `sitemap.xml` and `robots.txt`.
 *
 * The content comes from the SSR bundle built from `src/entry-server.tsx`
 * (`dist-ssr/`). The app itself stays client-rendered: `createRoot` replaces
 * the static markup on load, so the static HTML only has to be right for
 * crawlers and link previews.
 *
 * Metadata comes from the `seo` frontmatter of the MDX files in `content/`.
 * Project routes are discovered from `content/projects/*`; the page routes
 * are listed below and must match `src/router/index.tsx`.
 *
 * The locale list and URL scheme mirror `src/i18n/locales.ts`
 * (default locale at `/x`, others at `/<locale>/x`). Public URLs end in a
 * slash (`/about/`): each page is served from `<route>/index.html` and the
 * host redirects `/about` to `/about/`, so canonicals, alternates and the
 * sitemap point at the URL that actually answers.
 */
import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import matter from 'gray-matter'

const SITE_URL = 'https://ramsessalas.com'
const DIST = 'dist'
const SSR_ENTRY = 'dist-ssr/entry-server.js'
const CONTENT = 'content'
const LOCALES = ['en', 'es']
const DEFAULT_LOCALE = 'en'

/** Page routes backed by `content/pages/<page>/<locale>.mdx`. */
const PAGES = [
  { route: '/', page: 'home' },
  { route: '/about', page: 'about' },
  { route: '/archive', page: 'archive' },
  { route: '/events', page: 'events' },
  { route: '/journal', page: 'journal' },
]

const escapeHtml = (value) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const exists = (file) =>
  fs.access(file).then(
    () => true,
    () => false
  )

/** `/about` -> `/about` (en) or `/es/about` (es); `/` -> `/` or `/es/`. */
function localizedRoute(route, locale) {
  if (locale === DEFAULT_LOCALE) return route
  return route === '/' ? `/${locale}/` : `/${locale}${route}`
}

/** Public URL of a route: always with a trailing slash. */
function publicUrl(route, locale) {
  return `${SITE_URL}${localizedRoute(route, locale).replace(/\/?$/, '/')}`
}

async function readFrontmatter(directory, locale) {
  const file = path.join(directory, `${locale}.mdx`)
  if (!(await exists(file))) return undefined
  const data = matter(await fs.readFile(file, 'utf8')).data
  if (!data.seo?.title || !data.seo?.description) {
    throw new Error(`${file}: frontmatter needs seo.title and seo.description`)
  }
  return data
}

/** Every route with the locales that actually have content for it. */
async function collectRoutes() {
  const entries = PAGES.map(({ route, page }) => ({
    route,
    directory: path.join(CONTENT, 'pages', page),
  }))

  const projectsDir = path.join(CONTENT, 'projects')
  for (const dirent of await fs.readdir(projectsDir, { withFileTypes: true })) {
    if (!dirent.isDirectory()) continue
    entries.push({
      route: `/project/${dirent.name}`,
      directory: path.join(projectsDir, dirent.name),
    })
  }

  const articlesDir = path.join(CONTENT, 'articles')
  for (const dirent of await fs.readdir(articlesDir, { withFileTypes: true })) {
    if (!dirent.isDirectory()) continue
    entries.push({
      route: `/journal/${dirent.name}`,
      directory: path.join(articlesDir, dirent.name),
    })
  }

  const routes = []
  for (const { route, directory } of entries) {
    const seoByLocale = {}
    let listed = true
    let draft = false
    for (const locale of LOCALES) {
      const data = await readFrontmatter(directory, locale)
      if (!data) continue
      seoByLocale[locale] = data.seo
      // `soon` articles are not linked from the site yet, so keep them out
      // of the sitemap until they are published.
      if (data.status === 'soon') listed = false
      if (data.status === 'draft') draft = true
    }
    if (!seoByLocale[DEFAULT_LOCALE]) {
      throw new Error(`${directory}: missing ${DEFAULT_LOCALE}.mdx`)
    }
    if (draft) {
      // Drafts get no page, and their media in `public/` is not published.
      await fs.rm(path.join(DIST, route), { recursive: true, force: true })
      continue
    }
    routes.push({ route, seoByLocale, listed })
  }
  return routes
}

/** Replaces the first match of `pattern`, failing loudly if the template drifted. */
function replaceOnce(html, pattern, replacer, label) {
  if (!pattern.test(html)) {
    throw new Error(`dist/index.html: could not find ${label} to rewrite`)
  }
  return html.replace(pattern, replacer)
}

function setMetaContent(html, attribute, key, value) {
  const pattern = new RegExp(
    `(<meta\\s+${attribute}="${key}"\\s+content=")[^"]*(")`
  )
  return replaceOnce(
    html,
    pattern,
    (_, open, close) => `${open}${escapeHtml(value)}${close}`,
    `<meta ${attribute}="${key}">`
  )
}

function renderPage(
  template,
  { locale, seo, homeSeo, canonical, alternates, body, jsonLd = [] }
) {
  let html = template

  html = replaceOnce(
    html,
    /(<html\b[^>]*\blang=")[^"]*(")/,
    (_, open, close) => `${open}${locale}${close}`,
    '<html lang>'
  )
  html = replaceOnce(
    html,
    /<title>[\s\S]*?<\/title>/,
    () => `<title>${escapeHtml(seo.title)}</title>`,
    '<title>'
  )
  html = setMetaContent(html, 'name', 'description', seo.description)
  html = replaceOnce(
    html,
    /(<link\s+rel="canonical"\s+href=")[^"]*(")/,
    (_, open, close) => `${open}${canonical}${close}`,
    'canonical link'
  )
  html = setMetaContent(html, 'property', 'og:title', seo.title)
  html = setMetaContent(html, 'property', 'og:description', seo.description)
  html = setMetaContent(html, 'property', 'og:url', canonical)
  html = setMetaContent(html, 'name', 'twitter:title', seo.title)
  html = setMetaContent(html, 'name', 'twitter:description', seo.description)
  html = setMetaContent(html, 'property', 'twitter:url', canonical)

  // JSON-LD: the Person description is the site-wide bio, so it follows the
  // home page copy for the locale on every route.
  html = replaceOnce(
    html,
    /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/,
    (_, open, json, close) => {
      const data = JSON.parse(json)
      for (const node of data['@graph'] ?? []) {
        if (node['@type'] === 'Person') node.description = homeSeo.description
        if (node['@type'] === 'WebSite') node.inLanguage = locale
      }
      const serialized = JSON.stringify(data, null, 2).replace(/</g, '\\u003c')
      return `${open}\n      ${serialized}\n      ${close}`
    },
    'JSON-LD script'
  )

  const links = alternates
    .map(
      ({ hreflang, href }) =>
        `<link rel="alternate" hreflang="${hreflang}" href="${href}">`
    )
    .join('\n      ')
  // Page-specific structured data (e.g. the events on /events/), as its own
  // block next to the site-wide Person/WebSite graph.
  const pageJsonLd =
    jsonLd.length > 0
      ? `\n      <script type="application/ld+json">${JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': jsonLd,
        }).replace(/</g, '\\u003c')}</script>`
      : ''
  html = replaceOnce(
    html,
    /<\/head>/,
    () => `      ${links}${pageJsonLd}\n  </head>`,
    '</head>'
  )

  html = replaceOnce(
    html,
    /<div id="root"><\/div>/,
    () => `<div id="root">${body}</div>`,
    '<div id="root">'
  )

  return html
}

/**
 * Internal links must use the same URL format as the canonicals and the
 * sitemap: a trailing slash (`/about/`, `/project/zama/?filter=all`).
 * Without it every link costs a 301 redirect, so the build fails instead.
 */
function assertSlashedLinks(body, pagePath) {
  const unslashed = new Set()
  for (const [, href] of body.matchAll(/<a\b[^>]*\bhref="(\/[^"]*)"/g)) {
    const [pathname] = href.split(/[?#]/)
    const isFile = /\.[a-z0-9]+$/i.test(pathname)
    if (!isFile && !pathname.endsWith('/')) unslashed.add(href)
  }
  if (unslashed.size > 0) {
    throw new Error(
      `${pagePath}: internal links without a trailing slash: ${[...unslashed].join(', ')}`
    )
  }
}

function renderSitemap(entries) {
  const urls = entries.map(({ loc, alternates }) => {
    const links = alternates
      .map(
        ({ hreflang, href }) =>
          `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`
      )
      .join('\n')
    return `  <url>\n    <loc>${loc}</loc>\n${links}\n  </url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`
}

async function main() {
  const { render, structuredData } = await import(
    pathToFileURL(path.resolve(SSR_ENTRY)).href
  )
  const template = await fs.readFile(path.join(DIST, 'index.html'), 'utf8')
  const routes = await collectRoutes()
  const homeRoute = routes.find(({ route }) => route === '/')
  const sitemapEntries = []
  let count = 0
  let fallbacks = 0

  for (const { route, seoByLocale, listed } of routes) {
    const locales = LOCALES.filter((locale) => seoByLocale[locale])
    const alternates = [
      ...locales.map((locale) => ({
        hreflang: locale,
        href: publicUrl(route, locale),
      })),
      { hreflang: 'x-default', href: publicUrl(route, DEFAULT_LOCALE) },
    ]

    // Every locale gets a page, because the app links to every route in every
    // language. A missing translation renders the default-language content
    // (as the app does), canonicalizes to the default-language URL and stays
    // out of the sitemap and the hreflang alternates.
    for (const locale of LOCALES) {
      const translated = locales.includes(locale)
      const homeSeo =
        homeRoute.seoByLocale[locale] ?? homeRoute.seoByLocale[DEFAULT_LOCALE]
      const canonical = publicUrl(route, translated ? locale : DEFAULT_LOCALE)
      const pagePath = localizedRoute(route, locale)

      let body
      try {
        body = render(route, locale)
      } catch (error) {
        throw new Error(`Rendering ${pagePath} failed`, { cause: error })
      }
      assertSlashedLinks(body, pagePath)

      const html = renderPage(template, {
        locale,
        seo: seoByLocale[locale] ?? seoByLocale[DEFAULT_LOCALE],
        homeSeo,
        canonical,
        alternates,
        body,
        jsonLd: structuredData(route, locale),
      })

      const outDir = path.join(DIST, pagePath)
      await fs.mkdir(outDir, { recursive: true })
      await fs.writeFile(path.join(outDir, 'index.html'), html)
      if (listed && translated) {
        sitemapEntries.push({ loc: canonical, alternates })
      }
      if (!translated) fallbacks += 1
      count += 1
    }
  }

  await fs.writeFile(
    path.join(DIST, 'sitemap.xml'),
    renderSitemap(sitemapEntries)
  )
  await fs.writeFile(
    path.join(DIST, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
  )

  console.log(
    `Prerendered ${count} pages (${routes.length} routes, ${fallbacks} showing untranslated content), sitemap.xml and robots.txt.`
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
