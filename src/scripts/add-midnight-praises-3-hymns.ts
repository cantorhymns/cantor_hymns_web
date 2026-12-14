import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes } from 'firebase/storage';
import { getFirestore, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { firebaseConfig } from '../firebase/config';
import * as fs from 'fs';

interface HymnItem {
  id: string;
  name: string;
  audioLength: number;
  localAudio: string;
  description: string;
  coptic: string;
  english: string;
  arabic: string;
}

const items: HymnItem[] = [
  {
    id: 'esmou-epchois',
    name: 'Esmou Epchois',
    audioLength: 263.35,
    localAudio: 'staging/kiahk_new/trimmed/hics_esmou-epchois.mp3',
    description: 'Esmou Epchois (Bless the Lord) from the Third Canticle of Midnight Praises, chanted by HICS.',
    coptic: `Ⲥ̀ⲙⲟⲩ ⲉ̀Ⲡ̀ϭⲟⲓⲥ: Ⲁⲛⲁⲛⲓⲁⲥ Ⲁⲍⲁⲣⲓⲁⲥ Ⲙⲓⲥⲁⲏⲗ.`,
    english: `Bless the Lord, O Hananiah, Azariah, and Mishael.`,
    arabic: `باركوا الرب يا حنانيا وعزاريا وميصائيل.`
  },
  {
    id: 'hos-erof',
    name: 'Hos Erof',
    audioLength: 372.70,
    localAudio: 'staging/kiahk_new/trimmed/hics_hos-erof.mp3',
    description: 'Hos Erof (Praise Him) from the Third Canticle of Midnight Praises, chanted by HICS.',
    coptic: `Ϩⲱⲥ ⲉ̀ⲣⲟϥ.`,
    english: `Praise Him.`,
    arabic: `سبحوه.`
  },
  {
    id: 'arihoou-chasf',
    name: 'Arihoou Chasf',
    audioLength: 378.55,
    localAudio: 'staging/kiahk_new/trimmed/hics_arihoou-chasf.mp3',
    description: 'Arihoou Chasf (Exalt Him above all forever) from the Third Canticle of Midnight Praises, chanted by HICS.',
    coptic: `Ⲁ̀ⲣⲓϩⲟⲩⲟ̀ ϭⲁⲥϥ ϣⲁ ⲛⲓⲉ̀ⲛⲉϩ.`,
    english: `Exalt Him above all forever.`,
    arabic: `زيدوه علواً إلى الآباد.`
  },
];

async function main() {
  console.log('🚀 Publishing Midnight Praises hymns (HICS)...');
  const app = initializeApp(firebaseConfig);
  await signInAnonymously(getAuth(app));
  const storage = getStorage(app);
  const db = getFirestore(app);

  for (const item of items) {
    const recordingId = `hics_${item.id}`;
    const storageAudio = `tracks/hics/${recordingId}.mp3`;

    // 1. Upload audio
    const buf = fs.readFileSync(item.localAudio);
    await uploadBytes(ref(storage, storageAudio), buf, {
      contentType: 'audio/mpeg',
      cacheControl: 'public, max-age=31536000',
    });
    console.log(`✅ Uploaded audio: ${storageAudio}`);

    // 2. Upload markdown lyrics
    await uploadBytes(ref(storage, `lyrics/coptic/${item.id}_coptic.md`), Buffer.from(item.coptic, 'utf-8'), { contentType: 'text/markdown; charset=utf-8' });
    await uploadBytes(ref(storage, `lyrics/english/${item.id}_english.md`), Buffer.from(item.english, 'utf-8'), { contentType: 'text/markdown; charset=utf-8' });
    await uploadBytes(ref(storage, `lyrics/arabic/${item.id}_arabic.md`), Buffer.from(item.arabic, 'utf-8'), { contentType: 'text/markdown; charset=utf-8' });

    // 3. Sync Hymn doc
    await setDoc(doc(db, 'hymns', item.id), {
      id: item.id,
      name: item.name,
      genreId: ['midnight-praises'],
      description: item.description,
      lyrics: {
        coptic: item.coptic,
        english: item.english,
        arabic: item.arabic,
      },
      lyricsCopticUrl: `lyrics/coptic/${item.id}_coptic.md`,
      lyricsEnglishUrl: `lyrics/english/${item.id}_english.md`,
      lyricsArabicUrl: `lyrics/arabic/${item.id}_arabic.md`,
      active: true,
      updatedAt: serverTimestamp(),
    }, { merge: true });
    console.log(`✅ Firestore hymn synced: ${item.id}`);

    // 4. Sync Recording doc
    await setDoc(doc(db, 'recordings', recordingId), {
      id: recordingId,
      hymnId: item.id,
      cantorId: 'hics',
      audioLength: item.audioLength,
      audioUrl: storageAudio,
      mode: 'listen',
      markers: [],
      lyricsMapping: [],
      active: true,
      updatedAt: serverTimestamp(),
    }, { merge: true });
    console.log(`✅ Firestore recording synced: ${recordingId}`);
  }

  // 5. Update genres/midnight-praises content
  const genreRef = doc(db, 'genres', 'midnight-praises');
  const genreSnap = await getDoc(genreRef);
  const existingContent = genreSnap.exists() ? (genreSnap.data().content || '') : '';
  const lines = existingContent.split('\n').map((l: string) => l.trim()).filter(Boolean);
  for (const item of items) {
    if (!lines.includes(item.id)) {
      lines.push(item.id);
    }
  }
  const newContent = lines.join('\n');

  await setDoc(genreRef, {
    id: 'midnight-praises',
    name: 'Midnight Praises',
    content: newContent,
    contentUrl: 'genres/content/midnight-praises_content.txt',
    active: true,
    cantorCloudActive: true,
    updatedAt: serverTimestamp(),
  }, { merge: true });
  console.log('✅ Updated genres/midnight-praises in Firestore.');

  await uploadBytes(ref(storage, 'genres/content/midnight-praises_content.txt'), Buffer.from(newContent, 'utf-8'), {
    contentType: 'text/plain; charset=utf-8',
  });
  console.log('✅ Updated genres/content/midnight-praises_content.txt in Storage.');

  console.log('🎉 Done!');
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
