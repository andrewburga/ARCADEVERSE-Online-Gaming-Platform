import React, { useState } from 'react';
import { ArcadeProvider, useArcade } from './context/ArcadeContext';
import { ArcadeLogo, Icon } from './components/Icons';
import { GAMES, ACHIEVEMENTS } from './data/games';
import { HomePage } from './pages/HomePage';
import { AllGamesPage } from './pages/AllGamesPage';
import {
  CategoriesPage,
  DailyChallengesPage,
  LeaderboardsPage,
  AchievementsPage,
  ProfilePage,
  SettingsPage,
} from './pages/SecondaryPages';
import { GameRouter } from './games/GameRouter';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'all-games', label: 'All Games', icon: 'gamepad', badge: String(GAMES.length) },
  { id: 'categories', label: 'Categories', icon: 'grid' },
  { id: 'daily', label: 'Daily Challenges', icon: 'flame' },
  { id: 'leaderboards', label: 'Leaderboards', icon: 'trophy' },
  { id: 'achievements', label: 'Achievements', icon: 'award' },
  { id: 'profile', label: 'My Profile', icon: 'user' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

function ArcadeShell() {
  const { state, toasts, updateSettings } = useArcade();
  const [activePage, setActivePage] = useState('home');
  const [activeGameId, setActiveGameId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigate = (page) => {
    setActiveGameId(null);
    setActivePage(page);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const playGame = (gameId) => {
    setActiveGameId(gameId);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCategory = (catId) => {
    setSelectedCategory(catId);
    setActiveGameId(null);
    setActivePage('all-games');
    setSidebarOpen(false);
  };

  return (
    <div className="app-shell">
      <div className={`sidebar-backdrop ${sidebarOpen ? 'open' : ''}`} onClick={() => setSidebarOpen(false)} />

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-logo" onClick={() => navigate('home')}>
          <ArcadeLogo size={38} />
          <div className="logo-wordmark">
            <span className="logo-title">ARCADEVERSE</span>
            <span className="logo-sub">21 Mini-Games</span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              data-nav={item.id}
              className={`nav-item ${!activeGameId && activePage === item.id ? 'active' : ''}`}
              onClick={() => navigate(item.id)}
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
              {item.badge && <span className="nav-badge">{item.badge}</span>}
              {item.id === 'achievements' && (
                <span className="nav-badge">{state.achievements.length}/{ACHIEVEMENTS.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="mini-profile-card" onClick={() => navigate('profile')}>
            <div className="avatar-circle">{state.profile.avatar}</div>
            <div className="mini-profile-meta">
              <div className="mini-profile-name">{state.profile.username}</div>
              <div className="mini-profile-xp">Lv.{1 + Math.floor(state.profile.xp / 250)} • {state.profile.xp} XP</div>
            </div>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-btn" aria-label="Open menu" onClick={() => setSidebarOpen((v) => !v)}>
              <Icon name={sidebarOpen ? 'close' : 'menu'} size={20} />
            </button>
            <div className="search-box">
              <Icon name="search" size={16} />
              <input
                type="text"
                aria-label="Search games"
                placeholder="Search 21 games (Snake, Chess, 2048...)"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeGameId || activePage !== 'all-games') {
                    setActiveGameId(null);
                    setActivePage('all-games');
                  }
                }}
              />
            </div>
          </div>

          <div className="topbar-right">
            <button
              className={`icon-pill ${state.settings.soundEnabled ? 'active-on' : ''}`}
              onClick={() => updateSettings({ soundEnabled: !state.settings.soundEnabled })}
              aria-label="Toggle SFX"
            >
              <Icon name={state.settings.soundEnabled ? 'volume' : 'volume-off'} size={16} />
              <span>SFX</span>
            </button>
            <button
              className={`icon-pill ${state.settings.musicEnabled ? 'active-on' : ''}`}
              onClick={() => updateSettings({ musicEnabled: !state.settings.musicEnabled })}
              aria-label="Toggle Music"
            >
              <Icon name="music" size={16} />
              <span>Music</span>
            </button>
          </div>
        </header>

        <main className="page-content">
          {activeGameId ? (
            <GameRouter gameId={activeGameId} onBack={() => setActiveGameId(null)} />
          ) : (
            <>
              {activePage === 'home' && (
                <HomePage onPlay={playGame} onNavigate={navigate} onSelectCategory={openCategory} />
              )}
              {activePage === 'all-games' && (
                <AllGamesPage onPlay={playGame} initialCategory={selectedCategory} searchQuery={searchQuery} />
              )}
              {activePage === 'categories' && <CategoriesPage onPlay={playGame} />}
              {activePage === 'daily' && <DailyChallengesPage onPlay={playGame} />}
              {activePage === 'leaderboards' && <LeaderboardsPage onPlay={playGame} />}
              {activePage === 'achievements' && <AchievementsPage />}
              {activePage === 'profile' && <ProfilePage onPlay={playGame} />}
              {activePage === 'settings' && <SettingsPage />}
            </>
          )}
        </main>
      </div>

      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast-item">
            <span style={{ fontSize: '1.3rem' }}>{t.icon}</span>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.88rem', color: 'var(--neon-cyan)' }}>{t.title}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{t.message}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ArcadeProvider>
      <ArcadeShell />
    </ArcadeProvider>
  );
}
