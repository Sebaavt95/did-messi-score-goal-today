import { useQuery } from '@tanstack/react-query';
import { fetchStats } from '../api/goals.js';

/** "2005-05-01" → "1 may 2005" */
function formatDate(isoDate) {
  if (!isoDate) return '—';
  const [year, month, day] = isoDate.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function HeroCard({ value }) {
  return (
    <div className="stats-hero">
      <p className="stats-hero__label">Goles en toda la carrera</p>
      <p className="stats-hero__value">{value ?? '—'}</p>
      <p className="stats-hero__sub">en competencia oficial y amistosos</p>
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="stats-card">
      <span className="stats-card__icon">{icon}</span>
      <p className="stats-card__label">{label}</p>
      <p className="stats-card__value">{value ?? '—'}</p>
    </div>
  );
}

export default function StatsPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['stats'],
    queryFn: fetchStats,
  });

  return (
    <section>
      <div className="stats-header">
        <h1 className="stats-title">Estadísticas</h1>
        <p className="stats-subtitle">Carrera completa de Lionel Messi</p>
      </div>

      {isLoading && (
        <div className="stats-loading">
          <div className="skeleton" style={{ height: '148px', borderRadius: '16px', marginBottom: '12px' }} aria-hidden="true" />
          <div className="stats-grid">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton" style={{ height: '100px', borderRadius: '10px' }} aria-hidden="true" />
            ))}
          </div>
        </div>
      )}

      {isError && (
        <div className="error-box" role="alert">
          No se pudo cargar las estadísticas. {error.message}
        </div>
      )}

      {data && (
        <>
          <HeroCard value={data.totalGoals} />
          <div className="stats-grid">
            <StatCard
              icon="⚽"
              label="Partidos con gol"
              value={data.totalMatchesWithGoals}
            />
            <StatCard
              icon="🗓"
              label="Primer gol"
              value={formatDate(data.firstGoalDate)}
            />
            <StatCard
              icon="🏆"
              label="Último gol"
              value={formatDate(data.lastGoalDate)}
            />
          </div>
        </>
      )}
    </section>
  );
}
