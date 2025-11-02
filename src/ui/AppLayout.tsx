import React from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useSession } from '../state/SessionContext';
import { LogOut, Sparkles, BookOpen, ListChecks, Trophy, Settings as SettingsIcon } from 'lucide-react';

const AppLayout: React.FC = () => {
  const { session, signOut } = useSession();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!session.user) navigate('/auth');
  }, [session.user, navigate]);

  if (!session.user) return null;

  return (
    <div className="min-h-screen grid grid-rows-[auto,1fr]">
      <header className="border-b border-neon-blue/30 bg-surface-800/60 backdrop-blur">
        <div className="max-w-6xl mx-auto flex items-center gap-6 p-4">
          <Link to="/" className="flex items-center gap-2">
            <Sparkles className="text-neon-blue" />
            <span className="font-pixel text-neon-blue neon-text">AI Tutor</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <NavLink to="/" className={({isActive}) => `hover:text-neon-blue ${isActive ? 'text-neon-blue' : 'text-gray-300'}`}>Dashboard</NavLink>
            <NavLink to="/roadmaps" className={({isActive}) => `hover:text-neon-blue ${isActive ? 'text-neon-blue' : 'text-gray-300'}`}>Roadmaps</NavLink>
            <NavLink to="/practice" className={({isActive}) => `hover:text-neon-blue ${isActive ? 'text-neon-blue' : 'text-gray-300'}`}>Practice</NavLink>
            <NavLink to="/leaderboard" className={({isActive}) => `hover:text-neon-blue ${isActive ? 'text-neon-blue' : 'text-gray-300'}`}>Leaderboard</NavLink>
            <NavLink to="/settings" className={({isActive}) => `hover:text-neon-blue ${isActive ? 'text-neon-blue' : 'text-gray-300'}`}>Settings</NavLink>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-sm text-gray-300">{session.user.displayName}</span>
            <button className="button flex items-center gap-1" onClick={signOut}>
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-6xl mx-auto w-full p-4">
        <Outlet />
      </main>
      <footer className="border-t border-neon-purple/30 p-4 text-center text-xs text-gray-400">
        <div className="flex gap-4 justify-center">
          <span className="flex items-center gap-1"><BookOpen size={14}/> Roadmaps</span>
          <span className="flex items-center gap-1"><ListChecks size={14}/> Practice</span>
          <span className="flex items-center gap-1"><Trophy size={14}/> Leaderboards</span>
          <span className="flex items-center gap-1"><SettingsIcon size={14}/> Settings</span>
        </div>
      </footer>
    </div>
  );
};

export default AppLayout;
