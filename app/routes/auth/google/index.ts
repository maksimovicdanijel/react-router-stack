import { redirect } from 'react-router'
import { type Route } from '.react-router/types/app/routes/auth/google/+types/index'
import { authenticator } from '~/.server/auth'
import { STRATEGY_NAME as GOOGLE_STRATEGY_NAME } from '~/.server/auth-strategies/google'


export function loader() {
  return redirect('/sign-in')
}

export function action({ request }: Route.ActionArgs) {
  return authenticator.authenticate(GOOGLE_STRATEGY_NAME, request)
}
