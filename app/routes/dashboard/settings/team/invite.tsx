import { useForm, useInputControl } from '@conform-to/react'
import { parseWithZod } from '@conform-to/zod'
import { OrganizationAccountRole } from '@prisma/client'
import { type TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { Form, Link, useActionData, useNavigation } from 'react-router'
import { redirectWithSuccess } from 'remix-toast'
import { z } from 'zod'
import { type Route } from '.react-router/types/app/routes/dashboard/settings/team/+types/invite'
import { isAuthenticated } from '~/.server/auth'
import { findOrganizationById } from '~/.server/db/organization'
import { createOrganizationInvite } from '~/.server/db/organization-invite'
import { findUserById } from '~/.server/db/user'
import { sendInvitationEmail } from '~/.server/email'
import i18next from '~/.server/i18next'
import {
  Alert,
  AlertContent,
  AlertDescription,
  alertIcons,
  AlertTitle,
} from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '~/components/ui/dialog'
import { FieldError } from '~/components/ui/field-error'
import { Input } from '~/components/ui/input'
import { Label } from '~/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select'
import { getBaseUrl } from '~/lib/utils'

const inviteSchema = (t: TFunction<'pages'>) =>
  z.object({
    email: z
      .string({ message: t('settings.share.errors.email-required') })
      .email(t('settings.share.errors.email-invalid')),
    role: z.enum(
      [OrganizationAccountRole.admin, OrganizationAccountRole.member],
      {
        message: t('settings.share.errors.role-required'),
      },
    ),
  })

type InviteSchema = z.infer<ReturnType<typeof inviteSchema>>

export async function action({ request }: Route.LoaderArgs) {
  const t = await i18next.getFixedT(request, 'pages')
  const formData = await request.formData()
  const submission = parseWithZod(formData, { schema: inviteSchema(t) })
  const authData = await isAuthenticated(request)

  if (submission.status !== 'success') {
    return submission.reply()
  }

  try {
    const invite = await createOrganizationInvite({
      email: submission.value.email,
      organizationId: authData.organizationAccount.organizationId,
      role: submission.value.role,
      invitedById: authData.user.id,
    })

    const [organization, inviter] = await Promise.all([
      findOrganizationById(authData.organizationAccount.organizationId),
      findUserById(authData.user.id),
    ])

    await sendInvitationEmail({
      emailTo: submission.value.email,
      linkUrl: `${getBaseUrl(request.url)}/invite?token=${invite.token}`,
      inviterName: `${inviter?.firstName} ${inviter?.lastName}`,
      organizationName: organization?.name,
      labels: {
        title: "You've been invited",
        description: 'Join your team to collaborate.',
        button: 'Accept Invitation',
      },
    })

    return redirectWithSuccess('/settings/team', {
      message: t('settings.share.success'),
      description: t('settings.share.success-description'),
    })
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(error)
    return submission.reply({
      formErrors: [t('settings.share.errors.invitation-failed')],
    })
  }
}

export async function loader({ request }: Route.LoaderArgs) {
  const t = await i18next.getFixedT(request, 'pages')

  return {
    meta: {
      title: t('settings.share.invite.meta.title'),
      description: t('settings.share.invite.meta.description'),
    },
  }
}

export default function Invite({ loaderData }: Route.ComponentProps) {
  const { t } = useTranslation('pages')
  const navigation = useNavigation()
  const lastResult = useActionData<typeof action>()

  const [form, fields] = useForm<InviteSchema>({
    lastResult,
    onValidate: ({ formData }) =>
      parseWithZod(formData, { schema: inviteSchema(t) }),
    shouldValidate: 'onBlur',
    shouldRevalidate: 'onInput',
  })

  const isSubmitting = navigation.state === 'submitting'

  const roleControl = useInputControl({
    ...fields.role,
    formId: form.id,
  })

  return (
    <>
      <title>{loaderData.meta.title}</title>
      <meta name="description" content={loaderData.meta.description} />

      <Dialog open>
        <DialogContent className="max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{t('settings.share.title')}</DialogTitle>
            <DialogDescription>
              {t('settings.share.description')}
            </DialogDescription>
          </DialogHeader>

          <Form
            method="post"
            className="space-y-4"
            onSubmit={form.onSubmit}
            id={form.id}
            noValidate
            preventScrollReset
          >
            <div className="grid grid-cols-3 items-start gap-2">
              <div className="col-span-2">
                <Label htmlFor="email">
                  {t('settings.share.email-field-label')}
                </Label>
                <Input
                  type="email"
                  id="email"
                  name={fields.email.name}
                  key={fields.email.key}
                  defaultValue={fields.email.initialValue}
                  placeholder="m@example.com"
                  className={
                    fields.email.dirty && fields.email.errors
                      ? 'border-error'
                      : ''
                  }
                />
                {fields.email.dirty && fields.email.errors ? (
                  <FieldError>{fields.email.errors}</FieldError>
                ) : null}
              </div>
              <div className="col-span-1">
                <Label htmlFor="role">
                  {t('settings.share.role-field-label')}
                </Label>
                <Select
                  name={fields.role.name}
                  key={fields.role.key}
                  defaultValue={fields.role.initialValue}
                  onValueChange={roleControl.change}
                >
                  <SelectTrigger
                    className={fields.role.errors ? 'border-error' : ''}
                  >
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={OrganizationAccountRole.admin}>
                      {t('settings.share.role-admin')}
                    </SelectItem>
                    <SelectItem value={OrganizationAccountRole.member}>
                      {t('settings.share.role-member')}
                    </SelectItem>
                  </SelectContent>
                </Select>
                {fields.role.dirty && fields.role.errors ? (
                  <FieldError>{fields.role.errors}</FieldError>
                ) : null}
              </div>
            </div>

            {lastResult?.error ? (
              <Alert icon={alertIcons['error']}>
                <AlertContent>
                  <AlertTitle>{t('settings.share.errors.title')}</AlertTitle>
                  <AlertDescription>
                    {Object.values(lastResult.error)[0]}
                  </AlertDescription>
                </AlertContent>
              </Alert>
            ) : null}

            <div className="flex justify-end gap-2">
              <DialogClose asChild>
                <Button variant="secondary" asChild>
                  <Link to={'/settings/team'} preventScrollReset>
                    {t('settings.share.cancel')}
                  </Link>
                </Button>
              </DialogClose>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Sending...' : t('settings.share.confirm')}
              </Button>
            </div>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  )
}
