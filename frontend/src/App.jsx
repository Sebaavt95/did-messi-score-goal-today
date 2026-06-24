import { Outlet } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';

export default function App() {
  const year = new Date().getFullYear();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <NavBar />
      <main style={{ flex: 1 }}>
        <div className="container" style={{ paddingTop: '24px', paddingBottom: '80px' }}>
          <Outlet />
        </div>
      </main>
      <footer className="app-footer">
        © {year} — Sebaavt95
      </footer>
    </div>
  );
}
