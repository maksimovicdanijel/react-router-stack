import { type PropsWithChildren } from 'react'

export const Container: React.FC<PropsWithChildren> = ({ children }) => {
  return <div className="mx-auto max-w-2xl py-10">{children}</div>
}
