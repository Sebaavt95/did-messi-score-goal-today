import { Outlet } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';

export default function App() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <NavBar />
      <main style={{ flex: 1 }}>
          <div className="container" style={{ paddingTop: '24px', paddingBottom: '96px' }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}
