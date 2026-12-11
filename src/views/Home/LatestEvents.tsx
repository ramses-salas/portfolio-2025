import { useTranslation } from 'react-i18next'
import { EventsSection } from '../../components/EventsSection'
import { getLatestEvents } from '../../config/events'

export function LatestEvents() {
  const { t } = useTranslation()

  return (
    // Same width as the other home sections.
    <div className="mx-auto w-full max-w-[930px]">
      <EventsSection
        id="latest-events"
        events={getLatestEvents()}
        heading={{ front: t('events.front'), back: t('events.latest') }}
        headingAlign="left"
      />
    </div>
  )
}
