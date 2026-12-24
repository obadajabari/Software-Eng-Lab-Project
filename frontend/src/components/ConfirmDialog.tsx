// Asks the user to confirm before removing something.
import { useEffect, useRef } from 'react'

interface Props {
  title: string
  text: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ title, text, confirmLabel, onConfirm, onCancel }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    dialog.current?.showModal()
  }, [])

  return (
    <dialog ref={dialog} onClose={onCancel} className="m-auto max-w-sm rounded-lg p-5 backdrop:bg-black/40">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="my-3 text-sm">{text}</p>
      <div className="flex justify-end gap-2">
        <button className="btn-plain" onClick={onCancel}>Cancel</button>
        <button className="btn-danger" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </dialog>
  )
}
