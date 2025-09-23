import { type TFunction } from 'i18next'
import { z } from 'zod'

export const personalSettingsSchema = (t: TFunction<'pages'>) =>
  z
    .object({
      firstName: z.string({
        message: t('settings.errors.first-name-required'),
      }),
      lastName: z.string({
        message: t('settings.errors.last-name-required'),
      }),
      locale: z.enum(['en', 'sr']).optional(),
      theme: z.enum(['light', 'dark', 'system']).optional(),
      oldPassword: z
        .string()
        .min(8, t('settings.errors.password-too-short'))
        .optional(),
      newPassword: z.string().optional(),
    })
    .refine(
      (value) =>
        value.oldPassword !== '' &&
        value.newPassword !== '' &&
        value.oldPassword === value.newPassword,
      { message: 'Passwords should match', path: ['newPassword'] },
    )
