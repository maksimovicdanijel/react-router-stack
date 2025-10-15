import { redirectWithWarning } from 'remix-toast'
import { type Route } from '.react-router/types/app/routes/auth/google/+types/callback'
import { authenticator, redirectWithNewSession } from '~/.server/auth'
import { STRATEGY_NAME as GOOGLE_STRATEGY_NAME } from '~/.server/auth-strategies/google'


export async function loader({ request }: Route.LoaderArgs) {
  const user = await authenticator.authenticate(GOOGLE_STRATEGY_NAME, request)

  if (user) {
    return redirectWithNewSession({
      redirectTo: '/dashboard',
      user,
      request,
    })
  }

  return redirectWithWarning(
    '/sign-in',
    "We couldn't sign you in with your Google account",
  )
}
