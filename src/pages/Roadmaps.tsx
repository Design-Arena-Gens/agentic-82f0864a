import React, { useState } from 'react';
import { DataStore, Roadmap } from '../state/DataStore';
import { useSession } from '../state/SessionContext';
import { Link } from 'react-router-dom';

const Roadmaps: React.FC = () => {
  const { session } = useSession();
  const user = session.user!;
  const [title, setTitle] = useState('My Learning Path');
  const [description, setDescription] = useState('A curated sequence to master skills.');
  const [items, setItems] = useState<Roadmap[]>(DataStore.listRoadmapsByUser(user.id));

  const create = () => {
    const rm = DataStore.createRoadmap(user.id, title, description);
    setItems(DataStore.listRoadmapsByUser(user.id));
  };

  return (
    <div className="grid gap-6">
      <section className="card">
        <h2 className="text-lg mb-2">Create Roadmap</h2>
        <div className="grid md:grid-cols-3 gap-3">
          <input className="input" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Title" />
          <input className="input md:col-span-2" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description" />
        </div>
        <div className="mt-3">
          <button className="button" onClick={create}>Create</button>
          <button className="button ml-2" onClick={() => { DataStore.createStarterRoadmap(user.id); setItems(DataStore.listRoadmapsByUser(user.id)); }}>Clone Starter</button>
        </div>
      </section>

      <section className="card">
        <h2 className="text-lg mb-2">Your Roadmaps</h2>
        {items.length === 0 ? (
          <div className="text-sm text-gray-400">No roadmaps yet.</div>
        ) : (
          <div className="grid gap-3">
            {items.map(rm => {
              const prog = DataStore.computeProgress(rm);
              return (
                <div key={rm.id} className="p-3 rounded-md bg-surface-700 border border-neon-blue/30">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium truncate">{rm.title}</div>
                      <div className="text-xs text-gray-400 truncate">{rm.description}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-sm text-neon-blue w-12 text-right">{prog.percent}%</div>
                      <Link to={`/roadmaps/${rm.id}`} className="button">Open</Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default Roadmaps;
