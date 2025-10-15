import { useForm } from '@conform-to/react'
import { parseWithZod } from '@conform-to/zod'
import { type TFunction } from 'i18next'
import { TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  Form,
  redirect,
  useActionData,
  useLoaderData,
  useNavigation,
} from 'react-router'

import { redirectWithSuccess } from 'remix-toast'
import { z } from 'zod'
import { hashPassword } from '~/.server/auth'

import { findUserByResetToken, updateUserPassword } from '~/.server/db/user'
import i18next from '~/.server/i18next'

import { verifyResetPasswordToken } from '~/.server/tokens'
import {
  Alert,
  AlertContent,
  AlertDescription,
  AlertTitle,
} from '~/components/ui/alert'
import {
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '~/components/ui/card'
import { FieldError } from '~/components/ui/field-error'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import { LoadingButton } from '~/components/ui/loading-button'
import { cn } from '~/lib/utils'

import { Route } from '.react-router/types/app/routes/auth/+types/new-password'

const newPasswordSchema = (t: TFunction<'pages'>) =>
  z.object({
    newPassword: z
      .string({ message: t('new-password.errors.password-required') })
      .min(8, t('new-password.errors.password-too-short')),
    token: z.string(),
  })

export async function action({ request }: Route.ActionArgs) {
  const t = await i18next.getFixedT(request, 'pages')
  const formData = await request.formData()

  const submission = parseWithZod(formData, { schema: newPasswordSchema(t) })

  if (submission.status !== 'success') {
    return submission.reply()
  }

  const user = await findUserByResetToken(submission.value.token)

  if (!user) {
    return submission.reply({
      formErrors: [t('new-password.errors.invalid-reset-link')],
    })
  }

  const hashedPassword = await hashPassword(submission.value.newPassword)

  await updateUserPassword({ userId: user.id, password: hashedPassword })

  return redirectWithSuccess('/sign-in', {
    message: t('new-password.success.message'),
    description: t('new-password.success.description'),
  })
}

export async function loader({ request }: Route.LoaderArgs) {
  const t = await i18next.getFixedT(request, 'pages')
  const url = new URL(request.url)
  const token = url.searchParams.get('token')

  if (!token) {
    throw redirect('/sign-in')
  }

  const user = await findUserByResetToken(token)

  if (!user) {
    throw redirect('/sign-in')
  }

  if (!verifyResetPasswordToken(token)) {
    return null
  }

  return {
    token,
    pageTitle: t('new-password.page-title'),
  }
}

export default function NewPassword({ loaderData }: Route.ComponentProps) {
  const { t } = useTranslation('pages')
  const navigation = useNavigation()
  const data = loaderData
  const lastResult = useActionData<typeof action>()

  const [form, fields] = useForm<z.infer<ReturnType<typeof newPasswordSchema>>>(
    {
      lastResult,
      onValidate: ({ formData }) =>
        parseWithZod(formData, { schema: newPasswordSchema(t) }),
      shouldValidate: 'onBlur',
      shouldRevalidate: 'onInput',
    },
  )

  const newPasswordErrors = lastResult?.error
    ? Object.values(lastResult.error)
    : []

  return (
    <>
      <title>{loaderData?.pageTitle}</title>

      <div className="flex h-screen items-center justify-center">
        <div className={cn('flex flex-col gap-6')}>
          {!data?.token ? (
            <Alert
              icon={
                <TriangleAlert
                  className="text-amber-500"
                  size={16}
                  strokeWidth={2}
                />
              }
            >
              {t('new-password.expired-link')}
            </Alert>
          ) : null}

          {data?.token ? (
            <div className="min-w-96">
              {newPasswordErrors?.length ? (
                <Alert
                  icon={
                    <TriangleAlert
                      className="text-amber-500"
                      size={16}
                      strokeWidth={2}
                    />
                  }
                >
                  <AlertContent>
                    <AlertTitle>
                      {t('new-password.errors.reset-failed')}
                    </AlertTitle>
                    <AlertDescription>{newPasswordErrors[0]}</AlertDescription>
                  </AlertContent>
                </Alert>
              ) : null}

              <CardHeader className="px-0">
                <CardTitle className="space-y-0 p-0 text-2xl">
                  {t('new-password.card-title')}
                </CardTitle>
                <CardDescription className="p-0">
                  {t('new-password.card-description')}
                </CardDescription>
              </CardHeader>
              <CardContent className="px-0">
                <Form
                  method="post"
                  onSubmit={form.onSubmit}
                  id={form.id}
                  noValidate
                >
                  <div className="flex flex-col gap-6">
                    <div className="grid gap-2">
                      <Label htmlFor="new-password">
                        {t('new-password.new-password-label')}
                      </Label>
                      <Input
                        id="new-password"
                        type="password"
                        placeholder={t('new-password.new-password-placeholder')}
                        name={fields.newPassword.name}
                        key={fields.newPassword.key}
                        defaultValue={fields.newPassword.initialValue}
                      />
                      {fields.newPassword.errors ? (
                        <FieldError>{fields.newPassword.errors}</FieldError>
                      ) : null}

                      {data?.token ? (
                        <input type="hidden" name="token" value={data.token} />
                      ) : null}
                    </div>

                    <LoadingButton
                      type="submit"
                      className="w-full"
                      loading={navigation.state === 'submitting'}
                    >
                      {t('new-password.submit-button')}
                    </LoadingButton>
                  </div>
                </Form>
              </CardContent>
            </div>
          ) : null}
        </div>
      </div>
    </>
  )
}
