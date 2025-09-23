import { useForm, useInputControl } from '@conform-to/react'
import { parseWithZod } from '@conform-to/zod'
import { type User } from '@prisma/client'
import { useTranslation } from 'react-i18next'
import { Form, useNavigation } from 'react-router'
import { type z } from 'zod'
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar'
import { Card, CardContent, CardFooter } from '../ui/card'
import { FieldError } from '../ui/field-error'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { LoadingButton } from '../ui/loading-button'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from '../ui/select'
import { Intents } from '~/lib/constants'
import { personalSettingsSchema } from '~/schemas/personal-settings'

type SettingsSchema = z.infer<ReturnType<typeof personalSettingsSchema>>

type Props = {
  user: User
}

export const PersonalSettings = ({ user }: Props) => {
  const { t } = useTranslation('pages')
  const { t: tCommon } = useTranslation()
  const navigation = useNavigation()

  const intent = navigation.formData?.get('intent')
  const actionData = navigation.formData
    ? Object.fromEntries(navigation.formData)
    : null

  const [form, fields] = useForm<SettingsSchema>({
    lastResult: actionData && 'status' in actionData ? actionData : null,
    onValidate: ({ formData }) =>
      parseWithZod(formData, { schema: personalSettingsSchema(t) }),
    shouldValidate: 'onBlur',
    shouldRevalidate: 'onInput',
    defaultValue: {
      firstName: user.firstName,
      lastName: user.lastName,
      locale: user.locale,
      theme: user.theme,
    },
  })

  const localeControl = useInputControl({
    ...fields.locale,
    formId: form.id,
  })

  const themeControl = useInputControl({
    ...fields.theme,
    formId: form.id,
  })

  return (
    <section>
      <Form onSubmit={form.onSubmit} method="post" id={form.id} noValidate>
        <Card>
          <CardContent>
            <ul className="flex flex-col gap-2">
              <li className="flex items-center justify-between border-b py-3">
                <Label>{t('settings.profile-picture')}</Label>
                <Avatar className="rounded-lg">
                  <AvatarImage src={user.avatar ?? ''} />
                  <AvatarFallback>{user.firstName[0]}</AvatarFallback>
                </Avatar>
              </li>

              <li className="flex flex-col justify-between gap-3 border-b py-3 md:flex-row md:items-center">
                <Label id={fields.firstName.id}>
                  {t('settings.first-name')}
                </Label>
                <div className="md:w-1/2">
                  <Input
                    placeholder="First name"
                    {...fields.firstName}
                    name={fields.firstName.name}
                    defaultValue={fields.firstName.initialValue}
                    type="text"
                    className="h-9"
                  />
                  {fields.firstName.errors ? (
                    <FieldError>{fields.firstName.errors}</FieldError>
                  ) : null}
                </div>
              </li>
              <li className="flex flex-col justify-between gap-3 border-b py-3 md:flex-row md:items-center">
                <Label id={fields.lastName.id}>{t('settings.last-name')}</Label>
                <div className="md:w-1/2">
                  <Input
                    placeholder="Last name"
                    {...fields.lastName}
                    name={fields.lastName.name}
                    defaultValue={fields.lastName.initialValue}
                    className="h-9"
                  />
                  {fields.lastName.errors ? (
                    <FieldError>{fields.lastName.errors}</FieldError>
                  ) : null}
                </div>
              </li>

              <li className="flex flex-col justify-between gap-3 border-b py-3 md:flex-row md:items-center">
                <Label htmlFor={fields.oldPassword.id}>
                  {t('settings.password')}
                </Label>
                <div className="md:w-1/2">
                  <Input
                    placeholder="********"
                    type="password"
                    {...fields.oldPassword}
                    name={fields.oldPassword.name}
                    className="h-9"
                  />
                  {fields.oldPassword.errors ? (
                    <FieldError>{fields.oldPassword.errors}</FieldError>
                  ) : null}
                </div>
              </li>
              <li className="flex flex-col justify-between gap-3 border-b py-3 md:flex-row md:items-center">
                <Label htmlFor={fields.newPassword.id}>
                  {t('settings.new-password')}
                </Label>
                <div className="md:w-1/2">
                  <Input
                    placeholder="********"
                    type="password"
                    {...fields.newPassword}
                    name={fields.newPassword.name}
                    className="h-9"
                  />
                  {fields.newPassword.errors ? (
                    <FieldError>{fields.newPassword.errors}</FieldError>
                  ) : null}
                </div>
              </li>
              <li className="flex flex-col justify-between gap-3 border-b py-3 md:flex-row md:items-center">
                <Label htmlFor={fields.locale.id}>{t('settings.locale')}</Label>
                <div className="md:w-1/2">
                  <Select
                    {...fields.locale}
                    name={fields.locale.name}
                    onValueChange={localeControl.change}
                    defaultValue={fields.locale.initialValue}
                  >
                    <SelectTrigger
                      className={fields.locale.errors ? 'border-error' : ''}
                    >
                      <SelectValue placeholder="Select a language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="en">
                          {tCommon('locale-en')}
                        </SelectItem>
                        <SelectItem value="sr">
                          {tCommon('locale-sr')}
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {fields.newPassword.errors ? (
                    <FieldError>{fields.newPassword.errors}</FieldError>
                  ) : null}
                </div>
              </li>
              <li className="flex flex-col justify-between gap-3 border-b py-3 md:flex-row md:items-center">
                <Label htmlFor={fields.theme.id}>{t('settings.theme')}</Label>
                <div className="md:w-1/2">
                  <Select
                    {...fields.theme}
                    name={fields.theme.name}
                    onValueChange={themeControl.change}
                    defaultValue={fields.theme.initialValue}
                  >
                    <SelectTrigger
                      className={fields.theme.errors ? 'border-error' : ''}
                    >
                      <SelectValue placeholder="Select a theme" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="light">
                          {tCommon('theme-light')}
                        </SelectItem>
                        <SelectItem value="dark">
                          {tCommon('theme-dark')}
                        </SelectItem>
                        <SelectItem value="system">
                          {tCommon('theme-system')}
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  {fields.theme.errors ? (
                    <FieldError>{fields.theme.errors}</FieldError>
                  ) : null}
                </div>
              </li>
            </ul>
          </CardContent>
          <CardFooter className="justify-end">
            <LoadingButton
              type="submit"
              size="sm"
              loading={intent === Intents.PROFILE_UPDATE}
              disabled={!form.dirty}
              name="intent"
              value={Intents.PROFILE_UPDATE}
            >
              {t('settings.update')}
            </LoadingButton>
          </CardFooter>
        </Card>
      </Form>
    </section>
  )
}
