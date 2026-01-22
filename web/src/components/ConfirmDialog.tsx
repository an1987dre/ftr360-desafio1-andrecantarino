import { ReactNode } from 'react'

type ConfirmDialogProps = {
  open: boolean
  title: string
  children?: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  onConfirm: () => void
  onClose: () => void
  confirming?: boolean
}

export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onConfirm,
  onClose,
  confirming
}: ConfirmDialogProps) {
  if (!open) return null
  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="modal">
        <h3 id="confirm-title" className="modal-title">{title}</h3>
        {children ? <div className="modal-text">{children}</div> : null}
        <div className="modal-actions">
          <button className="button-outline" onClick={onClose} disabled={confirming}>{cancelLabel}</button>
          <button className="button" onClick={onConfirm} disabled={confirming}>
            {confirming ? 'Removendo...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

