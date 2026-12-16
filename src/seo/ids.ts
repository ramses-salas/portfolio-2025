/**
 * Stable JSON-LD identifiers shared across pages, so nodes on different
 * pages refer to the same thing. The Person node itself lives in
 * `index.html`; keep `PERSON_ID` in sync with its `@id`.
 */
export const SITE_URL = 'https://ramsessalas.com'

export const PERSON_ID = `${SITE_URL}/#person`

/** The work a project page describes (language-independent). */
export const projectWorkId = (slug: string) =>
  `${SITE_URL}/project/${slug}/#work`

/** The film a project page plays (language-independent). */
export const projectFilmId = (slug: string) =>
  `${SITE_URL}/project/${slug}/#film`

/** An event listed on the events page (language-independent). */
export const eventId = (slug: string) => `${SITE_URL}/events/#${slug}`

/** A journal article (language-independent). */
export const articleId = (slug: string) =>
  `${SITE_URL}/journal/${slug}/#article`

/** The site-wide WebSite node in `index.html`. */
export const WEBSITE_ID = `${SITE_URL}/#website`
