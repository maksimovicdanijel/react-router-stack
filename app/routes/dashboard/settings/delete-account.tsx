import { Route } from '.react-router/types/app/routes/dashboard/settings/+types/delete-account'
import { type ActionFunctionArgs } from 'react-router'
import { redirectWithSuccess } from 'remix-toast'
import { isAuthenticated } from '~/.server/auth'
import { deleteUser } from '~/.server/db/user'
import i18next from '~/.server/i18next'
import { getDestroySessionHeaders } from '~/.server/sessions'
import { Intents } from '~/lib/constants'

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData()
  const authData = await isAuthenticated(request)
  const intent = formData.get('intent')
  const t = await i18next.getFixedT(request, 'pages')

  if (intent === Intents.DELETE_ACCOUNT) {
    await deleteUser(authData.user.id)

    const logoutHeaders = await getDestroySessionHeaders(request)

    return redirectWithSuccess(
      '/account-deleted',
      {
        message: t('settings.success-delete-toast-title'),
        description: t('settings.success-delete-toast-description'),
      },
      { headers: { ...logoutHeaders } },
    )
  }
}
