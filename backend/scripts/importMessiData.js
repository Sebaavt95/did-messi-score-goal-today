// backend/scripts/importMessiData.js
// Usage: node --env-file=.env scripts/importMessiData.js

import { supabaseAdmin } from '../src/db/supabase.js';

const STATS_URL =
  'https://messistats.com/en/goals/0/0/all/0/0/0/t/all/all/all/0/0/1';

// Known Messi teams — used to determine which side he played on
const MESSI_TEAMS = new Set([
  'FC Barcelona',
  'Paris Saint-Germain',
  'Inter Miami CF',
  'Argentina',
]);

// ---------------------------------------------------------------------------
// 1. Fetch
// ---------------------------------------------------------------------------
async function fetchHTML() {
  console.log(`Fetching data from ${STATS_URL} …`);
  const response = await fetch(STATS_URL, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} while fetching ${STATS_URL}`);
  }

  return response.text();
}

// ---------------------------------------------------------------------------
// 2. Parse
// ---------------------------------------------------------------------------

/**
 * Extract the text content from a single <td>…</td> cell.
 * Strips inner HTML tags and trims whitespace.
 */
function cellText(tdContent) {
  return tdContent.replace(/<[^>]+>/g, '').trim();
}

/**
 * Parse all goal rows from the MessiStats HTML table.
 * Returns an array of raw row objects.
 */
function parseRows(html) {
  const rows = [];

  // Grab every <tr> that has a data-href attribute (goal rows)
  const trPattern = /<tr[^>]+data-href=['"]([^'"]+)['"][^>]*>([\s\S]*?)<\/tr>/gi;
  let trMatch;

  while ((trMatch = trPattern.exec(html)) !== null) {
    const dataHref = trMatch[1]; // e.g. "/en/detail/1497/02"
    const trBody = trMatch[2];

    // Extract all <td> contents in order
    const cells = [];
    const tdPattern = /<td[^>]*>([\s\S]*?)<\/td>/gi;
    let tdMatch;
    while ((tdMatch = tdPattern.exec(trBody)) !== null) {
      cells.push(cellText(tdMatch[1]));
    }

    // Need at least 11 columns
    if (cells.length < 11) continue;

    rows.push({
      dataHref,
      // Column indexes per spec:
      // 0  → # (goal number)
      // 1  → date DD-MM-YYYY
      // 2  → competition code
      // 3  → home team
      // 4  → result (final score)
      // 5  → away team
      // 6  → minute
      // 7  → score at time of goal
      // 8  → what (goal type)
      // 9  → how (body part)
      // 10 → jersey number
      rawDate: cells[1],
      competition: cells[2].split(/\s+/)[0], // take only the code (e.g. "PRM"), strip tooltip text
      homeTeam: cells[3],
      result: cells[4],
      awayTeam: cells[5],
      minute: cells[6],
    });
  }

  return rows;
}

// ---------------------------------------------------------------------------
// 3. Transform
// ---------------------------------------------------------------------------

/**
 * Convert "DD-MM-YYYY" to "YYYY-MM-DD".
 */
function parseDate(rawDate) {
  const [day, month, year] = rawDate.split('-');
  return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
}

/**
 * Derive football season from a match date string ("YYYY-MM-DD").
 * Month >= 8 → YYYY-(YYYY+1), month <= 7 → (YYYY-1)-YYYY
 */
function deriveSeason(isoDate) {
  const [yearStr, monthStr] = isoDate.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  return month >= 8
    ? `${year}-${year + 1}`
    : `${year - 1}-${year}`;
}

/**
 * Extract the match ID segment from data-href.
 * "/en/detail/1497/02" → "1497"
 */
function extractMatchId(dataHref) {
  const parts = dataHref.split('/');
  // format: ["", "en", "detail", "<matchId>", "<goalNum>"]
  return parts[3] ?? dataHref;
}

/**
 * Determine Messi's team and his opponent from a row.
 */
function resolveTeams(homeTeam, awayTeam) {
  if (MESSI_TEAMS.has(homeTeam)) {
    return { team: homeTeam, opponent: awayTeam };
  }
  return { team: awayTeam, opponent: homeTeam };
}

/**
 * Group raw rows into a Map keyed by MessiStats match ID.
 * Each value: { matchData, goals[] }
 */
function groupByMatch(rows) {
  const matchMap = new Map();

  for (const row of rows) {
    const statsMatchId = extractMatchId(row.dataHref);

    if (!matchMap.has(statsMatchId)) {
      const isoDate = parseDate(row.rawDate);
      const { team, opponent } = resolveTeams(row.homeTeam, row.awayTeam);

      // Normalize final_score so it is always "MessiGoals-OpponentGoals".
      // messistats.com stores scores as "homeScore-awayScore". If Messi's
      // team was away, the first number is the opponent's goals, not his.
      const isHome = team === row.homeTeam;
      const [scoreA, scoreB] = row.result.split('-');
      const finalScore = isHome
        ? `${scoreA}-${scoreB}`
        : `${scoreB}-${scoreA}`;

      matchMap.set(statsMatchId, {
        matchData: {
          match_date: isoDate,
          season: deriveSeason(isoDate),
          competition: row.competition,
          team,
          opponent,
          final_score: finalScore,
        },
        goals: [],
      });
    }

    matchMap.get(statsMatchId).goals.push({
      minute: row.minute,
    });
  }

  return matchMap;
}

// ---------------------------------------------------------------------------
// 4. Upsert
// ---------------------------------------------------------------------------

/**
 * Upsert a single match and return its DB UUID.
 * Relies on UNIQUE constraint: (match_date, team, opponent)
 */
async function upsertMatch(matchData) {
  const { data, error } = await supabaseAdmin
    .from('matches')
    .upsert(matchData, {
      onConflict: 'match_date,team,opponent',
      ignoreDuplicates: false,
    })
    .select('id')
    .single();

  if (error) {
    throw new Error(`Failed to upsert match: ${JSON.stringify(error)}`);
  }

  return data.id;
}

/**
 * Upsert all goals for a match.
 * Relies on UNIQUE constraint: (match_id, minute)
 */
async function upsertGoals(matchId, goals) {
  const goalRecords = goals.map((g, idx) => ({
    match_id: matchId,
    minute: g.minute,
    goal_order: idx + 1,
  }));

  const { error } = await supabaseAdmin
    .from('goals')
    .upsert(goalRecords, {
      onConflict: 'match_id,minute',
      ignoreDuplicates: false,
    });

  if (error) {
    throw new Error(`Failed to upsert goals for match ${matchId}: ${JSON.stringify(error)}`);
  }
}

// ---------------------------------------------------------------------------
// 5. Main
// ---------------------------------------------------------------------------
async function main() {
  if (!supabaseAdmin) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY is not set. The import script requires admin access.'
    );
  }

  const html = await fetchHTML();
  console.log('HTML fetched — parsing rows …');

  const rows = parseRows(html);
  console.log(`Parsed ${rows.length} goal rows.`);

  if (rows.length === 0) {
    console.warn('No rows found. Check if the page structure changed.');
    process.exit(1);
  }

  const matchMap = groupByMatch(rows);
  console.log(`Grouped into ${matchMap.size} unique matches.`);

  let matchesUpserted = 0;
  let goalsUpserted = 0;

  for (const [statsMatchId, { matchData, goals }] of matchMap) {
    const dbMatchId = await upsertMatch(matchData);
    matchesUpserted++;

    await upsertGoals(dbMatchId, goals);
    goalsUpserted += goals.length;

    process.stdout.write(
      `\r  Progress: ${matchesUpserted}/${matchMap.size} matches, ${goalsUpserted} goals …`
    );
  }

  console.log(); // newline after progress line
  console.log('');
  console.log('Import complete.');
  console.log(`  Matches upserted : ${matchesUpserted}`);
  console.log(`  Goals upserted   : ${goalsUpserted}`);
}

main().catch((err) => {
  console.error('Import failed:', err.message);
  process.exit(1);
});
