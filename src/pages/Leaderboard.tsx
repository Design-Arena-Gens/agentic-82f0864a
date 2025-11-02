import React from 'react';
import { DataStore } from '../state/DataStore';

const Leaderboard: React.FC = () => {
  const rows = DataStore.getLeaderboard();
  return (
    <div className="card">
      <h2 className="text-lg mb-4">Leaderboard</h2>
      <div className="grid gap-2">
        {rows.map((r, idx) => (
          <div key={r.userId} className="flex items-center justify-between p-3 rounded-md bg-surface-700 border border-neon-purple/30">
            <div className="flex items-center gap-3">
              <div className="w-6 text-right text-gray-400">{idx+1}</div>
              <div className="font-medium">{r.displayName}</div>
            </div>
            <div className="text-neon-blue font-bold">{r.xp} XP</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Leaderboard;
