import { useState } from 'react'
import AuthPage from './pages/AuthPage'
import DashboardPage from './pages/DashboardPage'
import LearningModulePage from './pages/LearningModulePage'
import GameOnePage from './pages/GameOnePage'
import GameTwoPage from './pages/GameTwoPage'
import GameThreePage from './pages/GameThreePage'
import GameFourPage from './pages/GameFourPage'
import ResultsPage from './pages/ResultsPage'
import RewardsPage from './pages/RewardsPage'
import './App.css'

const DEFAULT_USER_DATA = {
  xp: 0,
  currentLevel: 1,
  stats: {
    xpPoints: '0',
    lessonsDone: '0',
    gamesPlayed: '0',
    accuracy: '0%',
    weekGain: '+0 this week',
    badgeHint: 'Complete your first lesson',
  },
  progress: {
    basics: 0,
    ratios: 0,
    challenge: 0,
    streakDays: 0,
  },
  achievements: ['New learner badge'],
  recentActivity: [],
}

function cloneUserData(data) {
  return JSON.parse(JSON.stringify(data))
}

function createDefaultUserData() {
  return cloneUserData(DEFAULT_USER_DATA)
}

function getUserStorageKey(email) {
  return `user-dashboard:${email}`
}

function loadUserData(email) {
  if (!email) return createDefaultUserData()
  const storageKey = getUserStorageKey(email)
  const stored = localStorage.getItem(storageKey)
  if (!stored) {
    const defaultData = createDefaultUserData()
    saveUserData(email, defaultData)
    return defaultData
  }

  try {
    return JSON.parse(stored)
  } catch (error) {
    const defaultData = createDefaultUserData()
    saveUserData(email, defaultData)
    return defaultData
  }
}

function saveUserData(email, data) {
  if (!email) return
  localStorage.setItem(getUserStorageKey(email), JSON.stringify(data))
}

function App() {
  const [currentPage, setCurrentPage] = useState('dashboard')
  const [currentUser, setCurrentUser] = useState(() => {
    const storedUser = localStorage.getItem('authUser')
    return storedUser ? JSON.parse(storedUser) : null
  })
  const [isLoggedIn, setIsLoggedIn] = useState(Boolean(localStorage.getItem('authUser')))
  const [userData, setUserData] = useState(() => {
    const storedUser = localStorage.getItem('authUser')
    const current = storedUser ? JSON.parse(storedUser) : null
    return current ? loadUserData(current.email) : createDefaultUserData()
  })

  const handleLogin = (user) => {
    localStorage.setItem('authUser', JSON.stringify(user))
    setCurrentUser(user)
    setIsLoggedIn(true)
    setCurrentPage('dashboard')
    const loadedData = loadUserData(user.email)
    setUserData(loadedData)
  }

  const handleLogout = () => {
    setCurrentUser(null)
    setIsLoggedIn(false)
    localStorage.removeItem('authUser')
    setCurrentPage('dashboard')
    setUserData(createDefaultUserData())
  }

  const handleGameComplete = (xpEarned) => {
    const nextLevel = Math.min(userData.currentLevel + 1, 8)
    const nextXp = userData.xp + xpEarned
    const updatedData = {
      ...userData,
      xp: nextXp,
      currentLevel: nextLevel,
      stats: {
        ...userData.stats,
        xpPoints: `${nextXp}`,
        gamesPlayed: `${Number(userData.stats.gamesPlayed || 0) + 1}`,
        lessonsDone: `${Number(userData.stats.lessonsDone || 0) + 1}`,
      },
    }

    setUserData(updatedData)
    saveUserData(currentUser?.email, updatedData)
    setCurrentPage('rewards')
  }

  if (!isLoggedIn) {
    return <AuthPage onLogin={handleLogin} />
  }

  const pages = {
    dashboard: <DashboardPage user={currentUser} data={userData} onNavigate={setCurrentPage} />,
    learning: <LearningModulePage onNavigate={setCurrentPage} currentLevel={userData.currentLevel} />,
    game1: <GameOnePage onNavigate={setCurrentPage} onComplete={handleGameComplete} currentLevel={userData.currentLevel} />,
    game2: <GameTwoPage onNavigate={setCurrentPage} onComplete={handleGameComplete} currentLevel={userData.currentLevel} />,
    game3: <GameThreePage onNavigate={setCurrentPage} onComplete={handleGameComplete} currentLevel={userData.currentLevel} />,
    game4: <GameFourPage onNavigate={setCurrentPage} onComplete={handleGameComplete} currentLevel={userData.currentLevel} />,
    results: <ResultsPage user={currentUser} data={userData} onNavigate={setCurrentPage} />,
    rewards: <RewardsPage user={currentUser} currentLevel={userData.currentLevel} xp={userData.xp} weeklyGain={userData.stats.weekGain} streakDays={userData.progress.streakDays} nextLevel={() => setCurrentPage('dashboard')} onNavigate={setCurrentPage} />,
  }

  return (
    <div className="app-container">
      <nav className="app-nav">
        <div className="nav-brand">🎮 MathQuest</div>
        <div className="nav-level">Level {userData.currentLevel} • {userData.xp} XP</div>
        {currentUser && <div className="nav-level">Welcome, {currentUser.name || currentUser.email}</div>}
        <div className="nav-buttons">
          <button
            onClick={() => setCurrentPage('dashboard')}
            className={currentPage === 'dashboard' ? 'active' : ''}
          >
            Dashboard
          </button>
          <button
            onClick={() => setCurrentPage('learning')}
            className={currentPage === 'learning' ? 'active' : ''}
          >
            Learn
          </button>
          <button
            onClick={() => setCurrentPage('game1')}
            className={currentPage === 'game1' ? 'active' : ''}
          >
            Game 1
          </button>
          <button
            onClick={() => setCurrentPage('game2')}
            className={currentPage === 'game2' ? 'active' : ''}
          >
            Game 2
          </button>
          <button
            onClick={() => setCurrentPage('game3')}
            className={currentPage === 'game3' ? 'active' : ''}
          >
            Game 3
          </button>
          <button
            onClick={() => setCurrentPage('game4')}
            className={currentPage === 'game4' ? 'active' : ''}
          >
            Game 4
          </button>
          <button
            onClick={() => setCurrentPage('results')}
            className={currentPage === 'results' ? 'active' : ''}
          >
            Results
          </button>
          <button
            onClick={() => setCurrentPage('rewards')}
            className={currentPage === 'rewards' ? 'active' : ''}
          >
            Rewards
          </button>
          <button
            onClick={handleLogout}
            className="logout-btn"
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="app-main">
        {pages[currentPage] || pages.dashboard}
      </main>
    </div>
  )
}

export default App
