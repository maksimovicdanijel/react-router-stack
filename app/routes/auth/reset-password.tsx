import jwt from 'jsonwebtoken'
import { useTranslation } from 'react-i18next'
import { data, Form, useActionData, useNavigation } from 'react-router'
import { type Route } from '.react-router/types/app/routes/auth/+types/reset-password'
import {
  findUserByEmail,
  updateUserResetPasswordToken,
} from '~/.server/db/user'
import { sendResetPasswordEmail } from '~/.server/email'
import { env } from '~/.server/env'
import i18next from '~/.server/i18next'
import { getDestroySessionHeaders } from '~/.server/sessions'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '~/components/ui/card'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { LoadingButton } from '~/components/ui/loading-button'
import { cn, getBaseUrl } from '~/lib/utils'


export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData()
  const t = await i18next.getFixedT(request, 'pages')
  const tEmail = await i18next.getFixedT(request, 'email')

  const email = formData.get('email')

  if (!email || typeof email !== 'string') {
    return {
      errors: { email: t('reset-password.errors.email-required') },
    }
  }

  const user = await findUserByEmail(email)

  if (!user) {
    // don't let the user know that the email is invalid
    return { success: true }
  }

  const resetPasswordToken = jwt.sign(
    { email },
    env.RESET_PASSWORD_TOKEN_SECRET,
    { expiresIn: env.RESET_PASSWORD_TOKEN_DURATION },
  )

  await updateUserResetPasswordToken(email, resetPasswordToken)

  await sendResetPasswordEmail({
    emailTo: email,
    linkUrl: `${getBaseUrl(request.url)}/new-password?token=${resetPasswordToken}`,
    labels: {
      title: tEmail('reset-password.title'),
      description: tEmail('reset-password.description'),
      button: tEmail('reset-password.button'),
    },
  })

  return { success: true }
}

export async function loader({ request }: Route.LoaderArgs) {
  const logoutHeaders = await getDestroySessionHeaders(request)
  const t = await i18next.getFixedT(request, 'pages')

  return data(
    { pageTitle: t('reset-password.page-title') },
    {
      headers: {
        ...logoutHeaders,
      },
    },
  )
}

export default function ResetPassword({ loaderData }: Route.ComponentProps) {
  const { t } = useTranslation('pages')
  const navigation = useNavigation()

  const data = useActionData<typeof action>()

  return (
    <>
      <title>{loaderData.pageTitle}</title>

      <div className="flex h-screen items-center justify-center">
        <div className={cn('flex flex-col gap-6')}>
          <Card>
            {data?.success ? (
              <>
                <CardHeader>
                  <CardTitle className="text-2xl">
                    {t('reset-password.success.title')}
                  </CardTitle>
                  <CardDescription>
                    {t('reset-password.success.description')}
                  </CardDescription>
                </CardHeader>
              </>
            ) : (
              <>
                <CardHeader>
                  <CardTitle className="text-2xl">
                    {t('reset-password.card-title')}
                  </CardTitle>
                  <CardDescription>
                    {t('reset-password.card-description')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Form method="post">
                    <div className="flex flex-col gap-6">
                      <div className="grid gap-2">
                        <Label htmlFor="email">
                          {t('reset-password.email-label')}
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder={t('reset-password.email-placeholder')}
                          name="email"
                        />
                      </div>

                      <LoadingButton
                        type="submit"
                        className="w-full"
                        loading={navigation.state === 'submitting'}
                      >
                        {t('reset-password.submit-button')}
                      </LoadingButton>
                    </div>
                  </Form>
                </CardContent>
              </>
            )}
          </Card>
        </div>
      </div>
    </>
  )
}
