import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DayPicker } from 'react-day-picker';
import { es } from 'react-day-picker/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import 'react-day-picker/style.css';
import { fetchAllDates, fetchToday } from '../api/goals.js';
import MatchCard from '../components/MatchCard.jsx';

/** Convert a Date to the MM-DD string expected by the API */
function toMMDD(date) {
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${mm}-${dd}`;
}

/** "24 de junio" → capitalize first letter */
function formatSelectedDate(date) {
  const str = date.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Convert an array of MM-DD strings to Date objects in the leap year 2024,
 * so react-day-picker can highlight the correct dates.
 */
function mmddToDates(mmddList = []) {
  return mmddList.map(str => {
    const [month, day] = str.split('-').map(Number);
    return new Date(2024, month - 1, day);
  });
}

// Use a leap year so Feb 29 is a valid date
const LEAP_YEAR = 2024;

export default function CalendarPage() {
  // Today in user's local timezone, projected onto the leap year
  const now = new Date();
  const todayInLeapYear = new Date(LEAP_YEAR, now.getMonth(), now.getDate());

  const [selected, setSelected] = useState(todayInLeapYear);

  // Fetch ALL unique MM-DD where Messi has ever scored (any year)
  const { data: datesData } = useQuery({
    queryKey: ['all-dates'],
    queryFn: fetchAllDates,
  });

  const datesWithGoals = useMemo(
    () => mmddToDates(datesData?.dates),
    [datesData?.dates]
  );

  // When a day is selected, fetch goals for that MM-DD across all years
  const mmdd = selected ? toMMDD(selected) : null;

  const {
    data: dayData,
    isLoading: dayLoading,
    isError: dayError,
    error: dayErrorMsg,
  } = useQuery({
    queryKey: ['today', mmdd],
    queryFn: () => fetchToday(mmdd),
    enabled: !!mmdd,
  });

  return (
    <section>
      <div className="cal-header">
        <h1 className="cal-title">Calendario</h1>
        <p className="cal-subtitle">Cada día en que Messi marcó, en toda su carrera</p>
      </div>

      <div className="cal-picker-wrap">
        <DayPicker
          mode="single"
          selected={selected}
          onSelect={setSelected}
          locale={es}
          defaultMonth={todayInLeapYear}
          startMonth={new Date(LEAP_YEAR, 0, 1)}
          endMonth={new Date(LEAP_YEAR, 11, 31)}
          formatters={{
            formatCaption: date => {
              const month = date.toLocaleDateString('es-ES', { month: 'long' });
              return month.charAt(0).toUpperCase() + month.slice(1);
            },
          }}
          modifiers={{ hasGoal: datesWithGoals }}
          modifiersClassNames={{ hasGoal: 'day-has-goal' }}
          components={{
            Chevron: ({ orientation, size }) => {
              const Comp = orientation === 'left' ? ChevronLeft : ChevronRight;
              return <Comp size={size || 20} strokeWidth={1.75} aria-hidden />;
            },
          }}
        />
      </div>

      {selected && (
        <div className="cal-results">
          <div className="cal-results__header">
            <span className="cal-results__date">{formatSelectedDate(selected)}</span>
            {dayData && (
              <span className={`cal-results__badge ${dayData.count > 0 ? 'cal-results__badge--goal' : 'cal-results__badge--empty'}`}>
                {dayData.count > 0
                  ? `${dayData.count} ${dayData.count === 1 ? 'gol' : 'goles'}`
                  : 'Sin goles'}
              </span>
            )}
          </div>

          {dayLoading && (
            <div className="skeleton" style={{ height: '80px', borderRadius: '8px' }} aria-hidden="true" />
          )}

          {dayError && (
            <div className="error-box" role="alert">
              No se pudo cargar la información. {dayErrorMsg.message}
            </div>
          )}

          {dayData && dayData.count > 0 && (
            <div className="cal-matches">
              {(dayData.matches ?? []).map(match => (
                <MatchCard key={match.id} match={match} />
              ))}
            </div>
          )}

          {dayData && dayData.count === 0 && (
            <div className="cal-empty">
              <span className="cal-empty__icon">🥅</span>
              <p className="cal-empty__text">Sin registro de goles en esta fecha</p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
