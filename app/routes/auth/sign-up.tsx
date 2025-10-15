import { useForm } from '@conform-to/react'
import { parseWithZod } from '@conform-to/zod'
import { Label } from '@radix-ui/react-label'
import { type TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import {
  redirect,
  Form,
  Link,
  useActionData,
  useNavigation,
} from 'react-router'
import { z } from 'zod'
import { type Route } from '.react-router/types/app/routes/auth/+types/sign-up'
import {
  authenticator,
  isNotAuthenticated,
  parseSignUpCookie,
  redirectWithNewSession,
} from '~/.server/auth'
import { STRATEGY_NAME as FORM_STRATEGY_NAME } from '~/.server/auth-strategies/form'
import {
  getOrganizationInviteByEmail,
  verifyInviteToken,
} from '~/.server/db/organization-invite'
import { signUpWithOrgInvite } from '~/.server/db/procedures/sign-up-with-org-invite'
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

const signUpSchema = (t: TFunction<'pages'>) =>
  z
    .object({
      firstName: z
        .string({
          message: t(
            'sign-up.errors.first-name-required',
            'First name is required',
          ),
        })
        .min(
          1,
          t('sign-up.errors.first-name-required', 'First name is required'),
        ),
      lastName: z
        .string({
          message: t(
            'sign-up.errors.last-name-required',
            'Last name is required',
          ),
        })
        .min(
          1,
          t('sign-up.errors.last-name-required', 'Last name is required'),
        ),
      email: z
        .string({ message: t('sign-up.errors.email-required') })
        .email(t('sign-up.errors.email-invalid')),
      password: z
        .string({ message: t('sign-up.errors.password-required') })
        .min(8, t('sign-up.errors.password-min-length')),
      confirmPassword: z.string({
        message: t('sign-up.errors.confirm-password-required'),
      }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t('sign-up.errors.passwords-dont-match'),
      path: ['confirmPassword'],
    })

type SignUpSchema = z.infer<ReturnType<typeof signUpSchema>>

export async function loader(args: Route.LoaderArgs) {
  await isNotAuthenticated(args.request)

  const signUpCookie = await parseSignUpCookie(args.request)

  if (!signUpCookie) {
    throw redirect('/sign-in')
  }

  const t = await i18next.getFixedT(args.request, 'pages')

  return {
    email: signUpCookie.email,
    pageTitle: t('sign-up.page-title'),
  }
}

export async function action({ request }: Route.ActionArgs) {
  const requestClone = request.clone()
  const t = await i18next.getFixedT(request, 'pages')

  const signUpCookie = await parseSignUpCookie(request)

  if (!signUpCookie) {
    throw redirect('/sign-in')
  }

  const formData = await requestClone.formData()
  const submission = parseWithZod(formData, { schema: signUpSchema(t) })

  if (submission.status !== 'success') {
    return submission.reply()
  }

  const invite = await getOrganizationInviteByEmail(
    signUpCookie.email,
    signUpCookie.organizationId,
  )

  if (!invite) {
    throw new Error()
  }

  const invitePayload = await verifyInviteToken(invite.token)

  await signUpWithOrgInvite({
    ...submission.value,
    organizationId: invitePayload.organizationId,
    organizationRole: invitePayload.role,
    inviteToken: invite.token,
  })

  const user = await authenticator.authenticate(FORM_STRATEGY_NAME, request)

  if (user) {
    return redirectWithNewSession({
      redirectTo: '/invite-accepted',
      user,
      request,
      fromSignUpWithInvite: true,
    })
  }
}

export default function SignUpPage({ loaderData }: Route.ComponentProps) {
  const { t } = useTranslation('pages')
  const navigation = useNavigation()
  const { email } = loaderData

  const lastResult = useActionData<typeof action>()
  const [form, fields] = useForm<SignUpSchema>({
    lastResult,
    onValidate: ({ formData }) =>
      parseWithZod(formData, { schema: signUpSchema(t) }),
    shouldValidate: 'onBlur',
    shouldRevalidate: 'onInput',
    defaultValue: {
      email,
    },
  })

  const actionIntent = navigation.formData?.get('intent')

  const signUpErrors: string[] = []

  return (
    <>
      <title>{loaderData.pageTitle}</title>

      <div className="flex h-screen items-center justify-center">
        <div className={cn('flex flex-col gap-6', 'w-full max-w-sm px-4')}>
          {signUpErrors?.length ? (
            <Alert icon={alertIcons['error']}>
              <AlertContent>
                <AlertTitle>{t('sign-up.errors.signup-failed')}</AlertTitle>
                <AlertDescription>{signUpErrors[0]}</AlertDescription>
              </AlertContent>
            </Alert>
          ) : null}

          <div>
            <CardHeader className="px-0">
              <CardTitle className="text-2xl">
                {t('sign-up.card-title', 'Create your account')}
              </CardTitle>
              <CardDescription>
                {t(
                  'sign-up.card-description',
                  'Enter your details to create your account',
                )}
              </CardDescription>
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
                    <Label htmlFor="email">
                      {t('sign-up.email-label', 'Email')}
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder={t(
                        'sign-up.email-placeholder',
                        'john.doe@example.com',
                      )}
                      name={fields.email.name}
                      key={fields.email.key}
                      defaultValue={email || fields.email.initialValue}
                      readOnly={!!email}
                    />
                    {fields.email.errors ? (
                      <FieldError>{fields.email.errors}</FieldError>
                    ) : null}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="firstName">
                      {t('sign-up.first-name-label', 'First Name')}
                    </Label>
                    <Input
                      id="firstName"
                      type="text"
                      placeholder={t('sign-up.first-name-placeholder', 'John')}
                      name={fields.firstName.name}
                      key={fields.firstName.key}
                      defaultValue={fields.firstName.initialValue}
                    />
                    {fields.firstName.errors ? (
                      <FieldError>{fields.firstName.errors}</FieldError>
                    ) : null}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="lastName">
                      {t('sign-up.last-name-label', 'Last Name')}
                    </Label>
                    <Input
                      id="lastName"
                      type="text"
                      placeholder={t('sign-up.last-name-placeholder', 'Doe')}
                      name={fields.lastName.name}
                      key={fields.lastName.key}
                      defaultValue={fields.lastName.initialValue}
                    />
                    {fields.lastName.errors ? (
                      <FieldError>{fields.lastName.errors}</FieldError>
                    ) : null}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="password">
                      {t('sign-up.password-label', 'Password')}
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      placeholder={t(
                        'sign-up.password-placeholder',
                        '••••••••',
                      )}
                      name={fields.password.name}
                      key={fields.password.key}
                      defaultValue={fields.password.initialValue}
                    />
                    {fields.password.errors ? (
                      <FieldError>{fields.password.errors}</FieldError>
                    ) : null}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="confirmPassword">
                      {t('sign-up.confirm-password-label', 'Confirm Password')}
                    </Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder={t(
                        'sign-up.confirm-password-placeholder',
                        '••••••••',
                      )}
                      name={fields.confirmPassword.name}
                      key={fields.confirmPassword.key}
                      defaultValue={fields.confirmPassword.initialValue}
                    />
                    {fields.confirmPassword.errors ? (
                      <FieldError>{fields.confirmPassword.errors}</FieldError>
                    ) : null}
                  </div>

                  <input
                    type="hidden"
                    name="intent"
                    value={Intents.EMAIL_SIGN_UP}
                  />

                  <LoadingButton
                    type="submit"
                    className="w-full"
                    loading={actionIntent === Intents.EMAIL_SIGN_UP}
                  >
                    {t('sign-up.signup-button', 'Create Account')}
                  </LoadingButton>
                </div>
              </Form>

              <div className="mt-4 text-center text-sm">
                {t('sign-up.already-have-account', 'Already have an account?')}{' '}
                <Link to="/sign-in" className="underline underline-offset-4">
                  {t('sign-up.sign-in', 'Sign in')}
                </Link>
              </div>
            </CardContent>
          </div>
        </div>
      </div>
    </>
  )
}
