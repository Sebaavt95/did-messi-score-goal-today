import { createBrowserRouter } from 'react-router-dom';
import App from '../App.jsx';
import TodayPage from '../pages/TodayPage.jsx';
import CalendarPage from '../pages/CalendarPage.jsx';
import StatsPage from '../pages/StatsPage.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <TodayPage /> },
      { path: 'calendar', element: <CalendarPage /> },
      { path: 'stats', element: <StatsPage /> },
    ],
  },
]);

export default router;
