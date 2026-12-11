import { parseFlexibleDate, formatFlexibleDate } from '../utils/date'

export interface Event {
  slug: string
  title: string
  /**
   * One or more dates. Each date can be a full ISO 8601 date
   * (e.g. "2026-05-12") or a year-only string (e.g. "2023") when the
   * exact date is unknown. Pass an array for events that span / repeat on
   * multiple days (e.g. ["2026-04-23", "2026-04-25"]).
   */
  date: string | string[]
  /**
   * Treat two dates as one continuous run (start and end) instead of
   * separate days: shown as "21 Aug – 3 Sep 2023".
   */
  range?: boolean
  /**
   * Optional start time (and optional range) in 24h format, e.g. "19:00"
   * or "19:00 – 22:00". Rendered under the date when present.
   */
  time?: string
  /** City / country, e.g. "Berlin, DE". */
  location?: string
  /** Specific venue / space name, e.g. "Hotel Continental". */
  venue?: string
  /**
   * Street address of the venue, as given on the event's linked page, e.g.
   * "Kottbusser Damm 95". Used in the structured data (Google needs it to
   * show an event result).
   */
  streetAddress?: string
  postalCode?: string
  link?: string
  /** Slug of the project shown at this event, when it has a project page. */
  project?: string
}

/** Normalizes the `date` field to an array for iteration. */
export const getEventDates = (date: Event['date']): string[] =>
  Array.isArray(date) ? date : [date]

