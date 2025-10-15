import { redirect } from 'react-router'
import { getDestroySessionHeaders } from '~/.server/sessions'

import { Route } from '.react-router/types/app/routes/auth/+types/sign-out'

export async function action({ request }: Route.ActionArgs) {
  return redirect('/sign-in', {
    headers: { ...(await getDestroySessionHeaders(request)) },
  })
}

export async function loader({ request }: Route.LoaderArgs) {
  return redirect('/sign-in', {
    headers: { ...(await getDestroySessionHeaders(request)) },
  })
}
