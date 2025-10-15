import { useTranslation } from 'react-i18next'
import { data, redirect } from 'react-router'
import { getToast } from 'remix-toast'

import { type Route } from '.react-router/types/app/routes/auth/+types/account-deleted'

export async function loader({ request }: Route.LoaderArgs) {
  const { toast, headers } = await getToast(request)

  if (!toast) {
    throw redirect('/sign-in')
  }

  return data({ toast }, { headers })
}

export default function AccountDeleted() {
  const { t } = useTranslation('pages')

  return (
    <div className="flex h-screen flex-col items-center justify-center">
      <h1 className="mb-6 text-2xl font-bold">{t('account-deleted.title')}</h1>

      <p>{t('account-deleted.message')}</p>
    </div>
  )
}
