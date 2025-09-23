import { type PropsWithChildren } from 'react'

export const PageTitle: React.FC<PropsWithChildren> = ({ children }) => {
  return <h1 className="text-2xl font-semibold">{children}</h1>
}
