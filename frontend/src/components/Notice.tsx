// A success or error message.
interface Props {
  kind: 'error' | 'success'
  text: string
}

export function Notice({ kind, text }: Props) {
  if (!text) return null
  const colors =
    kind === 'error' ? 'border-red-300 bg-red-50 text-red-800' : 'border-green-300 bg-green-50 text-green-800'
  return (
    <p role="alert" className={`sticky top-2 z-10 rounded-md border px-3 py-2 text-sm ${colors}`}>
      {text}
    </p>
  )
}
