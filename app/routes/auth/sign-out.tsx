import {
  type ActionFunctionArgs,
  redirect,
  type LoaderFunctionArgs,
} from 'react-router'
import { getDestroySessionHeaders } from '~/.server/sessions'

export async function action({ request }: ActionFunctionArgs) {
  return redirect('/sign-in', {
    headers: { ...(await getDestroySessionHeaders(request)) },
  })
}

export async function loader({ request }: LoaderFunctionArgs) {
  return redirect('/sign-in', {
    headers: { ...(await getDestroySessionHeaders(request)) },
  })
}
