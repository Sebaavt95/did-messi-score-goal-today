import { useQuery } from '@tanstack/react-query';
import { fetchToday } from '../api/goals.js';
import MatchCard from '../components/MatchCard.jsx';

/** Format today's date in Spanish: "martes, 24 de junio" */
function formatDateSpanish() {
  return new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

/** Return today's MM-DD in the user's local timezone. */
function localTodayMMDD() {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${mm}-${dd}`;
}

function SkeletonCard() {
  return (
    <div
      className="skeleton"
      style={{ height: '108px', marginBottom: '12px' }}
      aria-hidden="true"
    />
  );
}

function GoalHero({ count }) {
  return (
    <div className="today-hero today-hero--yes">
      <span className="today-hero__ball">⚽</span>
      <p className="today-hero__number">{count}</p>
      <p className="today-hero__label">
        {count === 1
          ? 'gol convertido hoy en la historia'
          : 'goles convertidos hoy en la historia'}
      </p>
    </div>
  );
}

function NoGoalHero() {
  return (
    <div className="today-hero today-hero--no">
      <span className="today-hero__ball">🥅</span>
      <p className="today-hero__no-label">Ningún gol en esta fecha</p>
      <p className="today-hero__no-sub">
        Al menos en toda la historia registrada.
      </p>
    </div>
  );
}

export default function TodayPage() {
  const todayMMDD = localTodayMMDD();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['today', todayMMDD],
    queryFn: () => fetchToday(todayMMDD),
  });

  const dateStr = formatDateSpanish();
  const capitalizedDate = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);

  return (
    <section>
      <div className="today-header">
        <p className="today-date">{capitalizedDate}</p>
        <h1 className="today-title">¿Messi convirtió un gol hoy?</h1>
      </div>

      {isLoading && (
        <div className="today-loading">
          <div
            className="skeleton"
            style={{
              height: '160px',
              borderRadius: '16px',
              marginBottom: '24px',
            }}
          />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {isError && (
        <div className="error-box" role="alert">
          No se pudo cargar la información. {error.message}
        </div>
      )}

      {data && (
        <>
          {data.count > 0 ? <GoalHero count={data.count} /> : <NoGoalHero />}

          {data.count > 0 && (
            <div className="today-matches">
              <p className="today-matches__label">Partidos en los que anotó</p>
              {(data.matches ?? []).map(match => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
