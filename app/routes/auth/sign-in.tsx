import { useForm } from '@conform-to/react'
import { parseWithZod } from '@conform-to/zod'
import { Label } from '@radix-ui/react-label'
import { type TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import {
  redirect,
  data,
  Form,
  Link,
  useActionData,
  useNavigation,
} from 'react-router'
import { getToast } from 'remix-toast'
import { z } from 'zod'
import { type Route } from '.react-router/types/app/routes/auth/+types/sign-in'
import { auth, authenticator, redirectWithNewSession } from '~/.server/auth'
import { STRATEGY_NAME as FORM_STRATEGY_NAME } from '~/.server/auth-strategies/form'
import i18next from '~/.server/i18next'

import {
  Alert,
  AlertContent,
  AlertDescription,
  alertIcons,
  AlertTitle,
} from '~/components/ui/alert'
import {
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from '~/components/ui/card'
import { FieldError } from '~/components/ui/field-error'
import { Input } from '~/components/ui/input'
import { LoadingButton } from '~/components/ui/loading-button'
import { Intents } from '~/lib/constants'
import { cn } from '~/lib/utils'

const signInSchema = (t: TFunction<'pages'>) =>
  z.object({
    email: z
      .string({ message: t('sign-in.errors.email-required') })
      .email(t('sign-in.errors.email-invalid')),
    password: z.string({ message: t('sign-in.errors.password-required') }),
  })

type SignInSchema = z.infer<ReturnType<typeof signInSchema>>

export async function action({ request }: Route.ActionArgs) {
  const requestClone = request.clone()
  const t = await i18next.getFixedT(request, 'pages')

  const formData = await requestClone.formData()
  const submission = parseWithZod(formData, { schema: signInSchema(t) })

  if (submission.status !== 'success') {
    return submission.reply()
  }

  const user = await authenticator.authenticate(FORM_STRATEGY_NAME, request)

  if (user) {
    return redirectWithNewSession({
      redirectTo: '/dashboard',
      user,
      request,
    })
  }

  return submission.reply({
    formErrors: ['Please check your email and password'],
  })
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await auth(request)

  if (user) {
    return redirect('/dashboard')
  }

  const t = await i18next.getFixedT(request, 'pages')
  const { toast, headers } = await getToast(request)

  return data({ toast, pageTitle: t('sign-in.page-title') }, { headers })
}

export default function SignInPage({ loaderData }: Route.ComponentProps) {
  const { t } = useTranslation('pages')
  const navigation = useNavigation()

  const data = loaderData

  const lastResult = useActionData<typeof action>()
  const [form, fields] = useForm<SignInSchema>({
    lastResult,
    onValidate: ({ formData }) =>
      parseWithZod(formData, { schema: signInSchema(t) }),
    shouldValidate: 'onBlur',
    shouldRevalidate: 'onInput',
  })

  const actionIntent = navigation.formData?.get('intent')

  const signInErrors = lastResult?.error ? Object.values(lastResult.error) : []

  return (
    <>
      <title>{loaderData.pageTitle}</title>

      <div className="flex h-screen items-center justify-center">
        <div className={cn('flex flex-col gap-6', 'w-full max-w-sm px-4')}>
          {data.toast ? (
            <Alert icon={alertIcons[data.toast.type]}>
              <AlertContent>
                <AlertTitle>{data.toast.message}</AlertTitle>
                {data.toast.description ? (
                  <AlertDescription>{data.toast.description}</AlertDescription>
                ) : null}
              </AlertContent>
            </Alert>
          ) : null}

          {signInErrors?.length ? (
            <Alert icon={alertIcons['error']}>
              <AlertContent>
                <AlertTitle>{t('sign-in.errors.login-failed')}</AlertTitle>
                <AlertDescription>{signInErrors[0]}</AlertDescription>
              </AlertContent>
            </Alert>
          ) : null}

          <div>
            <CardHeader className="px-0">
              <CardTitle className="text-2xl">
                {t('sign-in.card-title')}
              </CardTitle>
              <CardDescription>{t('sign-in.card-description')}</CardDescription>
            </CardHeader>
            <CardContent className="px-0">
              <Form
                onSubmit={form.onSubmit}
                id={form.id}
                noValidate
                method="post"
              >
                <div className="flex flex-col gap-6">
                  <div className="grid gap-2">
                    <Label htmlFor="email">{t('sign-in.email-label')}</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder={t('sign-in.email-placeholder')}
                      name={fields.email.name}
                      key={fields.email.key}
                      defaultValue={fields.email.initialValue}
                    />
                    {fields.email.errors ? (
                      <FieldError>{fields.email.errors}</FieldError>
                    ) : null}
                  </div>
                  <div className="grid gap-2">
                    <div className="flex items-center">
                      <Label htmlFor="password">
                        {t('sign-in.password-label')}
                      </Label>
                      <Link
                        to="/reset-password"
                        className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                      >
                        {t('sign-in.forgot-password')}
                      </Link>
                    </div>
                    <Input
                      id="password"
                      type="password"
                      name={fields.password.name}
                      key={fields.password.key}
                      defaultValue={fields.password.initialValue}
                    />
                    {fields.password.errors ? (
                      <FieldError>{fields.password.errors}</FieldError>
                    ) : null}
                  </div>

                  <input
                    type="hidden"
                    name="intent"
                    value={Intents.EMAIL_SIGN_IN}
                  />

                  <LoadingButton
                    type="submit"
                    className="w-full"
                    loading={actionIntent === Intents.EMAIL_SIGN_IN}
                  >
                    {t('sign-in.login-button')}
                  </LoadingButton>
                </div>
              </Form>

              <Form method="post" action="/google" className="my-4">
                <input
                  type="hidden"
                  name="intent"
                  value={Intents.GOOGLE_SIGN_IN}
                />
                <LoadingButton
                  loading={actionIntent === Intents.GOOGLE_SIGN_IN}
                  type="submit"
                  variant="outline"
                  className="w-full"
                >
                  {t('sign-in.google-login-button')}
                </LoadingButton>
              </Form>

              <div className="mt-4 text-center text-sm">
                {t('sign-in.no-account')}{' '}
                <Link to="/sign-up" className="underline underline-offset-4">
                  {t('sign-in.sign-up')}
                </Link>
              </div>
            </CardContent>
          </div>
        </div>
      </div>
    </>
  )
}
