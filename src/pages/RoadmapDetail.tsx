import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { DataStore, Difficulty, Roadmap, RoadmapStep, StepType } from '../state/DataStore';
import { useSession } from '../state/SessionContext';

const RoadmapDetail: React.FC = () => {
  const { id } = useParams();
  const { session } = useSession();
  const [roadmap, setRoadmap] = useState<Roadmap | null>(id ? DataStore.getRoadmap(id) : null);

  const [title, setTitle] = useState('Watch: Algorithms Overview');
  const [type, setType] = useState<StepType>('video');
  const [videoMinutes, setVideoMinutes] = useState(10);
  const [readingMinutes, setReadingMinutes] = useState(5);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');

  if (!roadmap) return <div className="card">Not found</div>;

  const addStep = () => {
    DataStore.addStep(roadmap.id, {
      title,
      type,
      videoMinutes: type === 'video' ? videoMinutes : undefined,
      readingMinutes: type === 'reading' ? readingMinutes : undefined,
      challengeDifficulty: type === 'challenge' ? difficulty : undefined,
    });
    setRoadmap(DataStore.getRoadmap(roadmap.id));
  };

  const toggle = (s: RoadmapStep, checked: boolean) => {
    DataStore.toggleStep(roadmap.id, s.id, checked);
    setRoadmap(DataStore.getRoadmap(roadmap.id));
  };

  const prog = DataStore.computeProgress(roadmap);

  return (
    <div className="grid gap-6">
      <section className="card">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg">{roadmap.title}</h2>
            <div className="text-xs text-gray-400">{roadmap.description}</div>
          </div>
          <div className="text-neon-blue">Progress: {prog.percent}%</div>
        </div>
      </section>

      <section className="card">
        <h3 className="text-md mb-2">Add Step</h3>
        <div className="grid md:grid-cols-5 gap-3">
          <input className="input md:col-span-2" placeholder="Step title" value={title} onChange={e=>setTitle(e.target.value)} />
          <select className="input" value={type} onChange={e=>setType(e.target.value as StepType)}>
            <option value="video">Video</option>
            <option value="reading">Reading</option>
            <option value="challenge">Coding Challenge</option>
          </select>
          {type === 'video' && <input className="input" type="number" min={1} value={videoMinutes} onChange={e=>setVideoMinutes(parseInt(e.target.value||'1'))} placeholder="Minutes" />}
          {type === 'reading' && <input className="input" type="number" min={1} value={readingMinutes} onChange={e=>setReadingMinutes(parseInt(e.target.value||'1'))} placeholder="Minutes" />}
          {type === 'challenge' && (
            <select className="input" value={difficulty} onChange={e=>setDifficulty(e.target.value as Difficulty)}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          )}
        </div>
        <div className="mt-3"><button className="button" onClick={addStep}>Add Step</button></div>
      </section>

      <section className="card">
        <h3 className="text-md mb-2">Steps</h3>
        {roadmap.steps.length === 0 ? (
          <div className="text-sm text-gray-400">No steps yet.</div>
        ) : (
          <div className="grid gap-2">
            {roadmap.steps.map(s => (
              <label key={s.id} className="flex items-center gap-3 p-2 rounded-md bg-surface-700 border border-neon-blue/30">
                <input type="checkbox" checked={s.completed} onChange={e=>toggle(s, e.target.checked)} />
                <div className="flex-1">
                  <div className="font-medium">{s.title}</div>
                  <div className="text-xs text-gray-400">
                    {s.type === 'video' && `${s.videoMinutes || 0} min video`}
                    {s.type === 'reading' && `${s.readingMinutes || 0} min reading`}
                    {s.type === 'challenge' && `${s.challengeDifficulty || 'easy'} challenge`}
                  </div>
                </div>
              </label>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default RoadmapDetail;