export const eventsList: Event[] = [
  {
    slug: 'to-inhabit-the-yes',
    title: 'To Inhabit the Yes — Possible Worlds',
    date: ['2026-11-26', '2026-11-27'],
    location: 'Berlin, DE',
    time: '20:15',
    venue: 'PIP Studio',
    streetAddress: 'Am Flutgraben 3',
    postalCode: '12435',
    link: 'https://www.instagram.com/p/DfwP2zHjYLn/?img_index=1',
  },
  {
    slug: 'organism-sehsuechte-2026',
    project: 'organismus',
    title: 'Organismus — Sehsüchte Festival',
    date: ['2026-04-23', '2026-04-25'],
    time: '20:30 – 21:00',
    location: 'Potsdam, DE',
    venue: 'Waschhaus Potsdam',
    streetAddress: 'Schiffbauergasse 6',
    postalCode: '14467',
    // The festival's programme page is gone (404); this is its Web Archive copy.
    link: 'https://web.archive.org/web/20260714184431/https://sehsuechte.de/en/programme/projection-mapping-thursday/',
  },
  {
    slug: 'experimental-commons-2026-04-30',
    project: 'sing-or-sink',
    title: 'Experimental Commons — Residency Showcase by CCCBerlin × A MAZE.',
    date: '2026-04-30',
    time: '14:00 – 15:00',
    location: 'Berlin, DE',
    venue: 'B-dome · RAW Gelände',
    streetAddress: 'Revaler Straße 99',
    postalCode: '10245',
    link: 'https://www.instagram.com/p/DXKYLtNijKE/',
  },
  // Past events sourced from the About page "Participations" list.
  {
    slug: 'posthuman-shop-2026',
    project: 'the-post-human-shop',
    title: 'The Post Human Shop — Vorspiel 2026',
    date: '2026-02-18',
    time: '19:00 – 20:00',
    location: 'Berlin, DE',
    venue: 'Hotel Continental · Art Space in Exile',
    streetAddress: 'Elsenstraße 87',
    postalCode: '12435',
    link: 'https://www.instagram.com/p/DTIhNZeDdHl/?hl=en',
  },
  {
    slug: 'radical-tenderness-2026',
    project: 'radical-tenderness',
    title: 'Radical Tenderness — Songs of Uprising',
    venue: 'Pandora Art Gallery',
    time: '18:00 – 22:00',
    location: 'Berlin, DE',
    date: '2026-02-08',
    streetAddress: 'Mittenwalder Straße 6',
    postalCode: '10961',
    link: 'https://www.instagram.com/p/DUdH-tWjHGB/',
  },
  {
    slug: 'el-mundo-que-imaginamos-2026',
    title: 'Workshop: El mundo que imaginamos',
    date: '2026-02-16',
    time: '19:00 – 21:00',
    venue: 'School of Machines',
    location: 'Berlin, DE',
    streetAddress: 'Veteranenstr. 21',
    postalCode: '10119',
    link: 'https://www.schoolofma.org/news/humanos-cuestionando-las-maquinas',
  },
  {
    slug: 'myths-of-tomorrow-2025',
    project: 'the-post-human-shop',
    title: 'The Post Human Shop — Myths of Tomorrow',
    date: '2025-09-25',
    time: '17:00 – 22:00',
    venue: 'Hotel Continental · Art Space in Exile',
    location: 'Berlin, DE',
    streetAddress: 'Elsenstraße 87',
    postalCode: '12435',
    link: 'https://www.instagram.com/p/DPCVxdIjIAN/?img_index=5',
  },
  {
    slug: 'acid-reflux-2024',
    title: 'Acid Reflux — Series Parties Visuals',
    date: ['2024-07-06', '2024-08-03', '2024-09-06'],
    time: '12:00 – 02:00',
    venue: 'Secret Location',
    location: 'Berlin, DE',
    link: 'https://www.instagram.com/p/C_lHBO1t_Yd/?hl=en',
  },
  {
    slug: 'raw-skpz-open-studios-2023',
    project: 'the-magic-box',
    title: 'The Magic Box — Open Studios',
    venue: 'Beamtenwohnhaus · RAW SKPZ',
    location: 'Berlin, DE',
    date: '2023-09-09',
    time: '12:00 – 18:00',
    streetAddress: 'Revaler Straße 99',
    postalCode: '10245',
    link: 'https://www.instagram.com/stories/highlights/18005040343803544/',
  },
  {
    slug: 'paula-fraile-open-studios-2023',
    title: 'Open Studios',
    venue: 'Paula Fraile Studio · Westwerk',
    location: 'Leipzig, DE',
    date: '2023-07-22',
    time: '20:00 – 22:00',
    streetAddress: 'Karl-Heine-Str. 93',
    postalCode: '04229',
    link: 'https://www.instagram.com/stories/highlights/18053552674947801/?hl=en',
  },
  {
    slug: 'synthara-conscious-madness-2023',
    project: 'synthara',
    title: 'Synthara — Conscious Madness Festival',
    date: ['2023-08-21', '2023-09-03'],
    range: true,
    venue: 'Kuhlmühle',
    location: 'Wittstock/Dosse, DE',
    streetAddress: 'Kuhlmühler Str.',
    postalCode: '16909',
    link: 'https://www.instagram.com/p/CvuVcOmM4dp/?img_index=3',
  },
  {
    slug: 'as-below-so-above-willow-2021',
    project: 'as-below-so-above',
    title: 'As Below So Above',
    date: '2021-12-04',
    time: '18:00 – 22:00',
    venue: 'Willow Gallery',
    location: 'Berlin, DE',
    streetAddress: 'Wilhelmshavener Str. 47',
    postalCode: '10551',
    link: 'https://www.instagram.com/p/CW565AIM1VW/?hl=en',
  },
  {
    slug: 'scope-sessions-88',
    title: 'Scope Sessions #88: Artist Talk',
    date: '2019-12-05',
    time: '18:30 – 23:30',
    location: 'Berlin, DE',
    venue: 'SomoS Art House',
    streetAddress: 'Kottbusser Damm 95',
    postalCode: '10967',
    link: 'https://scopesessions.org/session/2019/12/05/088.html',
  },
  {
    slug: 'juliette-un-real-desires-2019',
    project: 'juliette',
    title: 'Juliette — Un_Real Desires',
    date: '2019-10-27',
    time: '14:00 – 20:00',
    location: 'Berlin, DE',
    venue: 'SomoS Art House',
    streetAddress: 'Kottbusser Damm 95',
    postalCode: '10967',
    link: 'https://somos-arts.org/un_real-desires-group-exhibition/',
  },
  {
    slug: 'tracking-injuve-2018',
    title: 'Tracking — INJUVE',
    date: '2018-05-11',
    time: '21:00 – 22:00',
    location: 'León, ES',
    venue: 'Teatro El Albéitar · Universidad de León',
    streetAddress: 'Avda. de la Facultad 25',
    postalCode: '24004',
    // The university's page is gone (404); this is its Web Archive copy.
    link: 'https://web.archive.org/web/20250523074624/https://actividadesculturales.unileon.es/123',
  },
  {
    slug: 'tracking-semana-ciencia-2017',
    title: 'Tracking — Semana de la Ciencia 2017',
    date: '2017-11-10',
    time: '20:00',
    location: 'Leganés, ES',
    venue: 'Auditorio UC3M',
    streetAddress: 'Avenida de la Universidad 30',
    postalCode: '28911',
    link: 'https://elvientodelcine.wordpress.com/2017/11/08/tracking/',
  },
  {
    slug: 'tracking-danzamos-2017',
    title: "Tracking — Danza_MOS'17",
    date: '2017-09-29',
    time: '19:00 – 20:00',
    location: 'Madrid, ES',
    venue: 'Centro Cultural Conde Duque',
    streetAddress: 'Calle del Conde Duque 9-11',
    postalCode: '28015',
    link: 'https://www.condeduquemadrid.es/actividades/injuve',
  },
]

