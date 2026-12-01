/**
 * schema.org `Event` nodes for the events in `config/events.ts`, written
 * into the prerendered HTML as JSON-LD (see `entry-server.tsx`). Pure
 * functions: no browser globals, so it runs at build time.
 *
 * - A single date becomes one Event. Several dates become one Event spanning
 *   the first to the last date, with each date as a `subEvent` (separate
 *   showings). With `range: true` the dates are one continuous run: just a
 *   start and an end, no subEvents.
 * - Times are local to the event's country and get that zone's UTC offset
 *   for the date (daylight saving included). A range that ends at or before
 *   its start ("18:00 – 02:00") ends on the next day.
 * - Year-only dates are kept as years, without times.
 */
import { getEventDates, type Event } from '../config/events'
import { PERSON_ID, eventId, projectWorkId } from './ids'

/** Time zone for the country code at the end of `location` ("Berlin, DE"). */
const TIME_ZONES: Record<string, string> = {
  DE: 'Europe/Berlin',
  ES: 'Europe/Madrid',
}

type JsonLd = Record<string, unknown>

const FULL_DATE = /^\d{4}-\d{2}-\d{2}$/
const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/

function splitLocation(location?: string) {
  const [city, country] = (location ?? '').split(',').map((part) => part.trim())
  return { city: city || undefined, country: country || undefined }
}

/** "19:00 – 22:00" / "19:00 - 22:00" / "20:15" -> start and optional end. */
function parseTimeRange(time?: string): { start?: string; end?: string } {
  const [start, end] = (time ?? '').split(/\s*[–—-]\s*/)
  return {
    start: start && CLOCK.test(start) ? start : undefined,
    end: end && CLOCK.test(end) ? end : undefined,
  }
}

function addDays(date: string, days: number): string {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10)
}

/** UTC offset ("+02:00") of `timeZone` at a local date and time. */
function utcOffset(date: string, time: string, timeZone: string): string {
  const [year, month, day] = date.split('-').map(Number)
  const [hour, minute] = time.split(':').map(Number)
  const asIfUtc = Date.UTC(year, month - 1, day, hour, minute)
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
      .formatToParts(new Date(asIfUtc))
      .map(({ type, value }) => [type, Number(value)])
  )
  const wallClock = Date.UTC(
    parts.year,
    parts.month - 1,
    parts.day,
    parts.hour,
    parts.minute
  )
  const minutes = Math.round((wallClock - asIfUtc) / 60000)
  const sign = minutes < 0 ? '-' : '+'
  const abs = Math.abs(minutes)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`
}

/** ISO 8601 date-time for a local date and time, or the bare date. */
function dateTime(date: string, time?: string, timeZone?: string): string {
  if (!time || !FULL_DATE.test(date)) return date
  const offset = timeZone ? utcOffset(date, time, timeZone) : ''
  return `${date}T${time}:00${offset}`
}

/** Start and end of one occurrence on `date`. */
function occurrence(event: Event, date: string) {
  const { start, end } = parseTimeRange(event.time)
  const timeZone = TIME_ZONES[splitLocation(event.location).country ?? '']
  const endDate = end && start && end <= start ? addDays(date, 1) : date
  return {
    startDate: dateTime(date, start, timeZone),
    endDate: end ? dateTime(endDate, end, timeZone) : undefined,
  }
}

function place(event: Event): JsonLd | undefined {
  const name = event.venue?.trim()
  const { city, country } = splitLocation(event.location)
  if (!name && !city) return undefined
  return {
    '@type': 'Place',
    name: name ?? city,
    address: {
      '@type': 'PostalAddress',
      ...(event.streetAddress && { streetAddress: event.streetAddress }),
      ...(event.postalCode && { postalCode: event.postalCode }),
      ...(city && { addressLocality: city }),
      ...(country && { addressCountry: country }),
    },
  }
}

function withoutUndefined(node: JsonLd): JsonLd {
  return Object.fromEntries(
    Object.entries(node).filter(([, value]) => value !== undefined)
  )
}

/** One schema.org Event node for an entry of `eventsList`. */
export function eventJsonLd(event: Event): JsonLd {
  const dates = getEventDates(event.date)
  const occurrences = dates.map((date) => occurrence(event, date))
  const first = occurrences[0]
  const last = occurrences[occurrences.length - 1]
  const common = {
    '@type': 'Event',
    name: event.title,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    location: place(event),
  }

  return withoutUndefined({
    ...common,
    '@id': eventId(event.slug),
    url: event.link,
    startDate: first.startDate,
    // Without an end time, a multi-day event ends on its last date (no time).
    endDate: last.endDate ?? (dates.length > 1 ? dates.at(-1) : undefined),
    performer: { '@id': PERSON_ID },
    workFeatured: event.project
      ? { '@id': projectWorkId(event.project) }
      : undefined,
    // Separate showings get one subEvent each; a continuous run (`range`)
    // is just its start and end.
    subEvent:
      occurrences.length > 1 && !event.range
        ? occurrences.map((times) => withoutUndefined({ ...common, ...times }))
        : undefined,
  })
}
