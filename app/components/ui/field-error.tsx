export const FieldError = ({ children }: { children: React.ReactNode }) => {
  if (!children) return null
  return <span className="text-error text-sm leading-3">{children}</span>
}
