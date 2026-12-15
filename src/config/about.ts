/**
 * Static content for the About page: published research and the
 * experience / training / residencies timelines. Kept here (rather than
 * inline in the views) to match the `events` / `projects` config pattern.
 */
import type { Locale } from '../i18n/locales'

export interface Publication {
  slug: string
  title: string
  /**
   * Publication date as a year (e.g. "2016") or year-month
   * (e.g. "2016-10"). Rendered via `formatPublicationDate`.
   */
  date: string
  link?: string
}

export interface TimelineEntry {
  slug: string
  /** Role / title, e.g. "Researcher, Natural Computing Department". */
  role: string
  /** Institution or company, e.g. "Polytechnic University of Madrid". */
  organization: string
  /** First year of the entry. Omit when unknown. */
  start?: number
  /** Last year of the entry. Omit when unknown or ongoing. */
  end?: number
  /** Still running: shown as "2024–present". */
  ongoing?: boolean
  /** Optional URL, e.g. a course page or event listing. */
  link?: string
  /**
   * Individually-linkable sub-items rendered inline after `role` (e.g.
   * several workshops grouped under one entry). Mutually exclusive with `link`.
   */
  subLinks?: { label: string; url?: string }[]
  /**
   * Spanish overrides for the fields that read better translated. Anything
   * left out (course titles, job titles, proper names) stays as written.
   * `subLinks` overrides labels by position.
   */
  es?: { role?: string; organization?: string; subLinks?: string[] }
}

/** The entry with its text in `locale`, falling back to the English fields. */
export function localizeEntry(
  entry: TimelineEntry,
  locale: Locale
): TimelineEntry {
  const overrides = locale === 'es' ? entry.es : undefined
  if (!overrides) return entry
  return {
    ...entry,
    role: overrides.role ?? entry.role,
    organization: overrides.organization ?? entry.organization,
    subLinks: entry.subLinks?.map((sub, index) => ({
      ...sub,
      label: overrides.subLinks?.[index] ?? sub.label,
    })),
  }
}

/** Formats "2016" / "2016-10" for display, e.g. "Oct 2016". */
export function formatPublicationDate(
  date: string,
  locale: string = 'en-US'
): string {
  const [year, month] = date.split('-')
  if (!month) return year
  return new Date(Number(year), Number(month) - 1).toLocaleDateString(locale, {
    month: 'short',
    year: 'numeric',
  })
}

/**
 * Formats an entry's years as a period label, e.g. "2015–2017", or
 * "2024–present" for an ongoing entry (`presentLabel` is the localized word).
 */
export function formatPeriod(
  { start, end, ongoing }: Pick<TimelineEntry, 'start' | 'end' | 'ongoing'>,
  presentLabel = 'present'
): string {
  if (ongoing && start) return `${start}–${presentLabel}`
  if (start && end) return start === end ? `${end}` : `${start}–${end}`
  return `${start ?? end ?? '—'}`
}

export const publicationsList: Publication[] = [
  {
    slug: 'eye-evolution-simulation',
    title:
      'Eye Evolution Simulation with a Genetic Algorithm Based on the Hypothesis of Nilsson and Pelger',
    date: '2017-12',
    link: 'http://www.foibg.com/ijita/vol24/ijita24-03-p02.pdf',
  },
  {
    slug: 'towards-dawkins-genetic-algorithm',
    title:
      "Towards a Dawkins' Genetic Algorithm: Transforming an Interactive Evolutionary Algorithm into a Genetic Algorithm",
    date: '2016-10',
    link: 'http://www.foibg.com/ijitk/ijitk-vol10/ijitk10-03-p03.pdf',
  },
  {
    slug: 'evolutionary-synthesis-qca-circuits',
    title:
      'Evolutionary Synthesis of QCA Circuits: A Critique of Evolutionary Search Methods Based on the Hamming Oracle',
    date: '2016-10',
    link: 'http://www.foibg.com/ijitk/ijitk-vol10/ijitk10-03-p01.pdf',
  },
]

