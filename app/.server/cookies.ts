import { createCookie } from 'react-router'

export const settingsCookie = createCookie('user-settings', {
  maxAge: 60 * 60 * 24 * 30, // 1 month
})

export const signUpCookie = createCookie('signup-cookie', {
  maxAge: 60 * 15, // 15 minutes
})

export function getSettingsFromCookie(request: Request) {
  const cookieHeader = request.headers.get('Cookie')

  return settingsCookie.parse(cookieHeader)
}
