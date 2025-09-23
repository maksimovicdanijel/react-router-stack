export const FieldError = ({ children }: { children: React.ReactNode }) => {
  if (!children) return null
  return <span className="text-sm leading-3 text-error">{children}</span>
}
