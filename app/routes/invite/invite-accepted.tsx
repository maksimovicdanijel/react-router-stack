import { useTranslation } from 'react-i18next'
import {
  Link,
  redirect,
  useLoaderData,
} from 'react-router'
import { isAuthenticated } from '~/.server/auth'
import { sessionStorage } from '~/.server/sessions'
import { Button } from '~/components/ui/button'
import { Card, CardHeader, CardTitle, CardFooter } from '~/components/ui/card'
import { Route } from '.react-router/types/app/routes/invite/+types/invite-accepted'

export async function loader({ request }: Route.LoaderArgs) {
  await isAuthenticated(request)

  //   const session = await sessionStorage.getSession(request.headers.get('cookie'))
  //   const comingFromSignUp = session.get('fromSignUpWithInvite')

  //   console.log({ comingFromSignUp })

  //   if (!comingFromSignUp) {
  //     throw redirect('/')
  //   }
}

export default function InviteAccepted() {
  const { t } = useTranslation('pages')
  useLoaderData<typeof loader>()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-4">
          <CardTitle>
            {t('invite-accepted.title', 'Welcome aboard! 🎉')}
          </CardTitle>
          <p>
            {t('invite-accepted.description', "You're now part of the team.")}
          </p>
        </CardHeader>
        <CardFooter>
          <Button asChild className="w-full">
            <Link to="/">
              {t('invite-accepted.go-to-home', "Let's get started!")}
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
