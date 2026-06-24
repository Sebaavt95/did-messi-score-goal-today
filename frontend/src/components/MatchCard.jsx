/**
 * @param {{ match: {
 *   team: string,
 *   opponent: string,
 *   final_score: string,
 *   competition: string,
 *   match_date: string,
 *   goals: Array<{ minute: string }>
 * }}} props
 */
export default function MatchCard({ match }) {
  const { team, opponent, final_score, competition, match_date, goals = [] } = match;

  const year = match_date ? new Date(match_date).getUTCFullYear() : null;

  const [messiGoals, opponentGoals] = final_score.split('-');
  const messiScore = Number(messiGoals);
  const oppScore = Number(opponentGoals);
  const isDraw = messiScore === oppScore;
  const messiWon = messiScore > oppScore;

  const accentClass = isDraw
    ? 'match-card match-card--draw'
    : messiWon
      ? 'match-card match-card--win'
      : 'match-card match-card--loss';

  return (
    <article className={accentClass}>
      {/* Teams + score */}
      <div className="match-card__main">
        <div className="match-card__teams">
          <span className="match-card__team match-card__team--messi">{team}</span>
          <span className="match-card__vs">vs</span>
          <span className="match-card__team">{opponent}</span>
        </div>
        <div className={`match-card__score ${isDraw ? '' : messiWon ? 'match-card__score--win' : 'match-card__score--loss'}`}>
          <span className={messiWon ? 'match-card__score-num match-card__score-num--bold' : 'match-card__score-num'}>
            {messiGoals}
          </span>
          <span className="match-card__score-sep">—</span>
          <span className={!messiWon && !isDraw ? 'match-card__score-num match-card__score-num--bold' : 'match-card__score-num'}>
            {opponentGoals}
          </span>
        </div>
      </div>

      {/* Meta row: year + competition */}
      <div className="match-card__meta">
        {year && <span className="match-card__badge match-card__badge--year">{year}</span>}
        <span className="match-card__badge">{competition}</span>
      </div>

      {/* Goal minutes */}
      {goals.length > 0 && (
        <div className="match-card__minutes">
          <span className="match-card__minutes-icon">⚽</span>
          {goals.map((goal, i) => (
            <span key={i} className="match-card__pill">
              {goal.minute}&apos;
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
