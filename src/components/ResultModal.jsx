import { createPortal } from 'react-dom'

// Scrollable popup for the buttons above the board. It's portaled to <body>
// because .main has its own z-index, which would trap it under the sticky header.
export default function ResultModal({ title, closeLabel, onClose, children }) {
  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal history-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="close-btn" onClick={onClose} aria-label={closeLabel}>✕</button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  )
}
