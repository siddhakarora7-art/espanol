import { MotionConfig } from 'motion/react-sync';
import { createHashRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { Course } from '../features/course/Course.tsx';
import { Day } from '../features/day/Day.tsx';
import { Today } from '../features/home/Today.tsx';
import { Lesson } from '../features/lesson/Lesson.tsx';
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

// Addresses live after the #, so a refresh or a shared link works on GitHub Pages.
const router = createHashRouter([
  { path: '/welcome/:step?', element: <Welcome />, errorElement: <Broken /> },
  { path: '/day/:day/lesson', element: <Lesson />, errorElement: <Broken /> },
  { path: '/review/:concept?', element: <ReviewPage />, errorElement: <Broken /> },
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
          { path: '/practice', element: <Practice /> },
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
