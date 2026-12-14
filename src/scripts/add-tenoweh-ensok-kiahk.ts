import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes } from 'firebase/storage';
import { getFirestore, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { firebaseConfig } from '../firebase/config';
import * as fs from 'fs';

const hymnId = 'tenoweh-ensok-kiahk';
const cantorId = 'hics';
const recordingId = `${cantorId}_${hymnId}`;
const audioLength = 628.25;
const localAudio = 'staging/kiahk_new/trimmed/hics_tenoweh-ensok-kiahk.mp3';
const storageAudio = `tracks/${cantorId}/${recordingId}.mp3`;

const coptic = `Ⲧⲉⲛⲟⲩⲉϩ ⲛ̀ⲥⲱⲕ ϧⲉⲛ ⲡⲉⲛϩⲏⲧ ⲧⲏⲣϥ: ⲧⲉⲛⲉⲣϩⲟϯ ϧⲁ ⲧⲉⲕϩⲏ: ⲟⲩⲟϩ ⲧⲉⲛⲕⲱϯ ⲛ̀ⲥⲁ ⲡⲉⲕϩⲟ: Ⲫⲛⲟⲩϯ ⲙ̀ⲡⲉⲣϯϣⲓⲡⲓ ⲛⲁⲛ.

Ⲁⲗⲗⲁ ⲁ̀ⲣⲓⲟⲩⲓ̀ ⲛⲉⲙⲁⲛ: ⲕⲁⲧⲁ ⲧⲉⲕⲙⲉⲧⲉ̀ⲡⲓⲕⲏⲥ: ⲛⲉⲙ ⲕⲁⲧⲁ ⲡ̀ⲁ̀ϣⲁⲓ ⲛ̀ⲧⲉ ⲡⲉⲕⲛⲁⲓ: Ⲡ̀ϭⲟⲓⲥ ⲁ̀ⲣⲓⲃⲟⲏ̀ⲑⲓⲛ ⲉ̀ⲣⲟⲛ.

Ⲙⲁⲣⲉ ⲧⲉⲛⲡ̀ⲣⲟⲥⲉⲩⲭⲏ Ⲡⲉⲛⲛⲏⲃ: ⲓ̀ ⲉ̀ⲡ̀ϣⲱⲓ ⲙ̀ⲡⲉⲕⲙ̀ⲑⲟ: ⲙ̀ⲫ̀ⲣⲏϯ ⲛ̀ϩⲁⲛϭⲗⲓⲗ ⲛ̀ⲧⲉ ϩⲁⲛⲱⲓⲗⲓ: ⲛⲉⲙ ϩⲁⲛⲙⲁⲥⲓ ⲉⲩⲕⲉⲛⲓⲱ̀ⲟⲩⲧ.

Ⲙ̀ⲡⲉⲣⲉⲣⲡⲱⲃϣ ⲛ̀ϯⲇⲓⲁⲑⲏⲕⲏ: ⲑⲏⲉ̀ⲧⲁⲕⲥⲉⲙⲛⲏⲧⲥ ⲛⲉⲙ ⲛⲉⲛⲓⲟϯ: Ⲁⲃⲣⲁⲁⲙ Ⲓ̀ⲥⲁⲁⲕ Ⲓⲁⲕⲱⲃ: Ⲡⲓⲥⲣⲁⲏⲗ ⲡⲉⲉⲑⲟⲩⲁⲃ ⲛ̀ⲧⲁⲕ.

Ⲥ̀ⲙⲟⲩ ⲉ̀Ⲡ̀ϭⲟⲓⲥ ⲛⲓⲗⲁⲟⲥ ⲧⲏⲣⲟⲩ: ⲛⲓⲫⲩⲗⲏ ⲛⲓⲁⲥⲡⲓ ⲛ̀ⲗⲁⲥ: ϩⲱⲥ ⲉ̀ⲣⲟϥ ⲙⲁⲱ̀ⲟⲩ ⲛⲁϥ: ⲁ̀ⲣⲓϩⲟⲩⲟ̀ ϭⲁⲥϥ ϣⲁ ⲛⲓⲉ̀ⲛⲉϩ.

Ⲧⲱⲃϩ ⲙ̀Ⲡ̀ϭⲟⲓⲥ ⲉ̀ϩ̀ⲣⲏⲓ ⲉ̀ϫⲱⲛ: ⲱ̀ ⲡⲓϣⲟⲙⲧ ⲛ̀ⲁ̀ⲗⲟⲩ ⲛ̀ⲁ̀ⲅⲓⲟⲥ: Ⲥⲉⲇⲣⲁⲕ Ⲙⲓⲥⲁⲕ Ⲁⲃⲇⲉⲛⲁⲅⲱ: ⲛ̀ⲧⲉϥⲭⲁ ⲛⲉⲛⲛⲟⲃⲓ ⲛⲁⲛ ⲉ̀ⲃⲟⲗ.`;

const english = `We follow You with all our hearts, and we fear You, and we seek Your face, O God do not forsake us.

But rather deal with us, according to Your meekness, and according to Your great mercy, O Lord help us.

May our prayers ascend unto You, O our Master, like burnt offerings of lambs, and fatted calves.

Do not forget the covenant, which You have made with our fathers, Abraham Isaac and Jacob, Israel Your holy one.

Bless the Lord all you nations, the tribes and all kinds of tongues, praise Him and glorify Him, above all forever.

Pray to the Lord on our behalf, O three saintly children: Shadrach Meshach and Abednego, that He may forgive us our sins.`;

const arabic = `نتبعك بكل قلوبنا، ونخافك، ونطلب وجهك، يا الله لا تخزنا.

بل اصنع معنا، بحسب دعتك، وكثرة رحمتك، يا رب أعنَّا.

فلتصعد صلاتنا، أمامك يا سيدنا، مثل محرقات كباش، وعجول سِمان.

لا تنس العهد الذي، قطعته مع آبائنا، إبراهيم وإسحق ويعقوب، إسرائيل قديسك.

باركوا الرب يا جميع الشعوب، والقبائل ولغات الألسن، سبحوه ومجدوه، وزيدوه علواً إلى الآباد.

اطلبوا من الرب عنا، أيها الثلاثة فتية القديسين، سدراك وميساك وأبدناغو، ليغفر لنا خطايانا.`;

async function main() {
  console.log('🚀 Publishing Tenoweh Ensok (Kiahk)...');
  const app = initializeApp(firebaseConfig);
  await signInAnonymously(getAuth(app));
  const storage = getStorage(app);
  const db = getFirestore(app);

  // 1. Upload audio & lyrics markdown
  const buf = fs.readFileSync(localAudio);
  await uploadBytes(ref(storage, storageAudio), buf, {
    contentType: 'audio/mpeg',
    cacheControl: 'public, max-age=31536000',
  });
  console.log(`✅ Uploaded audio: ${storageAudio}`);

  await uploadBytes(ref(storage, `lyrics/coptic/${hymnId}_coptic.md`), Buffer.from(coptic, 'utf-8'), { contentType: 'text/markdown; charset=utf-8' });
  await uploadBytes(ref(storage, `lyrics/english/${hymnId}_english.md`), Buffer.from(english, 'utf-8'), { contentType: 'text/markdown; charset=utf-8' });
  await uploadBytes(ref(storage, `lyrics/arabic/${hymnId}_arabic.md`), Buffer.from(arabic, 'utf-8'), { contentType: 'text/markdown; charset=utf-8' });
  console.log('✅ Uploaded markdown lyrics.');

  // 2. Sync Hymn doc
  await setDoc(doc(db, 'hymns', hymnId), {
    id: hymnId,
    name: 'Tenoweh Ensok',
    genreId: ['kiahk'],
    subGenreId: {
      kiahk: 'Midnight Praises',
    },
    description: 'Tenoweh Ensok in the Kiahk tune (Midnight Praises).',
    lyrics: { coptic, english, arabic },
    lyricsCopticUrl: `lyrics/coptic/${hymnId}_coptic.md`,
    lyricsEnglishUrl: `lyrics/english/${hymnId}_english.md`,
    lyricsArabicUrl: `lyrics/arabic/${hymnId}_arabic.md`,
    active: true,
    updatedAt: serverTimestamp(),
  }, { merge: true });
  console.log(`✅ Firestore hymn synced: ${hymnId}`);

  // 3. Sync Recording doc
  await setDoc(doc(db, 'recordings', recordingId), {
    id: recordingId,
    hymnId,
    cantorId,
    audioLength,
    audioUrl: storageAudio,
    mode: 'listen',
    markers: [],
    lyricsMapping: [],
    active: true,
    updatedAt: serverTimestamp(),
  }, { merge: true });
  console.log(`✅ Firestore recording synced: ${recordingId}`);

  // 4. Update genres/kiahk content in Firestore and Storage
  const genreSnap = await getDoc(doc(db, 'genres', 'kiahk'));
  if (genreSnap.exists()) {
    let content: string = genreSnap.data().content || '';
    if (!content.includes(hymnId)) {
      if (content.includes('subGenre:Midnight Praises\n')) {
        content = content.replace('subGenre:Midnight Praises\n', `subGenre:Midnight Praises\n${hymnId}\n`);
      } else {
        content += `\nsubGenre:Midnight Praises\n${hymnId}\n`;
      }
      await setDoc(doc(db, 'genres', 'kiahk'), {
        content,
        updatedAt: serverTimestamp(),
      }, { merge: true });
      console.log('✅ Updated genres/kiahk in Firestore.');

      await uploadBytes(ref(storage, 'genres/content/kiahk_content.txt'), Buffer.from(content, 'utf-8'), {
        contentType: 'text/plain; charset=utf-8',
      });
      console.log('✅ Updated genres/content/kiahk_content.txt in Storage.');
    }
  }

  console.log('🎉 Done!');
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
