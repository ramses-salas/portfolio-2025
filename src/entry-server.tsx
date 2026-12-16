/**
 * Build-time render of one route, used by `scripts/prerender-head.js` to put
 * the page content into each route's static HTML for crawlers.
 *
 * The tree mirrors `main.tsx` with `StaticRouter` in place of `BrowserRouter`.
 * Anything that needs the browser (WebGL canvas, smooth scroll, cursor) is
 * rendered from effects or behind `SSRSafe`, so it is simply absent here. The
 * client does not hydrate this markup: `createRoot` replaces it on load.
 */
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App.tsx'
import { AppPreloader } from './components/AppPreloader'
import { IntroProvider } from './contexts/IntroContext'
import { LocaleProvider } from './i18n/LocaleContext'
import { basenameFor, localizePath, type Locale } from './i18n/locales'
import {
  getLatestEvents,
  getPastEvents,
  getUpcomingEvents,
} from './config/events'
import { eventJsonLd } from './seo/eventsJsonLd'
import { projectPageJsonLd } from './seo/projectJsonLd'
import { articlePageJsonLd } from './seo/articleJsonLd'

/** `route` is the unprefixed path (`/about`); `locale` picks the language. */
export function render(route: string, locale: Locale): string {
  return renderToString(
    <StrictMode>
      <LocaleProvider locale={locale}>
        <IntroProvider>
          <AppPreloader>
            <StaticRouter
              basename={basenameFor(locale)}
              // The URL the page is served at (`/es/about/`), so links built
              // from the current path, like the language switcher, match it.
              location={localizePath(route.replace(/\/?$/, '/'), locale)}
            >
              <App />
            </StaticRouter>
          </AppPreloader>
        </IntroProvider>
      </LocaleProvider>
    </StrictMode>
  )
}

/**
 * Page-specific JSON-LD nodes for `route`, beyond the site-wide Person and
 * WebSite graph in `index.html`. Each page only describes what it shows:
 * the events page lists every event, the home page only the latest ones, a
 * project page its work and the events it was shown at, a journal article
 * itself.
 * Which events are latest is decided at build time, so a deploy refreshes it.
 */
export function structuredData(
  route: string,
  locale: Locale
): Record<string, unknown>[] {
  const project = route.match(/^\/project\/([^/]+)$/)
  if (project) return projectPageJsonLd(project[1], locale)
  const article = route.match(/^\/journal\/([^/]+)$/)
  if (article) return articlePageJsonLd(article[1], locale)
  switch (route) {
    case '/events':
      return [...getUpcomingEvents(), ...getPastEvents()].map(eventJsonLd)
    case '/':
      return getLatestEvents().map(eventJsonLd)
    default:
      return []
  }
}
