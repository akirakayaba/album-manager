import * as SQLite from 'expo-sqlite';

let db;

export const getDb = async () => {
  if (!db) {
    db = await SQLite.openDatabaseAsync('albumvault.db');
  }
  return db;
};

export const initDb = async () => {
  const database = await getDb();
  await database.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS albums (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      cover_uri TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      album_id INTEGER NOT NULL,
      uri TEXT NOT NULL,
      added_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (album_id) REFERENCES albums(id) ON DELETE CASCADE
    );
  `);
};

// Albums
export const getAllAlbums = async () => {
  const database = await getDb();
  return await database.getAllAsync(
    `SELECT a.*, COUNT(p.id) as photo_count 
     FROM albums a 
     LEFT JOIN photos p ON a.id = p.album_id 
     GROUP BY a.id 
     ORDER BY a.created_at DESC`
  );
};

export const createAlbum = async (title, description, coverUri) => {
  const database = await getDb();
  const result = await database.runAsync(
    'INSERT INTO albums (title, description, cover_uri) VALUES (?, ?, ?)',
    [title, description || '', coverUri || null]
  );
  return result.lastInsertRowId;
};

export const updateAlbum = async (id, title, description, coverUri) => {
  const database = await getDb();
  await database.runAsync(
    'UPDATE albums SET title = ?, description = ?, cover_uri = ? WHERE id = ?',
    [title, description || '', coverUri, id]
  );
};

export const deleteAlbum = async (id) => {
  const database = await getDb();
  await database.runAsync('DELETE FROM albums WHERE id = ?', [id]);
};

// Photos
export const getPhotosForAlbum = async (albumId) => {
  const database = await getDb();
  return await database.getAllAsync(
    'SELECT * FROM photos WHERE album_id = ? ORDER BY added_at ASC',
    [albumId]
  );
};

export const addPhotoToAlbum = async (albumId, uri) => {
  const database = await getDb();
  const result = await database.runAsync(
    'INSERT INTO photos (album_id, uri) VALUES (?, ?)',
    [albumId, uri]
  );
  return result.lastInsertRowId;
};

export const removePhotoFromAlbum = async (photoId) => {
  const database = await getDb();
  await database.runAsync('DELETE FROM photos WHERE id = ?', [photoId]);
};
