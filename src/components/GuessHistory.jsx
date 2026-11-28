import { useState } from 'react'
import ResultModal from './ResultModal'

function GuessHistoryModal({ attempts, onClose }) {
  // Opens on the most recent guess
  const [selected, setSelected] = useState(attempts.length - 1)
  const { items, feedback } = attempts[selected]
  const correctCount = feedback.filter(f => f === 'correct').length

  return (
    <ResultModal title="Previous Guesses" closeLabel="Close previous guesses" onClose={onClose}>
      {attempts.length > 1 && (
        <div className="history-tabs">
          {attempts.map((_, i) => (
            <button
              key={i}
              className={`history-tab ${i === selected ? 'active' : ''}`}
              aria-pressed={i === selected}
              onClick={() => setSelected(i)}
            >
              Guess {i + 1}
            </button>
          ))}
        </div>
      )}

      <p className="history-summary">
        Guess {selected + 1}: {correctCount} of {items.length} correct
      </p>

      <ol className="history-list">
        {items.map((item, index) => (
          <li key={index} className={`history-row feedback-${feedback[index]}`}>
            <span className="history-number">{index + 1}</span>
            <span>{item?.name}</span>
          </li>
        ))}
      </ol>
    </ResultModal>
  )
}

export default function GuessHistory({ attempts }) {
  const [open, setOpen] = useState(false)

  if (attempts.length === 0) return null

  return (
    <>
      <button className="history-btn" onClick={() => setOpen(true)}>
        View previous guesses ({attempts.length})
      </button>
      {open && <GuessHistoryModal attempts={attempts} onClose={() => setOpen(false)} />}
    </>
  )
}
