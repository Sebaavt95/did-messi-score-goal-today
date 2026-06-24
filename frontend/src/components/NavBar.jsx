import { NavLink } from 'react-router-dom';
import { CalendarDays, Calendar, BarChart2 } from 'lucide-react';

const navLinks = [
  { to: '/', label: 'Hoy', Icon: Calendar },
  { to: '/calendar', label: 'Calendario', Icon: CalendarDays },
  { to: '/stats', label: 'Estadísticas', Icon: BarChart2 },
];

export default function NavBar() {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {navLinks.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              isActive ? 'nav-item nav-item--active' : 'nav-item'
            }
          >
            {({ isActive }) => (
              <>
                <span className="nav-icon-wrap">
                  <Icon
                    size={isActive ? 22 : 21}
                    strokeWidth={isActive ? 2.25 : 1.6}
                  />
                </span>
                <span className="nav-label">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
