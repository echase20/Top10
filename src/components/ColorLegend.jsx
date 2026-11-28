// `color` matches the feedback-* classes that evaluateAttempt() results map to.
const LEGEND = [
  { color: 'correct', short: 'Correct', desc: 'Right spot' },
  { color: 'close', short: '1 off', desc: 'One spot away from the correct slot' },
  { color: 'wrong', short: '2+ off', desc: 'Two or more spots away from the correct slot' },
]

// Popup opened from the header icon
export function ColorLegendModal({ onClose }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Color Legend</h2>
          <button className="close-btn" onClick={onClose} aria-label="Close color legend">✕</button>
        </div>

        <ul className="legend-list">
          {LEGEND.map(({ color, short, desc }) => (
            <li key={color} className="legend-row">
              <span className={`color-swatch feedback-${color}`} />
              <span><strong>{short}</strong> — {desc}</span>
            </li>
          ))}
        </ul>

        <p className="legend-note">
          After a guess, selecting an item may show dashed yellow or red outlines. These mark
          slots where you already tried that item, and how close it was.
        </p>
      </div>
    </div>
  )
}
