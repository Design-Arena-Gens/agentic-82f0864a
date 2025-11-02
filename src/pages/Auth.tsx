import React, { useState } from 'react';
import { useSession } from '../state/SessionContext';
import { Sparkles, Mail, User, ShieldCheck, LogIn } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Auth: React.FC = () => {
  const { session, signInAnon, signInEmail, signInGoogle } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  React.useEffect(() => {
    if (session.user) navigate('/');
  }, [session.user, navigate]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await signInEmail(email, password);
    } catch (e: any) {
      setError(e.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-grid p-4">
      <div className="max-w-md w-full card">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="text-neon-blue" />
          <h1 className="font-pixel text-neon-blue neon-text">AI Tutor</h1>
        </div>
        <p className="text-gray-300 mb-6">Learn with curated roadmaps, mini-lessons, and competitive practice. Choose how to get started:</p>

        <div className="grid gap-3">
          <button className="button w-full flex items-center justify-center gap-2" onClick={signInAnon}>
            <User size={16}/> Continue as Guest
          </button>
          <button className="button w-full flex items-center justify-center gap-2" onClick={signInGoogle}>
            <LogIn size={16}/> Sign in with Google
          </button>
          <div className="border-t border-neon-purple/20 my-2" />
          <form onSubmit={handleEmailSignIn} className="grid gap-2">
            <label className="text-sm text-gray-300">Email</label>
            <input className="input" type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
            <label className="text-sm text-gray-300">Password</label>
            <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
            {error && <div className="text-red-400 text-sm">{error}</div>}
            <button className="button mt-2 flex items-center gap-2 justify-center" disabled={loading}>
              <Mail size={16}/> {loading ? 'Signing in?' : 'Sign in with Email'}
            </button>
          </form>
        </div>

        <p className="text-xs text-gray-500 mt-6 flex items-center gap-2"><ShieldCheck size={14}/> Demo auth only. For Google OAuth, set env vars.</p>
        <div className="mt-4 text-xs text-gray-400 text-center">
          <Link to="https://github.com" target="_blank" className="underline">Terms</Link> ? <Link to="https://github.com" target="_blank" className="underline">Privacy</Link>
        </div>
      </div>
    </div>
  );
};

export default Auth;
