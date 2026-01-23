type SnackbarProps = {
  open: boolean
  message: string
  type?: 'success' | 'error'
  onClose?: () => void
}

export default function Snackbar({ open, message, type = 'success', onClose }: SnackbarProps) {
  if (!open) return null
  return (
    <div className="snackbar" role="status" aria-live="polite">
      <div className={`snackbar-inner ${type === 'error' ? 'snackbar-error' : ''}`}>
        <span>{message}</span>
        <button className="snackbar-close" aria-label="Fechar" onClick={onClose}>
          ✕
        </button>
      </div>
    </div>
  )
}

