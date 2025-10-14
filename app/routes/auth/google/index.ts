import { redirect, type ActionFunctionArgs } from 'react-router'
import { authenticator } from '~/.server/auth'
import { STRATEGY_NAME as GOOGLE_STRATEGY_NAME } from '~/.server/auth-strategies/google'

export function loader() {
  return redirect('/sign-in')
}

export function action({ request }: ActionFunctionArgs) {
  return authenticator.authenticate(GOOGLE_STRATEGY_NAME, request)
}
