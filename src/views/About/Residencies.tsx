import { useTranslation } from 'react-i18next'
import { IndexList, type IndexListItem } from '../../components/IndexList'
import {
  residenciesList,
  formatPeriod,
  localizeEntry,
} from '../../config/about'
import { useLocale } from '../../i18n/useLocale'

export function Residencies() {
  const { t } = useTranslation()
  const locale = useLocale()
  const items: IndexListItem[] = residenciesList.map((original) => {
    const entry = localizeEntry(original, locale)
    return {
      slug: entry.slug,
      meta: formatPeriod(entry, t('about.present')),
      label: entry.role,
      tag: entry.organization,
      link: entry.link,
    }
  })

  return (
    <IndexList
      id="residencies"
      label={t('about.sections.residencies.label')}
      title={t('about.sections.residencies.title')}
      command={'> ls -la ./cv --filter=residencies --sort=date'}
      count={t('about.total', { n: items.length })}
      items={items}
    />
  )
}
