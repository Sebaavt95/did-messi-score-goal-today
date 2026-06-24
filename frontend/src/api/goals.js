const BASE = import.meta.env.VITE_API_URL || '';

async function request(url) {
  const res = await fetch(BASE + url);
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status} ${res.statusText} (${url})`);
  }
  return res.json();
}

// GET /api/today — goals scored on today's day and month across all years.
// Pass an optional MM-DD string (e.g. "06-22") to query a specific date.
export async function fetchToday(date) {
  const url = date ? `/api/today?date=${date}` : '/api/today';
  return request(url);
}

// GET /api/calendar?year=YYYY — dates with goals for the given year
export async function fetchCalendar(year) {
  return request(`/api/calendar?year=${year}`);
}

// GET /api/dates — all unique MM-DD where Messi has ever scored (any year)
export async function fetchAllDates() {
  return request('/api/dates');
}

// GET /api/stats — career totals and milestones
export async function fetchStats() {
  return request('/api/stats');
}
