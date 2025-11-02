export type StepType = 'video' | 'reading' | 'challenge';
export type Difficulty = 'easy' | 'medium' | 'hard';

export type RoadmapStep = {
  id: string;
  title: string;
  type: StepType;
  videoMinutes?: number;
  readingMinutes?: number;
  challengeDifficulty?: Difficulty;
  completed: boolean;
};

export type Roadmap = {
  id: string;
  title: string;
  description: string;
  ownerUserId: string;
  steps: RoadmapStep[];
  createdAt: number;
};

export type PracticeQuestion = {
  id: string;
  title: string;
  prompt: string;
  choices: string[];
  answerIndex: number;
  expectedTimeComplexity?: string[]; // multiple acceptable answers, e.g., ['O(n log n)']
  expectedSpaceComplexity?: string[];
};

export type Solve = {
  questionId: string;
  solvedAt: number;
  timeComplexity?: string;
  spaceComplexity?: string;
  pointsAwarded: number;
};

export type Profile = {
  userId: string;
  xp: number;
  streakDays: number;
  lastSolveDate: string | null; // yyyy-MM-dd
  achievements: string[];
};

const DB_KEY = 'ai-tutor/db-v1';

export type Database = {
  roadmaps: Record<string, Roadmap>;
  userRoadmapIds: Record<string, string[]>; // by userId
  profiles: Record<string, Profile>;
  solves: Record<string, Solve[]>; // by userId
  leaderboard: { userId: string; displayName: string; xp: number }[];
};

function loadDb(): Database {
  const raw = localStorage.getItem(DB_KEY);
  if (raw) return JSON.parse(raw);
  const demo: Database = {
    roadmaps: {},
    userRoadmapIds: {},
    profiles: {},
    solves: {},
    leaderboard: [
      { userId: 'demo1', displayName: 'Ada', xp: 2800 },
      { userId: 'demo2', displayName: 'Alan', xp: 2200 },
      { userId: 'demo3', displayName: 'Grace', xp: 1800 },
    ],
  };
  localStorage.setItem(DB_KEY, JSON.stringify(demo));
  return demo;
}

