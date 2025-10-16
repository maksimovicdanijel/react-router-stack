/* eslint-disable i18next/no-literal-string */
import { ShellIcon } from 'lucide-react'
import { Link, redirect } from 'react-router'
import { Button } from '~/components/ui/button'
import { Route } from '.react-router/types/app/routes/+types/index'
import { auth } from '~/.server/auth'

export async function loader({ request }: Route.LoaderArgs) {
  const user = await auth(request)

  if (user) {
    return redirect('/dashboard')
  }
}

export default function Index() {
  return (
    <>
      <title>Read it</title>
      <nav className="container flex justify-between py-5">
        <h1 className="flex h-[60px] items-center gap-4 text-xl font-bold">
          <ShellIcon className="text-primary size-8" />
          Your app
        </h1>
        <Button asChild size="sm">
          <Link to="/sign-in">Sign in</Link>
        </Button>
      </nav>
      <main className="container py-8">Main content goes here</main>
    </>
  )
}
