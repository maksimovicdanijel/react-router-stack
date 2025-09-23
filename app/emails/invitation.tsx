/* eslint-disable i18next/no-literal-string */
import {
  Body,
  Button,
  Tailwind,
  Html,
  Font,
  Head,
  Heading,
  Text,
} from '@react-email/components'

type Props = {
  linkUrl: string
  inviterName?: string
  organizationName?: string
  labels: {
    title: string
    description: string
    button: string
  }
}

export default function InvitationEmail({
  linkUrl,
  inviterName,
  organizationName,
  labels,
}: Props) {
  return (
    <Html lang="en">
      <Head>
        <Font
          fontFamily="Roboto"
          fallbackFontFamily="Verdana"
          webFont={{
            url: 'https://fonts.gstatic.com/s/roboto/v27/KFOmCnqEu92Fr1Mu4mxKKTU1Kg.woff2',
            format: 'woff2',
          }}
          fontWeight={400}
          fontStyle="normal"
        />
      </Head>
      <Body>
        <Tailwind>
          <Heading as="h2" className="mb-2">
            {labels.title}
          </Heading>

          <Text className="mb-4">
            {labels.description}
            {inviterName && organizationName && (
              <span>
                {' '}
                {inviterName} has invited you to join {organizationName} on
                Finances.
              </span>
            )}
          </Text>

          <Button href={linkUrl} className="bg-primary">
            {labels.button}
          </Button>
        </Tailwind>
      </Body>
    </Html>
  )
}
