import { useTranslation } from 'react-i18next'
import { IndexList, type IndexListItem } from '../../components/IndexList'
import { trainingList, formatPeriod, localizeEntry } from '../../config/about'
import { useLocale } from '../../i18n/useLocale'

export function Training() {
  const { t } = useTranslation()
  const locale = useLocale()
  const items: IndexListItem[] = trainingList.map((original) => {
    const entry = localizeEntry(original, locale)
    return {
      slug: entry.slug,
      meta: formatPeriod(entry, t('about.present')),
      label: entry.role,
      tag: entry.organization,
      link: entry.link,
      subLinks: entry.subLinks,
    }
  })

  return (
    <IndexList
      id="training"
      label={t('about.sections.training.label')}
      title={t('about.sections.training.title')}
      command={'> ls -la ./cv --filter=training --sort=date'}
      count={t('about.total', { n: items.length })}
      items={items}
    />
  )
}
