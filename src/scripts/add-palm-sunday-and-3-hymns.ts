import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes } from 'firebase/storage';
import { getFirestore, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { firebaseConfig } from '../firebase/config';
import * as fs from 'fs';

interface HymnDef {
  id: string;
  name: string;
  cantorId: string;
  genreId: string[];
  subGenreId?: Record<string, string>;
  audioLength: number;
  localAudio: string;
  coptic: string;
  english: string;
  arabic: string;
}

const hymns: HymnDef[] = [
  {
    id: 'major-evlogimenos',
    name: 'Major Evlogimenos',
    cantorId: 'cantor-ibrahim',
    genreId: ['palm-sunday'],
    audioLength: 1302.30,
    localAudio: 'staging/kiahk_new/trimmed/cantor-ibrahim_major-evlogimenos.mp3',
    coptic: `Ⲉⲩⲗⲟⲅⲏⲙⲉⲛⲟⲥ ⲟ̀ ⲉⲣⲭⲟⲙⲉⲛⲟⲥ ⲉⲛ ⲟ̀ⲛⲟⲙⲁⲧⲓ Ⲕⲩⲣⲓⲟⲩ: ⲡⲁⲗⲓⲛ ⲉⲛ ⲟ̀ⲛⲟⲙⲁⲧⲓ Ⲕⲩⲣⲓⲟⲩ.

Ⲱ̀ⲥⲁⲛⲛⲁ ⲧⲱ Ⲩⲓⲱ Ⲇⲁⲩⲓⲇ: ⲡⲁⲗⲓⲛ ⲧⲱ Ⲩⲓⲱ Ⲇⲁⲩⲓⲇ.

Ⲱ̀ⲥⲁⲛⲛⲁ ⲉⲛ ⲧⲓⲥ ⲩ̀ⲯⲓⲥⲧⲓⲥ: ⲡⲁⲗⲓⲛ ⲉⲛ ⲧⲓⲥ ⲩ̀ⲯⲓⲥⲧⲓⲥ.

Ⲱ̀ⲥⲁⲛⲛⲁ Ⲃⲁⲥⲓⲗⲉⲩ ⲧⲟⲩ Ⲓⲥⲣⲁⲏⲗ: ⲡⲁⲗⲓⲛ Ⲃⲁⲥⲓⲗⲉⲩ ⲧⲟⲩ Ⲓⲥⲣⲁⲏⲗ.

Ⲧⲉⲛⲉⲣⲯⲁⲗⲓⲛ ⲉⲛϫⲱ ⲙ̀ⲙⲟⲥ: Ⲁⲗⲗⲏⲗⲟⲩⲓⲁ Ⲁⲗⲗⲏⲗⲟⲩⲓⲁ Ⲁⲗⲗⲏⲗⲟⲩⲓⲁ.

Ⲡⲓⲱ̀ⲟⲩ ⲫⲁ Ⲡⲉⲛⲛⲟⲩϯ ⲡⲉ: ⲡⲁⲗⲓⲛ Ⲡⲓⲱ̀ⲟⲩ ⲫⲁ Ⲡⲉⲛⲛⲟⲩϯ ⲡⲉ.`,
    english: `Blessed is He who comes in the name of the Lord; again in the name of the Lord.

Hosanna to the Son of David; again to the Son of David.

Hosanna in the highest; again in the highest.

Hosanna to the King of Israel; again to the King of Israel.

Let us chant saying: Alleluia, Alleluia, Alleluia.

Glory be to our God; again glory be to our God.`,
    arabic: `مبارك الآتي باسم الرب، وأيضاً باسم الرب.

أوصنا لابن داود، وأيضاً لابن داود.

أوصنا في الأعالي، وأيضاً في الأعالي.

أوصنا لملك إسرائيل، وأيضاً لملك إسرائيل.

فلنرتل قائلين: هلليلويا هلليلويا هلليلويا.

المجد هو لإلهنا، وأيضاً المجد هو لإلهنا.`
  },
  {
    id: 'major-teoi-enhikanos',
    name: 'Major Teoi Enhikanos',
    cantorId: 'cantor-gad',
    genreId: ['midnight-praises'],
    audioLength: 1671.65,
    localAudio: 'staging/kiahk_new/trimmed/cantor-gad_major-teoi-enhikanos.mp3',
    coptic: `Ⲧⲉⲟⲓ ⲛ̀ϩⲓⲕⲁⲛⲟⲥ: ⲉ̀ϩⲟⲧⲉ ⲛⲏⲉ̀ⲑⲟⲩⲁⲃ ⲧⲏⲣⲟⲩ: ⲉ̀ⲑⲣⲉⲧⲱⲃϩ ⲉ̀ϫⲱⲛ: ⲱ̀ ⲑⲏⲉ̀ⲑⲙⲉϩ ⲛ̀ϩ̀ⲙⲟⲧ.

Ⲧⲉϭⲟⲥⲓ ⲉ̀ⲙⲁϣⲱ: ⲉ̀ϩⲟⲧⲉ ⲛⲓⲡⲁⲧⲣⲓⲁⲣⲭⲏⲥ: ⲟⲩⲟϩ ⲧⲉⲧⲁⲓⲏⲟⲩⲧ: ⲉ̀ϩⲟⲧⲉ ⲛⲓⲡ̀ⲣⲟⲫⲏⲧⲏⲥ.

Ⲟⲩⲟⲛ ⲛ̀ⲧⲉ ϫⲓⲛⲙⲟϣⲓ: ϧⲉⲛ ⲟⲩⲡⲁⲣⲣⲏⲥⲓⲁ: ⲉ̀ϩⲟⲧⲉ Ⲛⲓⲭⲉⲣⲟⲩⲃⲓⲙ: ⲛⲉⲙ Ⲛⲓⲥⲉⲣⲁⲫⲓⲙ.

Ⲛ̀ⲑⲟ ⲅⲁⲣ ⲁ̀ⲗⲏⲑⲱⲥ: ⲡⲉ ⲡ̀ϣⲟⲩϣⲟⲩ ⲙ̀ⲡⲉⲛⲅⲉⲛⲟⲥ: ⲟⲩⲟϩ ϯⲡ̀ⲣⲟⲥⲧⲁⲧⲏⲥ: ⲛ̀ⲧⲉ ⲛⲉⲛⲯⲩⲭⲏ.

Ⲁ̀ⲣⲓⲡ̀ⲣⲉⲥⲃⲉⲩⲓⲛ ⲉ̀ϫⲱⲛ: ⲛⲁϩⲣⲉⲛ Ⲡⲉⲛⲥⲱⲧⲏⲣ: ϩⲟⲡⲱⲥ ⲛ̀ⲧⲉϥⲧⲁϫⲣⲟⲛ: ϧⲉⲛ ⲡⲓⲛⲁϩϯ ⲉⲧⲥⲟⲩⲧⲱⲛ.

Ⲛ̀ⲧⲉϥⲉⲣϩ̀ⲙⲟⲧ ⲛⲁⲛ: ⲙ̀ⲡⲓⲭⲱ ⲉ̀ⲃⲟⲗ ⲛ̀ⲧⲉ ⲛⲉⲛⲛⲟⲃⲓ: ⲛ̀ⲧⲉⲛϣⲁϣⲛⲓ ⲉ̀ⲟⲩⲛⲁⲓ: ϩⲓⲧⲉⲛ ⲛⲉⲡ̀ⲣⲉⲥⲃⲓⲁ.`,
    english: `You are more worthy than all of the saints, to ask on our behalf, O full of grace.

You are exalted more than the patriarchs, and honored more than the prophets.

And you have a seeking, more special, than the Cherubim and the Seraphim.

For you are truly the pride of our race, and the intercessor of our souls.

Intercede for us before our Savior, that He may keep us firm in the upright faith.

That He may grant us the forgiveness of our sins, in order to win mercy through your intercessions.`,
    arabic: `أنتِ مستحقة أكثر من جميع القديسين، أن تطلبي عنا، أيتها الممتلئة نعمة.

أنتِ مرتفعة جداً أكثر من رؤساء الآباء، ومكرمة أفضل من الأنبياء.

ولكِ دالة أكثر من الشاروبيم والسيرافيم.

لأنكِ أنتِ بالحقيقة فخر جنسنا، وشفيعة نفوسنا.

اشفعي فينا أمام مخلصنا، لكي يثبتنا في الإيمان المستقيم.

أن يعطينا مغفرة خطايانا، لننال رحمة بشفاعاتك.`
  },
  {
    id: 'major-hos',
    name: 'Major Hos',
    cantorId: 'cantor-gad',
    genreId: ['kiahk', 'lent'],
    subGenreId: {
      kiahk: 'Midnight Praises',
      lent: 'Midnight Praises',
    },
    audioLength: 1841.65,
    localAudio: 'staging/kiahk_new/trimmed/cantor-gad_major-hos.mp3',
    coptic: `Ⲇⲟⲝⲁ ⲥⲓ ⲟ̀ Ⲑⲉⲟⲥ ⲩ̀ⲙⲱⲛ ⲁⲗⲗⲏⲗⲟⲩⲓⲁ.

Ϩⲱⲥ ⲉ̀Ⲡ̀ϭⲟⲓⲥ ϧⲉⲛ ⲟⲩϩⲱⲥ ⲙ̀ⲃⲉⲣⲓ: ϩⲱⲥ ⲉ̀Ⲡ̀ϭⲟⲓⲥ ⲡ̀ⲕⲁϩⲓ ⲧⲏⲣϥ.

Ϩⲱⲥ ⲉ̀Ⲡ̀ϭⲟⲓⲥ ⲥ̀ⲙⲟⲩ ⲉ̀ⲡⲉϥⲣⲁⲛ: ϩⲓϣⲉⲛⲛⲟⲩϥⲓ ⲙ̀ⲡⲉϥⲟⲩϫⲁⲓ ⲛ̀ⲉ̀ϩⲟⲟⲩ ϧⲁ ⲧ̀ϩⲏ ⲛ̀ⲉ̀ϩⲟⲟⲩ.

Ⲥⲁϫⲓ ⲙ̀ⲡⲉϥⲱ̀ⲟⲩ ϧⲉⲛ ⲛⲓⲉⲑⲛⲟⲥ: ⲛⲉⲙ ⲛⲉϥϣ̀ⲫⲏⲣⲓ ϧⲉⲛ ⲛⲓⲗⲁⲟⲥ ⲧⲏⲣⲟⲩ.

Ϫⲉ ⲟⲩⲛⲓϣϯ ⲡⲉ Ⲡ̀ϭⲟⲓⲥ ⲟⲩⲟϩ ϥ̀ⲥ̀ⲙⲁⲣⲱⲟⲩⲧ ⲉ̀ⲙⲁϣⲱ: ϥ̀ⲟⲓ ⲛ̀ϩⲟϯ ⲉ̀ϫⲉⲛ ⲛⲓⲛⲟⲩϯ ⲧⲏⲣⲟⲩ: Ⲁⲗⲗⲏⲗⲟⲩⲓⲁ.`,
    english: `Glory to You, O our God, Alleluia.

Oh, sing to the Lord a new song! Sing to the Lord, all the earth.

Sing to the Lord, bless His name; proclaim the good news of His salvation from day to day.

Declare His glory among the nations, His wonders among all peoples.

For the Lord is great and greatly to be blessed; He is to be feared above all gods: Alleluia.`,
    arabic: `المجد لك يا إلهنا، هلليلويا.

سبحوا الرب تسبيحاً جديداً، سبحي الرب أيتها الأرض كلها.

سبحوا الرب وباركوا اسمه، بشروا بخلاصه يوماً فيوماً.

أخبروا في الأمم بمجده، وفي جميع الشعوب بعجائبه.

لأن الرب عظيم هو ومبارك جداً، وهو مهوب على كل الآلهة: هلليلويا.`
  }
];

async function appendToGenreContent(
  db: ReturnType<typeof getFirestore>,
  storage: ReturnType<typeof getStorage>,
  genreId: string,
  hymnId: string,
  subGenreName?: string
) {
  const gRef = doc(db, 'genres', genreId);
  const gSnap = await getDoc(gRef);
  let content = gSnap.exists() ? (gSnap.data().content || '') : '';
  if (!content.includes(hymnId)) {
    if (subGenreName) {
      const header = `subGenre:${subGenreName}`;
      if (content.includes(header)) {
        content = content.replace(header, `${header}\n${hymnId}`);
      } else {
        content = content ? `${content.trim()}\n${header}\n${hymnId}` : `${header}\n${hymnId}`;
      }
    } else {
      content = content ? `${content.trim()}\n${hymnId}` : hymnId;
    }
    await setDoc(gRef, {
      content,
      contentUrl: `genres/content/${genreId}_content.txt`,
      updatedAt: serverTimestamp(),
    }, { merge: true });
    await uploadBytes(ref(storage, `genres/content/${genreId}_content.txt`), Buffer.from(content, 'utf-8'), {
      contentType: 'text/plain; charset=utf-8',
    });
    console.log(`✅ Updated genres/${genreId} content with ${hymnId}`);
  }
}

async function main() {
  console.log('🚀 Publishing Palm Sunday genre + 3 hymns...');
  const app = initializeApp(firebaseConfig);
  await signInAnonymously(getAuth(app));
  const storage = getStorage(app);
  const db = getFirestore(app);

  // 1. Create Palm Sunday genre (rank 5) and shift subsequent ranks
  const palmContent = 'major-evlogimenos';
  await setDoc(doc(db, 'genres', 'palm-sunday'), {
    id: 'palm-sunday',
    name: 'Palm Sunday',
    description: '',
    icon: 'Cross',
    backgroundUrl: 'genres/backgrounds/HolyWeek1.jpeg',
    content: palmContent,
    contentUrl: 'genres/content/palm-sunday_content.txt',
    rank: 5,
    active: true,
    cantorCloudActive: true,
    updatedAt: serverTimestamp(),
  }, { merge: true });
  await uploadBytes(ref(storage, 'genres/content/palm-sunday_content.txt'), Buffer.from(palmContent, 'utf-8'), {
    contentType: 'text/plain; charset=utf-8',
  });
  console.log('✅ Created genres/palm-sunday (rank 5)');

  const rankShifts: Record<string, number> = {
    'holy-week': 6,
    'resurrection': 7,
    'apostles-fast': 8,
    'midnight-praises': 9,
  };
  for (const [gid, rank] of Object.entries(rankShifts)) {
    await setDoc(doc(db, 'genres', gid), { rank, updatedAt: serverTimestamp() }, { merge: true });
  }
  console.log('✅ Updated liturgical ranks for subsequent genres.');

  // 2. Upload audio, lyrics, hymn & recording docs
  for (const h of hymns) {
    const recId = `${h.cantorId}_${h.id}`;
    const storageAudio = `tracks/${h.cantorId}/${recId}.mp3`;

    const buf = fs.readFileSync(h.localAudio);
    await uploadBytes(ref(storage, storageAudio), buf, {
      contentType: 'audio/mpeg',
      cacheControl: 'public, max-age=31536000',
    });
    console.log(`✅ Uploaded audio: ${storageAudio} (${(buf.length / 1024 / 1024).toFixed(2)} MB)`);

    await uploadBytes(ref(storage, `lyrics/coptic/${h.id}_coptic.md`), Buffer.from(h.coptic, 'utf-8'), { contentType: 'text/markdown; charset=utf-8' });
    await uploadBytes(ref(storage, `lyrics/english/${h.id}_english.md`), Buffer.from(h.english, 'utf-8'), { contentType: 'text/markdown; charset=utf-8' });
    await uploadBytes(ref(storage, `lyrics/arabic/${h.id}_arabic.md`), Buffer.from(h.arabic, 'utf-8'), { contentType: 'text/markdown; charset=utf-8' });

    await setDoc(doc(db, 'hymns', h.id), {
      id: h.id,
      name: h.name,
      description: '',
      genreId: h.genreId,
      ...(h.subGenreId ? { subGenreId: h.subGenreId } : {}),
      lyrics: {
        coptic: h.coptic,
        english: h.english,
        arabic: h.arabic,
      },
      lyricsCopticUrl: `lyrics/coptic/${h.id}_coptic.md`,
      lyricsEnglishUrl: `lyrics/english/${h.id}_english.md`,
      lyricsArabicUrl: `lyrics/arabic/${h.id}_arabic.md`,
      active: true,
      updatedAt: serverTimestamp(),
    }, { merge: true });
    console.log(`✅ Firestore hymn synced: ${h.id}`);

    await setDoc(doc(db, 'recordings', recId), {
      id: recId,
      hymnId: h.id,
      cantorId: h.cantorId,
      audioLength: h.audioLength,
      audioUrl: storageAudio,
      mode: 'listen',
      markers: [],
      lyricsMapping: [],
      active: true,
      updatedAt: serverTimestamp(),
    }, { merge: true });
    console.log(`✅ Firestore recording synced: ${recId}`);
  }

  // 3. Update genre contents
  await appendToGenreContent(db, storage, 'midnight-praises', 'major-teoi-enhikanos');
  await appendToGenreContent(db, storage, 'kiahk', 'major-hos', 'Midnight Praises');
  await appendToGenreContent(db, storage, 'lent', 'major-hos', 'Midnight Praises');

  console.log('🎉 Done!');
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
