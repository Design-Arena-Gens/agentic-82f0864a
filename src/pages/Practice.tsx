import React, { useMemo, useState } from 'react';
import { DataStore } from '../state/DataStore';
import { useSession } from '../state/SessionContext';

const Practice: React.FC = () => {
  const { session } = useSession();
  const user = session.user!;
  const questions = DataStore.listQuestions();

  const todayIndex = useMemo(() => {
    const today = new Date();
    const day = Math.floor(today.getTime() / (1000 * 60 * 60 * 24));
    return day % questions.length;
  }, [questions.length]);

  const q = questions[todayIndex];

  const [choice, setChoice] = useState<number | null>(null);
  const [timeC, setTimeC] = useState<string>('');
  const [spaceC, setSpaceC] = useState<string>('');
  const [result, setResult] = useState<string | null>(null);

  const submit = () => {
    if (choice === null) return;
    const solve = DataStore.submitSolve(user.id, user.displayName, q.id, choice, timeC || undefined, spaceC || undefined);
    setResult(`+${solve.pointsAwarded} XP awarded!`);
  };

  return (
    <div className="grid gap-6">
      <section className="card">
        <h2 className="text-lg mb-2">Daily Question: {q.title}</h2>
        <p className="text-sm text-gray-300 mb-4">{q.prompt}</p>
        <div className="grid gap-2">
          {q.choices.map((c, idx) => (
            <label key={idx} className={`p-3 rounded-md border cursor-pointer ${choice===idx ? 'border-neon-blue bg-surface-700' : 'border-neon-purple/30 bg-surface-700'}`}>
              <input className="mr-2" type="radio" name="choice" checked={choice===idx} onChange={()=>setChoice(idx)} />
              {c}
            </label>
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-3 mt-4">
          <div>
            <label className="text-xs text-gray-400">Time Complexity (optional)</label>
            <select className="input" value={timeC} onChange={e=>setTimeC(e.target.value)}>
              <option value="">Select?</option>
              <option>O(1)</option>
              <option>O(log n)</option>
              <option>O(n)</option>
              <option>O(n log n)</option>
              <option>O(n^2)</option>
              <option>O(2^n)</option>
              <option>O(n!)</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400">Space Complexity (optional)</label>
            <select className="input" value={spaceC} onChange={e=>setSpaceC(e.target.value)}>
              <option value="">Select?</option>
              <option>O(1)</option>
              <option>O(log n)</option>
              <option>O(n)</option>
              <option>O(n log n)</option>
            </select>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button className="button" onClick={submit}>Submit</button>
          {result && <div className="text-neon-green">{result}</div>}
        </div>
      </section>
    </div>
  );
};

export default Practice;
