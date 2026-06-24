import { supabase } from '../db/supabase.js';

const COMPETITION_LABELS = {
  PRM: 'National League',
  CUP: 'National Cup',
  EUR: 'European Competition',
  NAM: 'North America League',
  SUP: 'National Supercup',
  IUP: 'International Supercup',
  WCT: 'World Cup for Teams',
  WCP: 'FIFA World Cup',
  FRN: 'International Friendly',
  WCQ: 'World Cup Qualifiers',
  CPA: 'Copa América',
  COC: 'Cup of Champions',
};

function mapCompetition(code) {
  return COMPETITION_LABELS[code] ?? code;
}

/** Extract the base minute number from strings like "17", "90+5", "45+3" */
function minuteToNumber(minute) {
  return parseInt(minute.split('+')[0], 10);
}

/**
 * Returns all matches (with their goals) where Messi scored
 * on the given month-day combination (any year).
 *
 * @param {string} monthDay - Format "MM-DD" e.g. "06-22"
 * @returns {Promise<{ date: string, count: number, matches: Array }>}
 */
export async function getGoalsForToday(monthDay) {
  const [month, day] = monthDay.split('-');

  // Use PostgreSQL EXTRACT to match month and day regardless of year
  const { data, error } = await supabase
    .from('matches')
    .select(`
      id,
      match_date,
      season,
      competition,
      team,
      opponent,
      final_score,
      goals (
        id,
        minute,
        goal_order
      )
    `)
    .filter('match_date', 'gte', '1900-01-01') // ensure index use
    .order('match_date', { ascending: true });

  if (error) throw error;

  // Filter in JS: same month and day regardless of year
  const filtered = (data ?? [])
    .filter((match) => {
      const d = new Date(match.match_date);
      const m = String(d.getUTCMonth() + 1).padStart(2, '0');
      const dy = String(d.getUTCDate()).padStart(2, '0');
      return m === month && dy === day;
    })
    .map((match) => ({
      ...match,
      competition: mapCompetition(match.competition),
      goals: (match.goals ?? []).sort((a, b) => minuteToNumber(a.minute) - minuteToNumber(b.minute)),
    }));

  const count = filtered.reduce((sum, match) => sum + (match.goals?.length ?? 0), 0);

  return { date: monthDay, count, matches: filtered };
}

/**
 * Returns unique match dates (ISO strings) for a given year where Messi scored.
 *
 * @param {number} year
 * @returns {Promise<{ year: number, dates: string[] }>}
 */
export async function getCalendarDates(year) {
  const start = `${year}-01-01`;
  const end = `${year}-12-31`;

  const { data, error } = await supabase
    .from('matches')
    .select('match_date, goals(id)')
    .gte('match_date', start)
    .lte('match_date', end)
    .order('match_date', { ascending: true });

  if (error) throw error;

  // Only include matches that have at least one goal
  const dates = [
    ...new Set(
      (data ?? [])
        .filter((m) => m.goals?.length > 0)
        .map((m) => m.match_date)
    ),
  ];

  return { year, dates };
}

/**
 * Returns all unique month-day combinations (MM-DD) where Messi has ever scored,
 * regardless of the year. Used by the calendar to highlight days with goals.
 *
 * @returns {Promise<{ dates: string[] }>} — ["01-15", "02-03", …]
 */
export async function getAllGoalDates() {
  const { data, error } = await supabase
    .from('matches')
    .select('match_date');

  if (error) throw error;

  const monthDaySet = new Set(
    (data ?? []).map((row) => {
      const d = new Date(row.match_date);
      const m = String(d.getUTCMonth() + 1).padStart(2, '0');
      const day = String(d.getUTCDate()).padStart(2, '0');
      return `${m}-${day}`;
    })
  );

  return { dates: [...monthDaySet].sort() };
}

/**
 * Returns aggregate goal statistics.
 *
 * @returns {Promise<{ totalGoals: number, totalMatchesWithGoals: number, firstGoalDate: string, lastGoalDate: string }>}
 */
export async function getStats() {
  const { count: totalGoals, error: goalsError } = await supabase
    .from('goals')
    .select('*', { count: 'exact', head: true });

  if (goalsError) throw goalsError;

  // Matches that have at least one goal — query via FK relationship
  // Avoids passing hundreds of IDs in a .in() which breaks PostgREST URL limits
  const { count: totalMatchesWithGoals, error: matchesError } = await supabase
    .from('matches')
    .select('goals!inner(id)', { count: 'exact', head: true });

  if (matchesError) throw matchesError;

  // First goal date
  const { data: firstMatch, error: firstError } = await supabase
    .from('matches')
    .select('match_date, goals!inner(id)')
    .order('match_date', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (firstError) throw firstError;

  // Last goal date
  const { data: lastMatch, error: lastError } = await supabase
    .from('matches')
    .select('match_date, goals!inner(id)')
    .order('match_date', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (lastError) throw lastError;

  return {
    totalGoals: totalGoals ?? 0,
    totalMatchesWithGoals: totalMatchesWithGoals ?? 0,
    firstGoalDate: firstMatch?.match_date ?? '',
    lastGoalDate: lastMatch?.match_date ?? '',
  };
}
