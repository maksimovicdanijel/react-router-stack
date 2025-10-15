import { parseWithZod } from '@conform-to/zod'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, data, redirectDocument, useActionData } from 'react-router'
import { getToast } from 'remix-toast'
import { type Route } from '.react-router/types/app/routes/dashboard/settings/+types/general'
import { hashPassword, isAuthenticated } from '~/.server/auth'
import { settingsCookie } from '~/.server/cookies'
import { updateUser } from '~/.server/db/user'
import i18next from '~/.server/i18next'
import { DeleteAccount } from '~/components/DeleteAccount/DeleteAccount'
import { PersonalSettings } from '~/components/PersonalSettings/PersonalSettings'
import { useToast } from '~/components/ui/use-toast'
import { Intents } from '~/lib/constants'
import { personalSettingsSchema } from '~/schemas/personal-settings'

export async function loader(args: Route.LoaderArgs) {
  const authData = await isAuthenticated(args.request)

  const t = await i18next.getFixedT(args.request, 'pages')
  const { toast, headers } = await getToast(args.request)

  return data(
    { user: authData.user, toast, pageTitle: t('settings.title') },
    { headers },
  )
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData()
  const authData = await isAuthenticated(request)
  const intent = formData.get('intent')
  const t = await i18next.getFixedT(request, 'pages')

  switch (intent) {
    case Intents.PROFILE_UPDATE:
      const submission = parseWithZod(formData, {
        schema: personalSettingsSchema(t),
      })

      if (submission.status !== 'success') {
        return submission.reply()
      }

      let newPassword

      if (submission.value.newPassword) {
        newPassword = await hashPassword(submission.value.newPassword)
      }

      await updateUser(authData.user.id, {
        firstName: submission.value.firstName,
        lastName: submission.value.lastName,
        ...(newPassword ? { password: newPassword } : null),
        ...(submission.value.locale
          ? { locale: submission.value.locale }
          : null),
        ...(submission.value.theme ? { theme: submission.value.theme } : null),
      })

      const needsRedirect = submission.value.locale !== authData.user.locale

      if (needsRedirect) {
        const cookie = request.headers.get('Cookie')
        const userSettingsCookie = (await settingsCookie.parse(cookie)) || {}

        const headers: HeadersInit = {}

        if (submission.value.locale !== authData.user.locale) {
          headers['Set-Cookie'] = await settingsCookie.serialize({
            ...userSettingsCookie,
            locale: submission.value.locale,
          })
        }

        return redirectDocument('.', { headers })
      }

      return data({
        message: t('settings.success-toast-title'),
        description: t('settings.success-toast-description'),
      })
  }
}

export default function Settings({ loaderData }: Route.ComponentProps) {
  const { user, toast: toastMessage } = loaderData
  const { toast } = useToast()

  const { t } = useTranslation('pages')

  const actionData = useActionData<typeof action>()

  useEffect(() => {
    if (actionData && 'description' in actionData && actionData?.description) {
      toast({
        description: actionData.description,
        title: actionData.message,
      })
    }
  }, [actionData, toast])

  useEffect(() => {
    if (toastMessage?.message) {
      toast({
        description: toastMessage.description,
        title: toastMessage.message,
      })
    }
  }, [toastMessage, toast])

  return (
    <>
      <title>{loaderData.pageTitle}</title>

      <div className="mx-auto lg:w-[600px]">
        <h1 className="mb-10 text-2xl font-bold">{t('settings.title')}</h1>
        <div className="flex flex-col gap-8">
          <PersonalSettings user={user} />
          <DeleteAccount />
        </div>

        <Outlet />
      </div>
    </>
  )
}
