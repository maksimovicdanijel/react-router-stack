import { redirect } from 'react-router'
import type { Route } from '.react-router/types/app/routes/+types/index'
import { auth } from '~/.server/auth'

export async function loader({ request }: Route.LoaderArgs) {
  const user = await auth(request)

  if (user) {
    return redirect('/dashboard')
  }
}

export default function Home() {
  // eslint-disable-next-line i18next/no-literal-string
  return <p>home page</p>
}
