import commonEn from '~/locales/en/common.json'
import componentsEn from '~/locales/en/components.json'
import emailEn from '~/locales/en/email.json'
import pagesEn from '~/locales/en/pages.json'

import commonSr from '~/locales/sr/common.json'
import componentsSr from '~/locales/sr/components.json'
import emailSr from '~/locales/sr/email.json'
import pagesSr from '~/locales/sr/pages.json'

export default {
  supportedLngs: ['en', 'sr'],
  fallbackLng: 'en',
  defaultNS: 'common',
}

export const resources = {
  en: {
    common: commonEn,
    pages: pagesEn,
    components: componentsEn,
    email: emailEn,
  },
  sr: {
    common: commonSr,
    pages: pagesSr,
    components: componentsSr,
    email: emailSr,
  },
}
