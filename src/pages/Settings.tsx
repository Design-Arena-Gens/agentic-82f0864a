import React from 'react';
import { useSession } from '../state/SessionContext';

const Settings: React.FC = () => {
  const { session } = useSession();
  const u = session.user!;

  return (
    <div className="card">
      <h2 className="text-lg mb-2">Settings</h2>
      <div className="grid gap-2 text-sm">
        <div><span className="text-gray-400">User ID:</span> {u.id}</div>
        <div><span className="text-gray-400">Name:</span> {u.displayName}</div>
        <div><span className="text-gray-400">Provider:</span> {u.authProvider}</div>
      </div>
      <div className="text-xs text-gray-400 mt-4">
        For Google OAuth, set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY at build time.
      </div>
    </div>
  );
};

export default Settings;
