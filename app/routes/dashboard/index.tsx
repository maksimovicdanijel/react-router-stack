import { useTranslation } from 'react-i18next'

export default function Index() {
  const { t } = useTranslation('pages')

  return <h1 className="text-primary">{t('dashboard.title')}</h1>
}
