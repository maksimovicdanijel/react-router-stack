import 'i18next'

import type common from '~/locales/en/common.json'
import type components from '~/locales/en/components.json'
import type email from '~/locales/en/email.json'
import type pages from '~/locales/en/pages.json'

declare module 'i18next' {
  // Extend CustomTypeOptions
  interface CustomTypeOptions {
    // custom namespace type, if you changed it
    defaultNS: 'common'
    // custom resources type
    resources: {
      common: typeof common
      pages: typeof pages
      components: typeof components
      components: typeof components
      email: typeof email
    }
    // other
  }
}
