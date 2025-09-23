import { auth } from '~/.server/auth'
import { getHints } from '~/components/ThemeHint'

/**
 * Resolves the user's theme preference based on their settings and system preferences
 * @param request - The incoming request object
 * @returns The resolved theme ('light' or 'dark')
 */
export async function getUserTheme(
  request: Request,
): Promise<'light' | 'dark'> {
  const hints = getHints(request)

  const authData = await auth(request)
  let userTheme = authData?.user?.theme ?? 'system'

  if (userTheme === 'system') {
    return hints.theme
  } else {
    return userTheme as 'light' | 'dark'
  }
}
