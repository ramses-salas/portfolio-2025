import { useTranslation } from 'react-i18next'
import { IndexList, type IndexListItem } from '../../components/IndexList'
import { experienceList, formatPeriod, localizeEntry } from '../../config/about'
import { useLocale } from '../../i18n/useLocale'

export function Experience() {
  const { t } = useTranslation()
  const locale = useLocale()
  const items: IndexListItem[] = experienceList.map((original) => {
    const entry = localizeEntry(original, locale)
    return {
      slug: entry.slug,
      meta: formatPeriod(entry, t('about.present')),
      label: entry.role,
      tag: entry.organization,
    }
  })

  return (
    <IndexList
      id="experience"
      label={t('about.sections.experience.label')}
      title={t('about.sections.experience.title')}
      command={'> ls -la ./cv --filter=experience --sort=date'}
      count={t('about.total', { n: items.length })}
      items={items}
      defaultOpen
    />
  )
}
