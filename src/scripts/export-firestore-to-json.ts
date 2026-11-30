import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { firebaseConfig } from '../firebase/config';
import * as fs from 'fs';
import * as path from 'path';

export async function exportFirestore(customBackupDir?: string) {
  console.log('Connecting to Firebase...');
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const auth = getAuth(app);

  try {
    console.log('Authenticating anonymously...');
    await signInAnonymously(auth);
  } catch (err) {
    console.warn('Anonymous auth failed or skipped, proceeding with public read rules:', err);
  }

  const collections = ['genres', 'cantors', 'hymns', 'recordings', 'authorized_users'];
  const outputDir = path.resolve(process.cwd(), 'data');
  const backupDir = customBackupDir ? path.resolve(customBackupDir) : null;

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  if (backupDir && !fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }

  const exportData: Record<string, any[]> = {};

  for (const colName of collections) {
    try {
      console.log(`Fetching collection: "${colName}"...`);
      const colRef = collection(db, colName);
      const snap = await getDocs(colRef);
      
      const docs = snap.docs
        .map(doc => {
          const raw = doc.data() as any;
          if (colName === 'hymns') {
            const nonEmpty = (v: unknown) =>
              Array.isArray(v) ? v.length > 0 : typeof v === 'string' && v.trim().length > 0;
            const rawGenreId =
              (nonEmpty(raw.genreId) ? raw.genreId : undefined) ??
              (nonEmpty(raw.genreIds) ? raw.genreIds : undefined) ??
              (nonEmpty(raw.genres) ? raw.genres : undefined);
            raw.genreId = Array.isArray(rawGenreId)
              ? rawGenreId
              : typeof rawGenreId === 'string' && rawGenreId
              ? [rawGenreId]
              : [];
            delete raw.genres;
            delete raw.genreIds;
            if (raw.genreId.length === 0) {
              console.warn(`⚠️ Hymn "${doc.id}" has empty genreId and will not appear in any season.`);
            }
          }
          return {
            id: doc.id,
            ...raw
          };
        })
        .filter(doc => {
          if (colName === 'genres') {
            const g = doc as any;
            if (g.id === 'app_settings' || g.id === '__app_settings__' || !g.name) {
              return false;
            }
          }
          return true;
        });

      exportData[colName] = docs;

      // Save to primary data folder
      const filePath = path.join(outputDir, `${colName}.json`);
      fs.writeFileSync(filePath, JSON.stringify(docs, null, 2), 'utf-8');

      // Archive to backup directory if provided
      if (backupDir) {
        const archivePath = path.join(backupDir, `${colName}.json`);
        fs.writeFileSync(archivePath, JSON.stringify(docs, null, 2), 'utf-8');
      }

      console.log(`Saved ${docs.length} ${colName} to ${filePath}${backupDir ? ` & archived to ${backupDir}` : ''}`);
    } catch (err: any) {
      console.warn(`Skipping collection "${colName}" due to read restrictions:`, err.message || err);
    }
  }

  // Also build an all-in-one compiled catalog.json for super-fast offline bundle & zero-join reads
  const { genres = [], cantors = [], hymns = [], recordings = [] } = exportData;

  const cantorsMap = new Map(cantors.map(c => [c.id, c]));

  const catalog = {
    generatedAt: new Date().toISOString(),
    genres: genres.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999) || (a.name || '').localeCompare(b.name || '')),
    cantors: cantors.sort((a, b) => (a.rank ?? 999) - (b.rank ?? 999) || a.name.localeCompare(b.name)),
    hymns: hymns.map(h => {
      const hymnRecordings = recordings
        .filter(r => r.hymnId === h.id && r.active !== false)
        .map(r => ({
          ...r,
          cantor: cantorsMap.get(r.cantorId) || undefined
        }));

      return {
        ...h,
        recordings: hymnRecordings
      };
    }).sort((a, b) => a.name.localeCompare(b.name))
  };

  const targetDirs = [
    outputDir,
    path.resolve(process.cwd(), 'src/data'),
    path.resolve(process.cwd(), 'public/data'),
    path.resolve(process.cwd(), '../cantor_hymns_mobile/src/data'),
  ];

  for (const tDir of targetDirs) {
    if (!fs.existsSync(tDir)) continue;
    for (const colName of collections) {
      if (exportData[colName]) {
        fs.writeFileSync(path.join(tDir, `${colName}.json`), JSON.stringify(exportData[colName], null, 2), 'utf-8');
      }
    }
    fs.writeFileSync(path.join(tDir, 'catalog.json'), JSON.stringify(catalog, null, 2), 'utf-8');
    console.log(`Synced unified catalog (${catalog.hymns.length} hymns) to ${tDir}`);
  }
  if (backupDir) {
    fs.writeFileSync(path.join(backupDir, 'catalog.json'), JSON.stringify(catalog, null, 2), 'utf-8');
  }

  console.log('\n✅ Firestore Export Complete!');
  console.log(`Summary:
- Genres: ${genres.length}
- Cantors: ${cantors.length}
- Hymns: ${hymns.length}
- Recordings: ${recordings.length}${backupDir ? `\nBackup archive: ${backupDir}` : ''}
App data cache refreshed in: ${outputDir}`);
}

if (require.main === module) {
  exportFirestore().catch(err => {
    console.error('Export failed:', err);
    process.exit(1);
  });
}
