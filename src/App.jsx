import { useState, useEffect, useRef } from 'react'
import logo from './assets/logo.png'
import Header from './components/Header'
import { ColorLegendModal } from './components/ColorLegend'
import GameBoard from './components/GameBoard'
import GuessHistory from './components/GuessHistory'
import RankingComparison from './components/RankingComparison'
import CommunityStats from './components/CommunityStats'
import OpinionBoard from './components/OpinionBoard'
import StatsModal from './components/StatsModal'
import WelcomeModal from './components/WelcomeModal'
import MenuPanel from './components/MenuPanel'
import QuestionsModal from './components/QuestionsModal'
import FeedbackForm from './components/FeedbackForm'
import SuggestionsForm from './components/SuggestionsForm'
import DevPanel from './components/DevPanel'
import { useGameState } from './hooks/useGameState'
import { useOpinionState } from './hooks/useOpinionState'
import './App.css'

export default function App() {
  const [view, setView] = useState('ranking')
  const [showStats, setShowStats] = useState(false)
  const [showLegend, setShowLegend] = useState(false)

  // Sync theme to <html> so gradient pseudo-elements can live there
  // (avoids isolation: isolate on .app which breaks position:fixed fly clones)
  useEffect(() => {
    document.documentElement.dataset.theme = view
  }, [view])
  const [showWelcome, setShowWelcome] = useState(true)
  const [showMenu, setShowMenu] = useState(false)
  const [activeMenuModal, setActiveMenuModal] = useState(null)
  const game = useGameState()
  const opinion = useOpinionState()

  const { puzzle, rankingLoaded, hasData, gameStatus, attemptsRemaining, stats } = game

  // Auto-show stats after the slide animation finishes (once per session)
  const statsAutoShownRef = useRef(false)
  useEffect(() => {
    if ((gameStatus === 'won' || gameStatus === 'lost') && !statsAutoShownRef.current) {
      statsAutoShownRef.current = true
      const t = setTimeout(() => setShowStats(true), 5500)
      return () => {
        clearTimeout(t)
        statsAutoShownRef.current = false // reset so StrictMode re-invoke re-arms the timeout
      }
    }
  }, [gameStatus])

  const rankingStatus =
    !rankingLoaded
      ? 'Loading community rankings…'
      : !hasData
        ? 'No community responses yet — play the opinion game first!'
        : gameStatus === 'playing'
          ? `${attemptsRemaining} attempt${attemptsRemaining !== 1 ? 's' : ''} remaining`
          : gameStatus === 'won'
            ? 'You got it!'
            : 'Better luck tomorrow!'

  const handleContinueToOpinion = () => {
    setShowStats(false)
    setView('opinion')
  }

  const rankingDone = gameStatus === 'won' || gameStatus === 'lost'

  return (
    <div className={`app theme-${view}`}>
      <img src={logo} alt="" className="app-watermark" aria-hidden="true" />
      <Header
        onShowStats={() => setShowStats(true)}
        onOpenMenu={() => {
          setShowWelcome(false)
          setShowMenu(true)
        }}
        // Only the ranking game has color feedback
        onShowLegend={view === 'ranking' ? () => setShowLegend(true) : null}
        streak={stats.currentStreak}
      />

      <main className="main">
        {view === 'ranking' && (
          <>
            <div className="puzzle-info">
              <span className="category-badge">{puzzle.category}</span>
              <h2 className="question">{puzzle.question}</h2>
              <p className="attempts-remaining">{rankingStatus}</p>
              {/* Lives above the board so it can't push the two columns out of line */}
              <div className="result-actions">
                <GuessHistory attempts={game.attempts} />
                {rankingDone && game.hasCommunityData && (
                  <>
                    <RankingComparison puzzleId={puzzle.id} communityItems={game.correctAnswer} />
                    <CommunityStats puzzleId={puzzle.id} communityItems={game.correctAnswer} />
                  </>
                )}
              </div>
            </div>
            {rankingLoaded && hasData && <GameBoard game={game} />}
            {rankingDone && (
              <button className="continue-to-opinion-btn" onClick={() => setView('opinion')}>
                Continue to Opinion Game →
              </button>
            )}
          </>
        )}

        {view === 'opinion' && (
          <>
            <div className="puzzle-info">
              <button className="back-btn" onClick={() => setView('ranking')}>
                ← Back to Puzzle
              </button>
              <span className="category-badge opinion-badge">
                {opinion.puzzle.category}
              </span>
              <h2 className="question">{opinion.puzzle.question}</h2>
              <p className="attempts-remaining">
                {opinion.gameStatus === 'submitted'
                  ? 'Response recorded!'
                  : 'No right or wrong — rank based on your personal opinion'}
              </p>
            </div>
            <OpinionBoard game={opinion} />
          </>
        )}
      </main>

      {showStats && (
        <StatsModal
          stats={stats}
          onClose={() => setShowStats(false)}
          gameStatus={gameStatus}
          onContinue={rankingDone && view === 'ranking' ? handleContinueToOpinion : null}
          puzzleId={puzzle.id}
        />
      )}

      {showLegend && <ColorLegendModal onClose={() => setShowLegend(false)} />}

      {showMenu && (
        <MenuPanel
          onClose={() => setShowMenu(false)}
          onSelect={key => {
            setActiveMenuModal(key)
            setShowMenu(false)
          }}
        />
      )}

      {(showWelcome || activeMenuModal === 'howToPlay') && (
        <WelcomeModal
          onClose={() => {
            setShowWelcome(false)
            setActiveMenuModal(null)
          }}
        />
      )}
      {activeMenuModal === 'questions' && <QuestionsModal onClose={() => setActiveMenuModal(null)} />}
      {activeMenuModal === 'feedback' && <FeedbackForm onClose={() => setActiveMenuModal(null)} />}
      {activeMenuModal === 'suggestions' && <SuggestionsForm onClose={() => setActiveMenuModal(null)} />}

      {import.meta.env.DEV && (
        <DevPanel game={game} opinion={opinion} view={view} onChangeView={setView} />
      )}
    </div>
  )
}
