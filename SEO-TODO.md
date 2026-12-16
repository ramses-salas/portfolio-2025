# SEO to-do

What's already done: prerendered page content in both languages, trailing-slash
URLs everywhere (enforced by the build), `sitemap.xml` and `robots.txt`, one
`<h1>` per page, real alt text fallbacks, and JSON-LD for the Person, events and
projects (see `src/seo/`).

Effort: **S** < 1 h · **M** a few hours · **L** a day or more

## 1. Right after deploying

- [ ] **S** Submit `https://ramsessalas.com/sitemap.xml` in Google Search Console
- [ ] **S** Request indexing with URL Inspection for home, `/about/`, `/events/` and two or three project pages
- [ ] **S** Add the site to Bing Webmaster Tools (it can import from Search Console)
- [ ] **S** Check `/`, `/events/` and a project page in the [Rich Results Test](https://search.google.com/test/rich-results) and [validator.schema.org](https://validator.schema.org)

## 2. Quick wins

- [ ] **S** Per-page `og:image`: project pages still share the logo as preview image. Use the project thumbnail (in `scripts/prerender-head.js`), so links shared on social media and chats show the work
- [x] **S** Add the Vimeo profile to `sameAs` in `index.html`
- [x] **S** Add ORCID to `sameAs` (https://orcid.org/0009-0002-8472-5641)
- [ ] **S** Add Wikidata to `sameAs` if an entry about you ever exists (it should be created by someone else, based on independent coverage)
- [x] **S** GitHub profile: name "Ramses Salas", bio, website link to the site
- [ ] **S** GitHub profile README (a repo named `ramses-salas` with a short intro and a link to the site), and pin the portfolio and creative-coding repos
- [x] **S** Instagram, LinkedIn and Behance link to the site; Instagram name in plain text ("Ramses Salas")
- [x] **S** ORCID published name "Ramses Salas", full-name variants under "Also known as"
- [x] **S** Event copy cleanup in `src/config/events.ts`: "Work — Context" titles, venues as places with "·" for two-part names, consistent dashes, Synthara as a date range
- [x] **M** Events page at 1024px wide: long title words spilled into the venue column. The four-column table now starts at 1280px, where the site's type scale shrinks

## 3. Before the next announced event

- [x] **M** Street address per event (`streetAddress`, `postalCode` in `src/config/events.ts`, output in the JSON-LD): 16 of 17 events, Acid Reflux was a secret location
- [ ] **M** Add optional `image` and short `description` fields to events and output them in `src/seo/eventsJsonLd.ts`. Google wants both before it shows an event result
- [ ] **S** Fill in image, description and address for the next upcoming event
- [x] **S** Show the street address under the venue on the events page, so the structured data matches what the page shows
- [ ] **S** Redeploy after the event ends (the home page's "upcoming" markup is decided at build time), or set up a scheduled Netlify build hook to rebuild weekly

## 4. Content

- [ ] **M** Real alt text for gallery images: add `alt="…"` to `<Image>` in the project MDX files, starting with the projects you most want found
- [ ] **M** Spanish version of the journal article (`content/articles/<slug>/es.mdx`). Until then the Spanish URL shows the English text with an English canonical
- [ ] **M** A short intro paragraph on Archive and Journal (around 100 words each today)
- [ ] **L** Keep publishing journal articles. New, linked content is what brings recurring visits from search

## 5. Links from other sites (biggest ranking factor left)

- [ ] **M** Ask festivals, venues and collaborators to link to the matching project page, for example Sehsüchte → `/project/organismus/`, Art Space in Exile → `/project/the-post-human-shop/`
- [ ] **M** Add your site link wherever you're credited: festival programs, residency pages, collaborators' sites, press
- [ ] **S** Optional: register the old `ramjsm` GitHub name with a second account so old links can't be taken over

## 6. Technical

- [ ] **L** Restore `<meta name="viewport" content="width=device-width, initial-scale=1">` in `index.html` (removed in commit 7dce581). Without it phones render the site as a ~980px page zoomed out, which Google's mobile checks and Lighthouse flag. The mobile design is tuned to that (30px root font below 1280px in `src/App.css`), so the tag needs a retuned mobile type scale at the same time

- [ ] **M** Measure Core Web Vitals with [PageSpeed Insights](https://pagespeed.web.dev) on home and a project page (mobile)
- [ ] **L** Speed up first content: the preloader waits for WebGL assets before showing the page. Consider showing content first and loading the effects after
- [ ] **M** Split the main JavaScript bundle (Vite warns about large chunks): load Three.js / R3F parts lazily
- [ ] **M** Real 404 page: unknown URLs currently return the home page with status 200 (Netlify SPA fallback), which Google treats as soft 404s
- [x] **S** `BlogPosting` JSON-LD for journal articles (author, date, headline), in `src/seo/articleJsonLd.ts`

## 7. Optional structured data (low priority)

- [ ] **S** Residencies and training as organizations linked to the Person (data in `src/config/about.ts`)
- [ ] **M** Collaborators from project credits as `contributor` (needs a person/organization split)
- [x] **M** `VideoObject` for project videos (dated with the project's `date`; year-only projects are skipped until they get a full date)

## 8. Monitoring

- [ ] **S** In 2–4 weeks: Search Console indexing report, Events report, queries for your name and project titles
- [ ] **S** Every few months: re-run PageSpeed Insights and the Rich Results Test, check for crawl errors
