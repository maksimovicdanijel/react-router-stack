import { RemixI18Next } from 'remix-i18next/server'
import { auth } from '~/.server/auth'
import { getSettingsFromCookie } from '~/.server/cookies'
import i18n, { resources } from '~/i18n' // your i18n configuration file

let i18next = new RemixI18Next({
  detection: {
    supportedLanguages: i18n.supportedLngs,
    fallbackLanguage: i18n.fallbackLng,
    findLocale: async (request) => {
      const authData = await auth(request)

      if (!authData?.user) {
        const userSettings = await getSettingsFromCookie(request)
        return userSettings && 'locale' in userSettings
          ? userSettings.locale
          : 'en'
      }

      return authData?.user.locale
    },
  },
  i18next: {
    ...i18n,
    resources,
    initAsync: false,
  },
})

export default i18next
