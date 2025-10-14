import { type LoaderFunctionArgs } from 'react-router'
import { redirectWithWarning } from 'remix-toast'
import { authenticator, redirectWithNewSession } from '~/.server/auth'
import { STRATEGY_NAME as GOOGLE_STRATEGY_NAME } from '~/.server/auth-strategies/google'

export async function loader({ request }: LoaderFunctionArgs) {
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
