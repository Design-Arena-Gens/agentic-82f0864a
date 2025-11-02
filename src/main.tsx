import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import './styles.css';
import AppLayout from './ui/AppLayout';
import Dashboard from './pages/Dashboard';
import Roadmaps from './pages/Roadmaps';
import RoadmapDetail from './pages/RoadmapDetail';
import Practice from './pages/Practice';
import Leaderboard from './pages/Leaderboard';
import Auth from './pages/Auth';
import Settings from './pages/Settings';
import { SessionProvider } from './state/SessionContext';

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'roadmaps', element: <Roadmaps /> },
      { path: 'roadmaps/:id', element: <RoadmapDetail /> },
      { path: 'practice', element: <Practice /> },
      { path: 'leaderboard', element: <Leaderboard /> },
      { path: 'settings', element: <Settings /> },
    ],
  },
  { path: '/auth', element: <Auth /> },
]);

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SessionProvider>
      <RouterProvider router={router} />
    </SessionProvider>
  </React.StrictMode>
);