function saveDb(db: Database) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function generateId(prefix = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36)}`;
}

export const DataStore = {
  getDB: loadDb,
  saveDB: saveDb,
  createStarterRoadmap(userId: string): Roadmap {
    const id = generateId('rm');
    const roadmap: Roadmap = {
      id,
      title: 'Starter: Data Structures',
      description: 'A quick tour across arrays, stacks, queues, and graphs.',
      ownerUserId: userId,
      createdAt: Date.now(),
      steps: [
        { id: generateId('st'), title: 'Arrays 101 (video)', type: 'video', videoMinutes: 12, completed: false },
        { id: generateId('st'), title: 'Stacks & Queues (reading)', type: 'reading', readingMinutes: 15, completed: false },
        { id: generateId('st'), title: 'Implement Stack via Array', type: 'challenge', challengeDifficulty: 'easy', completed: false },
        { id: generateId('st'), title: 'Graphs Overview (video)', type: 'video', videoMinutes: 18, completed: false },
        { id: generateId('st'), title: 'BFS vs DFS', type: 'reading', readingMinutes: 10, completed: false },
        { id: generateId('st'), title: 'Binary Tree Traversals', type: 'challenge', challengeDifficulty: 'medium', completed: false },
      ]
    };
    const db = loadDb();
    db.roadmaps[id] = roadmap;
    db.userRoadmapIds[userId] = [...(db.userRoadmapIds[userId] || []), id];
    saveDb(db);
    return roadmap;
  },
  ensureProfile(userId: string, displayName: string): Profile {
    const db = loadDb();
    if (!db.profiles[userId]) {
      db.profiles[userId] = { userId, xp: 0, streakDays: 0, lastSolveDate: null, achievements: [] };
      saveDb(db);
    }
    // ensure on leaderboard
    if (!db.leaderboard.find(l => l.userId === userId)) {
      db.leaderboard.push({ userId, displayName, xp: db.profiles[userId].xp });
      saveDb(db);
    }
    return db.profiles[userId];
  },
  listRoadmapsByUser(userId: string): Roadmap[] {
    const db = loadDb();
    const ids = db.userRoadmapIds[userId] || [];
    return ids.map(id => db.roadmaps[id]).filter(Boolean);
  },
  createRoadmap(userId: string, title: string, description: string): Roadmap {
    const db = loadDb();
    const id = generateId('rm');
    const roadmap: Roadmap = { id, title, description, ownerUserId: userId, steps: [], createdAt: Date.now() };
    db.roadmaps[id] = roadmap;
    db.userRoadmapIds[userId] = [...(db.userRoadmapIds[userId] || []), id];
    saveDb(db);
    return roadmap;
  },
  cloneRoadmap(userId: string, roadmapId: string): Roadmap | null {
    const db = loadDb();
    const src = db.roadmaps[roadmapId];
    if (!src) return null;
    const id = generateId('rm');
    const copy: Roadmap = {
      ...src,
      id,
      ownerUserId: userId,
      title: `${src.title} (Clone)`,
      createdAt: Date.now()
    };
    db.roadmaps[id] = copy;
    db.userRoadmapIds[userId] = [...(db.userRoadmapIds[userId] || []), id];
    saveDb(db);
    return copy;
  },
  getRoadmap(id: string): Roadmap | null {
    const db = loadDb();
    return db.roadmaps[id] || null;
  },
  updateRoadmap(roadmap: Roadmap) {
    const db = loadDb();
    db.roadmaps[roadmap.id] = roadmap;
    saveDb(db);
  },
  addStep(roadmapId: string, step: Omit<RoadmapStep, 'id' | 'completed'>) {
    const db = loadDb();
    const rm = db.roadmaps[roadmapId];
    if (!rm) return;
    rm.steps.push({ ...step, id: generateId('st'), completed: false });
    saveDb(db);
  },
  toggleStep(roadmapId: string, stepId: string, completed: boolean) {
    const db = loadDb();
    const rm = db.roadmaps[roadmapId];
    if (!rm) return;
    rm.steps = rm.steps.map(s => (s.id === stepId ? { ...s, completed } : s));
    saveDb(db);
  },
  computeProgress(rm: Roadmap): { completedWeight: number; totalWeight: number; percent: number } {
    let total = 0;
    let done = 0;
    for (const s of rm.steps) {
      let w = 1;
      if (s.type === 'video') w = Math.max(1, s.videoMinutes || 1);
      if (s.type === 'reading') w = Math.max(1, s.readingMinutes || 1) * 0.5;
      if (s.type === 'challenge') {
        const d = s.challengeDifficulty || 'easy';
        w = d === 'easy' ? 3 : d === 'medium' ? 6 : 9;
      }
      total += w;
      if (s.completed) done += w;
    }
    return { completedWeight: done, totalWeight: total, percent: total ? Math.round((done / total) * 100) : 0 };
  },
  listQuestions(): PracticeQuestion[] {
    return [
      {
        id: 'q1',
        title: 'Two Sum',
        prompt: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
        choices: ['Use nested loops', 'Use a hash map', 'Sort and two pointers', 'Brute force with recursion'],
        answerIndex: 1,
        expectedTimeComplexity: ['O(n)'],
        expectedSpaceComplexity: ['O(n)']
      },
      {
        id: 'q2',
        title: 'Merge Intervals',
        prompt: 'Given an array of intervals, merge all overlapping intervals.',
        choices: ['Sort by start and merge', 'Use BFS', 'Use stack of indices only', 'Randomized approach'],
        answerIndex: 0,
        expectedTimeComplexity: ['O(n log n)'],
        expectedSpaceComplexity: ['O(n)', 'O(1)']
      },
      {
        id: 'q3',
        title: 'Binary Search',
        prompt: 'Implement binary search on a sorted array.',
        choices: ['Linear scan', 'Binary search', 'Hashing by value', 'Divide and conquer with merge'],
        answerIndex: 1,
        expectedTimeComplexity: ['O(log n)'],
        expectedSpaceComplexity: ['O(1)']
      }
    ];
  },
  submitSolve(userId: string, displayName: string, questionId: string, selectedIndex: number, timeC?: string, spaceC?: string): Solve {
    const db = loadDb();
    const questions = this.listQuestions();
    const q = questions.find(q => q.id === questionId)!;
    let points = 100; // base
    if (selectedIndex === q.answerIndex) points += 50; // correctness bonus
    const tOk = timeC && q.expectedTimeComplexity?.includes(timeC);
    const sOk = spaceC && q.expectedSpaceComplexity?.includes(spaceC);
    if (tOk) points += 25;
    if (sOk) points += 25;

    const today = new Date();
    const yyyyMmDd = today.toISOString().slice(0, 10);

    const profile = this.ensureProfile(userId, displayName);
    // streak logic
    if (profile.lastSolveDate) {
      const last = new Date(profile.lastSolveDate);
      const diffDays = Math.floor((today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) profile.streakDays += 1;
      else if (diffDays > 1) profile.streakDays = 1;
    } else {
      profile.streakDays = 1;
    }
    profile.lastSolveDate = yyyyMmDd;
    profile.xp += points;
    if (!profile.achievements.includes('first-solve')) profile.achievements.push('first-solve');
    if (profile.streakDays >= 3 && !profile.achievements.includes('streak-3')) profile.achievements.push('streak-3');

    db.profiles[userId] = profile;
    db.leaderboard = db.leaderboard
      .map(row => (row.userId === userId ? { ...row, xp: profile.xp } : row))
      .sort((a, b) => b.xp - a.xp);

    const s: Solve = { questionId, solvedAt: Date.now(), timeComplexity: timeC, spaceComplexity: spaceC, pointsAwarded: points };
    db.solves[userId] = [...(db.solves[userId] || []), s];
    saveDb(db);
    return s;
  },
  getProfile(userId: string): Profile | null {
    const db = loadDb();
    return db.profiles[userId] || null;
  },
  getLeaderboard(): { userId: string; displayName: string; xp: number }[] {
    const db = loadDb();
    return db.leaderboard.slice(0, 50);
  },
};
