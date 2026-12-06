// All football sessions are stored only in the on-device SQLite database.
export async function initializeDatabase(db) {
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync(
    'CREATE TABLE IF NOT EXISTS football_sessions (' +
      'id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, ' +
      'title TEXT NOT NULL, ' +
      'session_date TEXT NOT NULL, ' +
      "session_type TEXT NOT NULL CHECK (session_type IN ('Training', 'Match')), " +
      'rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5), ' +
      "notes TEXT NOT NULL DEFAULT '', " +
      'created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP' +
    ');'
  );
}

export function readSessions(db) {
  return db.getAllAsync(
    'SELECT id, title, session_date, session_type, rating, notes, created_at ' +
      'FROM football_sessions ORDER BY session_date DESC, id DESC'
  );
}

export function createSession(db, session) {
  return db.runAsync(
    'INSERT INTO football_sessions (title, session_date, session_type, rating, notes) VALUES (?, ?, ?, ?, ?)',
    session.title,
    session.session_date,
    session.session_type,
    session.rating,
    session.notes
  );
}

export function editSession(db, id, session) {
  return db.runAsync(
    'UPDATE football_sessions SET title = ?, session_date = ?, session_type = ?, rating = ?, notes = ? WHERE id = ?',
    session.title,
    session.session_date,
    session.session_type,
    session.rating,
    session.notes,
    id
  );
}

export function removeSession(db, id) {
  return db.runAsync('DELETE FROM football_sessions WHERE id = ?', id);
}

export async function readSessionStats(db) {
  const row = await db.getFirstAsync(
    'SELECT COUNT(*) AS total, ROUND(AVG(rating), 1) AS average_rating FROM football_sessions'
  );
  return {
    total: Number(row?.total || 0),
    averageRating: Number(row?.average_rating || 0),
  };
}