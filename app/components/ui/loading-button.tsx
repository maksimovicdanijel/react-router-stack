'use client'

import { LoaderCircle } from 'lucide-react'
import { type ComponentProps } from 'react'
import { Button } from '~/components/ui/button'
import { cn } from '~/lib/utils'

type Props = ComponentProps<typeof Button> & { loading?: boolean }

export function LoadingButton({
  loading = false,
  children,
  className,
  disabled,
  ...props
}: Props) {
  return (
    <Button
      {...props}
      disabled={disabled ?? loading}
      data-loading={loading}
      className={cn('group relative', className)}
    >
      <span className="group-data-[loading=true]:text-transparent">
        {children}
      </span>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <LoaderCircle
            className="animate-spin"
            size={20}
            strokeWidth={2}
            aria-hidden="true"
          />
        </div>
      )}
    </Button>
  )
}
