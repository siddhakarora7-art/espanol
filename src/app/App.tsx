import { MotionConfig } from 'motion/react-sync';
import { createHashRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { Course } from '../features/course/Course.tsx';
import { Day } from '../features/day/Day.tsx';
import { Today } from '../features/home/Today.tsx';
import { Lesson } from '../features/lesson/Lesson.tsx';
import { Drill } from '../features/practice/Drill.tsx';
import { Practice } from '../features/practice/Practice.tsx';
import { ReviewPage } from '../features/practice/ReviewPage.tsx';
import { Studio } from '../features/practice/Studio.tsx';
import { WordList } from '../features/practice/WordList.tsx';
import { ProgressPage } from '../features/progress/Progress.tsx';
import { Settings } from '../features/settings/Settings.tsx';
import { Welcome } from '../features/welcome/Welcome.tsx';
import { useAppearance, useAutoDownload, usePreferences } from './hooks.ts';
import { Layout } from './Layout.tsx';
import { Broken, NotFound } from './Problems.tsx';

const Waiting = () => <p className="p-8 text-soft">Loading</p>;

// Addresses live after the #, so a refresh or a shared link works on GitHub Pages.
const router = createHashRouter([
  { path: '/welcome/:step?', element: <Welcome />, errorElement: <Broken /> },
  { path: '/day/:day/lesson', element: <Lesson />, errorElement: <Broken /> },
  { path: '/review/:concept?', element: <ReviewPage />, errorElement: <Broken /> },
  { path: '/drill/:type', element: <Drill />, errorElement: <Broken /> },
  // The world is loaded when you first go there.
  { path: '/talk/:talk', lazy: async () => ({ Component: (await import('../features/world/TalkPage.tsx')).TalkPage }), errorElement: <Broken />, HydrateFallback: Waiting },
  { path: '/place/:scene', lazy: async () => ({ Component: (await import('../features/world/ScenePage.tsx')).ScenePage }), errorElement: <Broken />, HydrateFallback: Waiting },
  {
    element: <Layout />,
    errorElement: <Broken />,
    children: [
      {
        // Problems on one page keep the navigation on screen.
        errorElement: <Broken />,
        children: [
          { path: '/', element: <Today /> },
          { path: '/course', element: <Course /> },
          { path: '/day/:day', element: <Day /> },
          { path: '/world', lazy: async () => ({ Component: (await import('../features/world/World.tsx')).World }), HydrateFallback: Waiting },
          { path: '/world/cards/:topic?', lazy: async () => ({ Component: (await import('../features/world/Cards.tsx')).Cards }), HydrateFallback: Waiting },
          { path: '/world/:country', lazy: async () => ({ Component: (await import('../features/world/CountryPage.tsx')).CountryPage }), HydrateFallback: Waiting },
          { path: '/practice', element: <Practice /> },
          { path: '/practice/lab/:tool?', lazy: async () => ({ Component: (await import('../features/lab/Lab.tsx')).Lab }), HydrateFallback: Waiting },
          { path: '/practice/speaking', element: <Studio /> },
          { path: '/practice/words', element: <WordList /> },
          { path: '/progress', element: <ProgressPage /> },
          { path: '/settings/:section?', element: <Settings /> },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
]);

export function App() {
  useAppearance();
  useAutoDownload();
  const { motion } = usePreferences();
  return (
    <MotionConfig reducedMotion={motion === 'reduce' ? 'always' : 'user'}>
      <RouterProvider router={router} />
    </MotionConfig>
  );
}