/** Reverse-chronological; entries without dates are listed last. */
export const experienceList: TimelineEntry[] = [
  {
    slug: 'freelance-creative-technologist',
    role: 'Freelance Creative Technologist',
    organization: 'Independent practice',
    es: {
      role: 'Creative Technologist freelance',
      organization: 'Práctica independiente',
    },
    start: 2024,
    ongoing: true,
  },
  {
    slug: 'plan-a-engineering',
    role: 'Senior Frontend Developer · Frontend Technical Lead · Engineering Manager',
    organization: 'Plan A',
    start: 2021,
    end: 2024,
  },
  {
    slug: 'charly-education',
    role: 'Frontend Developer · Frontend Lead Engineer',
    organization: 'Charly Education',
    start: 2019,
    end: 2021,
  },
  {
    slug: 'blindside-fullstack',
    role: 'Fullstack Developer',
    organization: 'Blindside',
    start: 2018,
    end: 2019,
  },
  {
    slug: 'nit-organizing-committee',
    role: 'Member of the NIT Organizing Committee',
    organization:
      'Natural Information Technologies VII & VIII International Conference',
    es: {
      role: 'Miembro del comité organizador de NIT',
      organization:
        'Conferencia Internacional Natural Information Technologies VII y VIII',
    },
    start: 2016,
    end: 2017,
  },
  {
    slug: 'dance-technology-laboratory',
    role: 'Member of the Dance and Technology Laboratory',
    organization: 'Universidad Carlos III de Madrid',
    es: { role: 'Miembro del Laboratorio de Danza y Tecnología' },
    start: 2016,
    end: 2017,
  },
  {
    slug: 'natural-computing-researcher',
    role: 'Member of the Group of Natural Computing, AI Department',
    organization: 'Polytechnic University of Madrid',
    es: {
      role: 'Miembro del Grupo de Computación Natural, Departamento de Inteligencia Artificial',
      organization: 'Universidad Politécnica de Madrid',
    },
    start: 2015,
    end: 2017,
  },
  {
    slug: 'upm-junior-web-android-developer',
    role: 'Web & Android Developer Intern',
    organization: 'Polytechnic University of Madrid',
    es: {
      role: 'Desarrollador web y Android en prácticas',
      organization: 'Universidad Politécnica de Madrid',
    },
    start: 2015,
    end: 2017,
  },
]

