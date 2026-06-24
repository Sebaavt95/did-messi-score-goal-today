const styles = {
  wrapper: {
    margin: '16px 0 24px',
  },
  withGoals: {
    fontSize: '1.15rem',
    fontWeight: 600,
    color: '#e5e2e1',
  },
  count: {
    color: '#f2ca50',
  },
  noGoals: {
    fontSize: '1.1rem',
    color: '#d0c5af',
    fontStyle: 'italic',
  },
};

/**
 * @param {{ count: number }} props
 */
export default function GoalCount({ count }) {
  if (count > 0) {
    return (
      <p style={{ ...styles.wrapper, ...styles.withGoals }}>
        Messi convirtió <span style={styles.count}>{count}</span>{' '}
        {count === 1 ? 'gol' : 'goles'} un día como hoy
      </p>
    );
  }

  return (
    <p style={{ ...styles.wrapper, ...styles.noGoals }}>
      Messi no convirtió goles en esta fecha
    </p>
  );
}