/**
 * Returns a comparable timestamp for a single date, treating year-only
 * entries as January 1st of that year.
 */
export const getEventTimestamp = parseFlexibleDate

/** Timestamps for every date of an event. */
export const getEventTimestamps = (date: Event['date']): number[] =>
  getEventDates(date).map(getEventTimestamp)

/** Earliest upcoming timestamp, or +Infinity if none are in the future. */
const nextUpcomingTimestamp = (date: Event['date'], now: number): number => {
  const upcoming = getEventTimestamps(date).filter((t) => t >= now)
  return upcoming.length > 0 ? Math.min(...upcoming) : Number.POSITIVE_INFINITY
}

/** Latest timestamp across all dates. */
const latestTimestamp = (date: Event['date']): number =>
  Math.max(...getEventTimestamps(date))

export const getUpcomingEvents = (now: Date = new Date()): Event[] => {
  const nowMs = now.getTime()
  return eventsList
    .filter((event) => getEventTimestamps(event.date).some((t) => t >= nowMs))
    .sort(
      (a, b) =>
        nextUpcomingTimestamp(a.date, nowMs) -
        nextUpcomingTimestamp(b.date, nowMs)
    )
}

export const getPastEvents = (now: Date = new Date()): Event[] => {
  const nowMs = now.getTime()
  return eventsList
    .filter((event) => getEventTimestamps(event.date).every((t) => t < nowMs))
    .sort((a, b) => latestTimestamp(b.date) - latestTimestamp(a.date))
}

/**
 * The events shown on the home page: upcoming ones first (soonest first),
 * then the most recent past ones, up to `count` in total.
 */
export const getLatestEvents = (
  count: number = 3,
  now: Date = new Date()
): Event[] => [...getUpcomingEvents(now), ...getPastEvents(now)].slice(0, count)

export const formatEventDate = formatFlexibleDate

/**
 * Street line shown under the venue: "Schiffbauergasse 6, 14467 Potsdam".
 * The city comes from `location` ("Potsdam, DE"); empty without a street.
 */
export const formatEventAddress = ({
  streetAddress,
  postalCode,
  location,
}: Pick<Event, 'streetAddress' | 'postalCode' | 'location'>): string => {
  if (!streetAddress) return ''
  const city = location?.split(',')[0].trim()
  const place = [postalCode, city].filter(Boolean).join(' ')
  return place ? `${streetAddress}, ${place}` : streetAddress
}
