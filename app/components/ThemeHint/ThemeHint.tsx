import { getHintUtils } from '@epic-web/client-hints'
import {
  clientHint as colorSchemeHint,
  subscribeToSchemeChange,
} from '@epic-web/client-hints/color-scheme'
import { useEffect } from 'react'
import { useRevalidator } from 'react-router'

const hintsUtils = getHintUtils({
  theme: colorSchemeHint,
})

export const { getHints } = hintsUtils

export function ThemeHintCheck({ nonce }: { nonce?: string }) {
  const { revalidate } = useRevalidator()

  useEffect(() => {
    return subscribeToSchemeChange(() => revalidate())
  }, [revalidate])

  return (
    <script
      nonce={nonce}
      dangerouslySetInnerHTML={{
        __html: hintsUtils.getClientHintCheckScript(),
      }}
    />
  )
}
