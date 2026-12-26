import { createContext } from 'react'

export type ToastTone = 'success' | 'info' | 'warning'

export type ToastInput = {
  message: string
  tone?: ToastTone
  action?: { label: string; onClick: () => void }
}

export type ToastContextValue = {
  notify: (toast: ToastInput) => void
}

// A no-op default keeps components usable (and testable) outside the provider.
export const ToastContext = createContext<ToastContextValue>({
  notify: () => {},
})
