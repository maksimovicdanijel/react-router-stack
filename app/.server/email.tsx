import { type ComponentProps } from 'react'
import { Resend } from 'resend'
import { env } from '~/.server/env'
import InvitationEmail from '~/emails/invitation'
import ResetPasswordEmail from '~/emails/reset-password'

const resend = new Resend(env.RESEND_API_KEY)

export async function sendResetPasswordEmail({
  emailTo,
  linkUrl,
  labels,
}: {
  emailTo: string
  linkUrl: string
  labels: ComponentProps<typeof ResetPasswordEmail>['labels']
}) {
  const { data, error } = await resend.emails.send({
    to: emailTo,
    from: 'Finances <finances@danijelmaksimovic.com>',
    subject: 'Reset password',
    react: <ResetPasswordEmail linkUrl={linkUrl} labels={labels} />,
  })

  if (error) {
    // eslint-disable-next-line no-console
    console.error(error)
  }

  return data
}

export async function sendInvitationEmail({
  emailTo,
  linkUrl,
  inviterName,
  organizationName,
  labels,
}: {
  emailTo: string
  linkUrl: string
  inviterName?: string
  organizationName?: string
  labels: ComponentProps<typeof InvitationEmail>['labels']
}) {
  const { data, error } = await resend.emails.send({
    to: emailTo,
    from: 'Finances <finances@danijelmaksimovic.com>',
    subject: 'Invitation to join Finances',
    react: (
      <InvitationEmail
        linkUrl={linkUrl}
        inviterName={inviterName}
        organizationName={organizationName}
        labels={labels}
      />
    ),
  })

  if (error) {
    // eslint-disable-next-line no-console
    console.error(error)
  }

  return data
}
