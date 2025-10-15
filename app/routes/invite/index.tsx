import { useTranslation } from 'react-i18next'
import {
  useLoaderData,
  Link,
  redirect,
  data,
  Form,
  useNavigation,
} from 'react-router'
import { auth } from '~/.server/auth'
import { signUpCookie } from '~/.server/cookies'
import {
  verifyInviteToken,
  declineInvitation,
  acceptInvitationForExistingUser,
} from '~/.server/db/organization-invite'
import { Button } from '~/components/ui/button'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '~/components/ui/card'
import { LoadingButton } from '~/components/ui/loading-button'
import { Intents } from '~/lib/constants'
import { Route } from '.react-router/types/app/routes/invite/+types/index'

export async function loader({ request }: Route.LoaderArgs) {
  const token = new URL(request.url).searchParams.get('token')
  if (!token) return redirect('/')

  try {
    const payload = await verifyInviteToken(token)

    const authData = await auth(request)

    if (
      authData?.user &&
      authData.user.email.toLowerCase() !== payload.email.toLowerCase()
    ) {
      return data(
        {
          error: 'Invalid invitation',
        },
        { status: 403 },
      )
    }

    return { ...payload, token }
  } catch {
    return data(
      { error: 'Invalid or expired invitation token' },
      { status: 400 },
    )
  }
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData()
  const intent = formData.get('intent')
  const token = formData.get('token')

  if (!token || typeof token !== 'string') {
    return data({ error: 'Invalid token' }, { status: 400 })
  }

  if (intent === Intents.DECLINE_INVITATION) {
    await declineInvitation(token)
    return redirect('/')
  }

  if (intent === Intents.ACCEPT_INVITATION) {
    const payload = await verifyInviteToken(token)
    const authData = await auth(request)

    if (authData?.user) {
      await acceptInvitationForExistingUser(token, authData.user.id)
      return redirect('/invite-accepted')
    }

    return redirect('/sign-up', {
      headers: {
        'Set-Cookie': await signUpCookie.serialize({
          email: payload.email,
          organizationId: payload.organizationId,
        }),
      },
    })
  }

  return redirect('/')
}

export default function InvitePage() {
  const data = useLoaderData<typeof loader>()
  const { t } = useTranslation('pages')
  const navigation = useNavigation()

  const intent = navigation.formData?.get('intent')

  const decliningInvitation = intent === Intents.DECLINE_INVITATION
  const acceptingInvitation = intent === Intents.ACCEPT_INVITATION

  if ('error' in data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>{t('invite.invalid.title')}</CardTitle>
            <CardDescription>{t('invite.invalid.description')}</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button asChild className="w-full">
              <Link to="/">{t('invite.invalid.back_to_home')}</Link>
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>{t('invite.valid.title')}</CardTitle>
          <CardDescription>{t('invite.valid.description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="mb-4">
            {t('invite.valid.greeting')}{' '}
            <span className="font-semibold">{data.email}</span>!{' '}
            {t('invite.valid.message')}
          </p>
        </CardContent>
        <CardFooter>
          <Form method="post" className="flex justify-between gap-4">
            <input type="hidden" name="token" value={data.token} />
            <LoadingButton
              type="submit"
              variant="outline"
              className="w-full"
              loading={decliningInvitation}
              name="intent"
              value={Intents.DECLINE_INVITATION}
            >
              {t('invite.valid.decline')}
            </LoadingButton>
            <LoadingButton
              name="intent"
              value={Intents.ACCEPT_INVITATION}
              loading={acceptingInvitation}
              className="w-1/2"
            >
              {t('invite.valid.accept')}
            </LoadingButton>
          </Form>
        </CardFooter>
      </Card>
    </div>
  )
}
