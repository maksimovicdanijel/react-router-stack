import { useTranslation } from 'react-i18next'
import {
  Links,
  type LoaderFunctionArgs,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from 'react-router'

import './globals.css'

import  { type Route } from '.react-router/types/app/+types/root'
import i18next from '~/.server/i18next'
import { getUserTheme } from '~/.server/theme.server'
import { ThemeHintCheck } from '~/components/ThemeHint'
import { Toaster } from '~/components/ui/toaster'


export async function loader({ request }: LoaderFunctionArgs) {
  let locale = await i18next.getLocale(request)

  const theme = await getUserTheme(request)

  return { locale, theme }
}

export default function App({ loaderData }: Route.ComponentProps) {
  const { locale, theme } = loaderData

  const { i18n } = useTranslation()

  return (
    <html lang={locale} dir={i18n.dir()} className={theme}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
        <ThemeHintCheck />
      </head>
      <body className="bg-background text-foreground">
        <Outlet />
        <ScrollRestoration />
        <Scripts />
        <Toaster />
      </body>
    </html>
  )
}