/** Reverse-chronological; entries without dates are listed last. */
export const trainingList: TimelineEntry[] = [
  {
    slug: 'evc-ontology-of-language',
    role: 'Ontology of Language',
    organization: 'Escuela para la Vida Consciente (EVC)',
    es: { role: 'Ontología del lenguaje' },
    start: 2025,
    ongoing: true,
    link: 'https://ondinapilca.com/escuela-para-la-vida/',
  },
  {
    slug: 'visual-noise-school-of-machines',
    role: 'Visualizing Noise: Creating Beyond Sight',
    organization: 'School of Machines, Making & Make-Believe',
    start: 2026,
    end: 2026,
    link: '/journal/grief-nostalgia-light-fragments/',
  },
  {
    slug: 'figd-3d-specialist',
    role: '3D Specialist: 3D-Design, Modeling & Rendering',
    organization: 'FIGD Fachinstitut für Informatik und Grafikdesign',
    start: 2025,
    end: 2025,
    link: 'https://www.figd-akademie.de/visual-artist-3d-specialist/',
  },
  {
    slug: 'advanced-prototyping-awwwards',
    role: 'Advanced Prototyping: From Early Ideas to Rich Interactions',
    organization: 'Awwwards Academy',
    start: 2025,
    end: 2025,
    link: 'https://www.awwwards.com/academy/course/advanced-prototyping-from-early-ideas-to-rich-interactions',
  },
  {
    slug: 'scripting-sound-live-coding',
    role: 'Scripting Sound: Artistic Practices in Live Coding',
    organization: 'MotionLab.Berlin',
    start: 2025,
    end: 2025,
    link: 'https://berlinnewmediaweek.com/en/program-schedule/alexandra-cardenas-scripting-sound-artistic-practices-in-live-coding',
  },
  {
    slug: 'threejs-journey',
    role: 'Three.js Development',
    organization: 'Three.js Journey',
    start: 2024,
    end: 2025,
    link: 'https://threejs-journey.com/lessons/introduction#',
  },
  {
    slug: 'creative-coding-2-domestika',
    role: 'Creative Coding 2.0 in JS: Animation, Sound & Color',
    organization: 'Domestika',
    start: 2024,
    end: 2024,
    link: 'https://www.domestika.org/en/courses/3862-creative-coding-2-0-in-js-animation-sound-color',
  },
  {
    slug: 'motionlab-fabrication-workshops',
    role: 'Fabrication Workshops',
    organization: 'MotionLab.Berlin',
    es: {
      role: 'Talleres de fabricación',
      subLinks: [
        'Corte y grabado láser',
        'Mecanizado CNC de 3 ejes',
        'Impresión 3D (FDM y SLA)',
        'Laboratorio de electrónica',
        'Taller de madera',
      ],
    },
    start: 2024,
    end: 2024,
    subLinks: [
      {
        label: 'Laser Cutting & Engraving',
        url: 'https://www.eventbrite.com/e/workshop-introduction-to-laser-cutting-and-engraving-tickets-344635563247',
      },
      {
        label: '3-Axis CNC Machining',
        url: 'https://www.eventbrite.com/e/workshop-introduction-to-3-axis-cnc-machining-tickets-671318410437?aff=eemailordconf&ref=eemailordconf&utm_campaign=order_confirm&utm_medium=email&utm_source=eventbrite&utm_term=viewevent',
      },
      {
        label: '3D Printing (FDM & SLA)',
        url: 'https://www.eventbrite.com/e/workshop-introduction-to-3d-printing-with-fdm-sla-technology-tickets-637955049727',
      },
      {
        label: 'Electronics Lab',
        url: 'https://www.eventbrite.com/e/intro-to-the-wurth-elektronik-lab-tickets-949795994387',
      },
      {
        label: 'Wood Lab',
        url: 'https://www.eventbrite.com/e/workshop-introduction-to-wood-lab-tickets-637952241327?utm_source=eventbrite&utm_medium=email&utm_campaign=reminder_attendees_48hour_email&utm_term=eventname&ref=eemaileventremind',
      },
    ],
  },
  {
    slug: 'isbbc17-valencia',
    role: 'Third International School on Biomolecular and Biocellular Computing (ISBBC17)',
    organization: 'Universitat Politècnica de València',
    start: 2017,
    end: 2017,
    // Web Archive copy of the school's talks-and-slides page.
    link: 'https://web.archive.org/web/20260310163052/https://redbiocom.webs.upv.es/index.php/isbbc17-talks-and-slides/',
  },
  {
    slug: 'iscte-erasmus',
    role: 'Erasmus Exchange, Computer Science and Engineering',
    organization: 'Iscte – Instituto Universitário de Lisboa',
    es: { role: 'Intercambio Erasmus, Ingeniería Informática' },
    start: 2014,
    end: 2014,
    link: 'https://iscte-iul.pt/study/degree/9119',
  },
  {
    slug: 'uc3m-computer-science',
    role: "Bachelor's Degree in Computer Science and Engineering",
    organization: 'Universidad Carlos III de Madrid',
    es: { role: 'Grado en Ingeniería Informática' },
    start: 2011,
    end: 2017,
    link: 'https://www.uc3m.es/bachelor-degree/computer-science',
  },
]

/** Reverse-chronological; entries without dates are listed last. */
export const residenciesList: TimelineEntry[] = [
  {
    slug: 'experimental-commons-residency',
    role: 'Experimental Commons: Working Residency',
    es: { role: 'Experimental Commons: residencia de trabajo' },
    organization: 'CCCBerlin × A MAZE',
    start: 2026,
    end: 2026,
    link: '/project/sing-or-sink/',
  },
  {
    slug: 'art-space-in-exile-hotel-continental',
    role: 'Myths of Tomorrow: Artist Residency',
    es: { role: 'Myths of Tomorrow: residencia artística' },
    organization: 'Art Space in Exile · Hotel Continental',
    start: 2026,
    end: 2026,
    link: '/project/the-post-human-shop/',
  },
]
