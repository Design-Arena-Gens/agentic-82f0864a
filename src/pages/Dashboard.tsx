import React from 'react';
import { useSession } from '../state/SessionContext';
import { DataStore } from '../state/DataStore';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const { session } = useSession();
  const user = session.user!;
  const profile = DataStore.ensureProfile(user.id, user.displayName);
  const roadmaps = DataStore.listRoadmapsByUser(user.id);

  return (
    <div className="grid gap-6">
      <section className="card">
        <h2 className="text-lg mb-2 neon-text">Welcome, {user.displayName}!</h2>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="p-3 rounded-md bg-surface-700 border border-neon-blue/30">
            <div className="text-2xl font-bold text-neon-blue">{profile.xp}</div>
            <div className="text-xs text-gray-400">Total XP</div>
          </div>
          <div className="p-3 rounded-md bg-surface-700 border border-neon-blue/30">
            <div className="text-2xl font-bold text-neon-blue">{profile.streakDays}??</div>
            <div className="text-xs text-gray-400">Day Streak</div>
          </div>
          <div className="p-3 rounded-md bg-surface-700 border border-neon-blue/30">
            <div className="text-2xl font-bold text-neon-blue">{roadmaps.length}</div>
            <div className="text-xs text-gray-400">Your Roadmaps</div>
          </div>
        </div>
      </section>

      <section className="card">
        <h3 className="text-md mb-2">Quick Actions</h3>
        <div className="flex gap-3">
          <Link to="/practice" className="button">Solve Daily Question</Link>
          <Link to="/roadmaps" className="button">View Roadmaps</Link>
          <Link to="/leaderboard" className="button">See Leaderboard</Link>
        </div>
      </section>

      <section className="card">
        <h3 className="text-md mb-2">Recent Roadmaps</h3>
        {roadmaps.length === 0 && <div className="text-sm text-gray-400">No roadmaps yet. Create your first one!</div>}
        <div className="grid gap-3">
          {roadmaps.slice(0,3).map(rm => {
            const prog = DataStore.computeProgress(rm);
            return (
              <Link key={rm.id} to={`/roadmaps/${rm.id}`} className="block p-3 rounded-md bg-surface-700 border border-neon-purple/30">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{rm.title}</div>
                    <div className="text-xs text-gray-400">{rm.description}</div>
                  </div>
                  <div className="text-sm text-neon-blue">{prog.percent}%</div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
