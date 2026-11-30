import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes, getBytes } from 'firebase/storage';
import { getFirestore, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { firebaseConfig } from '../firebase/config';
import * as fs from 'fs';

const hymnId = 'annual-aspasmos-adam';
const recordingId = `cantor-ibrahim_${hymnId}`;
const audioLength = 599.75;
const localAudio = 'staging/kiahk_new/trimmed/cantor-ibrahim_annual-aspasmos-adam.mp3';
const storageAudio = `tracks/cantor-ibrahim/${recordingId}.mp3`;

const coptic = `Ⲟⲩⲛⲟϥ ⲙ̀ⲙⲟ Ⲙⲁⲣⲓⲁ: ϯⲃⲱⲕⲓ ⲟⲩⲟϩ Ϯⲙⲁⲩ: ϫⲉ ⲫⲏⲉⲧ ϧⲉⲛ ⲡⲉⲁ̀ⲙⲏⲣ: ⲛⲓⲁⲅⲅⲉⲗⲟⲥ ⲥⲉϩⲱⲥ ⲉ̀ⲣⲟϥ.

Ⲟⲩⲟϩ Ⲛⲓⲭⲉⲣⲟⲃⲓⲙ: ⲥⲉⲟⲩⲱϣⲧ ⲙ̀ⲙⲟϥ ⲁⲝⲓⲱⲥ: ⲛⲉⲙ Ⲛⲓⲥⲉⲣⲁⲫⲓⲙ ϧⲉⲛ ⲟⲩⲙⲉⲧⲁⲧⲙⲟⲩⲛⲕ.

Ⲙ̀ⲙⲟⲛ ⲛ̀ⲧⲁⲛ ⲛ̀ⲟⲩⲡⲁⲣⲣⲏⲥⲓⲁ: ϧⲁⲧⲉⲛ Ⲡⲉⲛϭⲟⲓⲥ Ⲓⲏⲥⲟⲩⲥ Ⲡⲓⲭ̀ⲣⲓⲥⲧⲟⲥ: ⲭⲱⲣⲓⲥ ⲛⲉⲧⲱⲃϩ ⲛⲉⲙ ⲛⲉⲡ̀ⲣⲉⲥⲃⲓⲁ: ⲱ̀ ⲧⲉⲛϭⲟⲓⲥ ⲛ̀ⲛⲏⲃ ⲧⲏⲣⲉⲛ Ϯⲑⲉⲟ̀ⲧⲟⲕⲟⲥ.

Ϩⲓⲛⲁ ⲛ̀ⲧⲉⲛϩⲱⲥ ⲉ̀ⲣⲟⲕ: ⲛⲉⲙ Ⲛⲓⲭⲉⲣⲟⲩⲃⲓⲙ ⲛⲉⲙ Ⲛⲓⲥⲉⲣⲁⲫⲓⲙ: ⲉⲛⲱϣ ⲉ̀ⲃⲟⲗ ⲉⲛϫⲱ ⲙ̀ⲙⲟⲥ.

Ϫⲉ ⲭ̀ⲟⲩⲁⲃ ⲭ̀ⲟⲩⲁⲃ ⲭ̀ⲟⲩⲁⲃ: Ⲡ̀ϭⲟⲓⲥ Ⲡⲓⲡⲁⲛⲧⲟⲕⲣⲁⲧⲱⲣ: ⲧ̀ⲫⲉ ⲛⲉⲙ ⲡ̀ⲕⲁϩⲓ ⲙⲉϩ ⲉ̀ⲃⲟⲗ: ϧⲉⲛ ⲡⲉⲕⲱ̀ⲟⲩ ⲛⲉⲙ ⲡⲉⲕⲧⲁⲓⲟ.

Ⲧⲉⲛϯϩⲟ ⲉ̀ⲣⲟⲕ ⲱ̀ Ⲩ̀ⲓⲟⲥ Ⲑⲉⲟⲥ: ⲉⲑⲣⲉⲕⲁ̀ⲣⲉϩ ⲉ̀ⲡ̀ⲱⲛϧ ⲙ̀ⲡⲉⲛⲡⲁⲧⲣⲓⲁⲣⲭⲏⲥ: ⲡⲁⲡⲁ Ⲁⲃⲃⲁ (...) ⲡⲓⲁⲣⲭⲏⲉ̀ⲣⲉⲩⲥ: ⲙⲁⲧⲁϫⲣⲟϥ ϩⲓϫⲉⲛ ⲡⲉϥⲑ̀ⲣⲟⲛⲟⲥ.

Ⲛⲉⲙ ⲡⲉϥⲕⲉϣ̀ⲫⲏⲣ ⲛ̀ⲗⲓⲧⲟⲩⲣⲅⲟⲥ: ⲡⲉⲛⲓⲱⲧ ⲉⲑⲟⲩⲁⲃ ⲛ̀ⲇⲓⲕⲉⲟⲥ Ⲁⲃⲃⲁ (...) ⲡⲓⲉ̀ⲡⲓⲥⲕⲟⲡⲟⲥ: ⲙⲁⲧⲁϫⲣⲟϥ ϩⲓϫⲉⲛ ⲡⲉϥⲑ̀ⲣⲟⲛⲟⲥ.`;

const english = `Rejoice O Mary, handmaiden and mother, for the angels praise Him, who is on your arms.

And the Cherubim, worthily worship Him, the Seraphim too, without ceasing.

We have no boldness before our Lord Jesus Christ, apart from your prayers and intercessions, O our lady the lady of us all the Theotokos.

That we may praise You, with the Cherubim and the Seraphim, proclaiming and saying:

“Holy, holy, holy, O Lord, the Pantocrator, heaven and earth are full of Your glory and honor.”

We ask You O Son of God, to keep the life of our patriarch, Pope Abba (...) the high priest, confirm him upon his throne.

And his partner in the liturgy, our holy righteous father, Abba (...) the bishop, confirm him upon his throne.`;

const arabic = `إفرحي يا مريم، العبدة والأم، لأن الذي في حجرك، الملائكة تسبحه.

والشاروبيم، يسجدون له بإستحقاق، والسِّرافيم، بغير فتور.

ليس لنا دالة عند ربنا يسوع المسيح، سوى طلباتك وشفاعتك، يا سيدتنا كلنا السيدة والدة الإله.

لكي نسبحك، مع الشاروبيم والسِّرافيم، صارخين قائلين:

"قدوس قدوس قدوس، أيها الرب الضابط الكل، السماء والأرض مملوءتان، من مجدك وكرامتك."

نسألك يا إبن الله، أن تحفظ حياة بطريركنا، البابا أنبا (...) رئيسُ الكهنة، ثبته على كرسيه.

وشريكه في الخدمة الرسولية، أبانا القديس البار، أنبا (...) الأسقف، ثبته على كرسيه.`;

async function main() {
  console.log('🚀 Publishing Annual Aspasmos Adam...');
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const storage = getStorage(app);
  const db = getFirestore(app);

  await signInAnonymously(auth);
  console.log('✅ Authenticated anonymously.');

  // 1. Upload audio & lyrics markdown files
  const buf = fs.readFileSync(localAudio);
  await uploadBytes(ref(storage, storageAudio), buf, {
    contentType: 'audio/mpeg',
    cacheControl: 'public, max-age=31536000'
  });
  console.log(`✅ Uploaded audio: ${storageAudio} (${(buf.length / 1024 / 1024).toFixed(2)} MB)`);

  await uploadBytes(ref(storage, `lyrics/coptic/${hymnId}_coptic.md`), Buffer.from(coptic, 'utf-8'), { contentType: 'text/markdown; charset=utf-8' });
  await uploadBytes(ref(storage, `lyrics/english/${hymnId}_english.md`), Buffer.from(english, 'utf-8'), { contentType: 'text/markdown; charset=utf-8' });
  await uploadBytes(ref(storage, `lyrics/arabic/${hymnId}_arabic.md`), Buffer.from(arabic, 'utf-8'), { contentType: 'text/markdown; charset=utf-8' });
  console.log('✅ Uploaded markdown lyrics.');

  // 2. Create/Update Hymn doc
  await setDoc(doc(db, 'hymns', hymnId), {
    id: hymnId,
    name: 'Annual Aspasmos Adam',
    genreId: ['kiahk'],
    genres: ['kiahk'],
    subGenreId: {
      kiahk: 'Liturgy'
    },
    active: true,
    description: 'Annual Aspasmos Adam (Ounof Emmo Maria), chanted also during the 3rd week of Kiahk.',
    lyrics: { coptic, english, arabic },
    lyricsCopticUrl: `lyrics/coptic/${hymnId}_coptic.md`,
    lyricsEnglishUrl: `lyrics/english/${hymnId}_english.md`,
    lyricsArabicUrl: `lyrics/arabic/${hymnId}_arabic.md`,
    updatedAt: serverTimestamp()
  }, { merge: true });
  console.log(`✅ Firestore hymn synced: ${hymnId}`);

  // 3. Create/Update Recording doc
  await setDoc(doc(db, 'recordings', recordingId), {
    id: recordingId,
    hymnId,
    cantorId: 'cantor-ibrahim',
    audioLength,
    audioUrl: storageAudio,
    mode: 'listen',
    markers: [],
    lyricsMapping: [],
    active: true,
    updatedAt: serverTimestamp()
  }, { merge: true });
  console.log(`✅ Firestore recording synced: ${recordingId}`);

  // 4. Update genres/kiahk content in Firestore and Storage
  const genreSnap = await getDoc(doc(db, 'genres', 'kiahk'));
  if (genreSnap.exists()) {
    let content: string = genreSnap.data().content || '';
    if (!content.includes(hymnId)) {
      if (content.includes('aspasmos-vatos-kiahk-3')) {
        content = content.replace('aspasmos-vatos-kiahk-3', `${hymnId}\naspasmos-vatos-kiahk-3`);
      } else {
        content += `\n${hymnId}`;
      }
      await setDoc(doc(db, 'genres', 'kiahk'), {
        content,
        updatedAt: serverTimestamp()
      }, { merge: true });
      console.log('✅ Updated genres/kiahk in Firestore.');

      try {
        await uploadBytes(ref(storage, 'genres/content/kiahk_content.txt'), Buffer.from(content, 'utf-8'), {
          contentType: 'text/plain; charset=utf-8'
        });
        console.log('✅ Updated genres/content/kiahk_content.txt in Storage.');
      } catch (e: any) {
        console.warn('⚠️ Could not update kiahk_content.txt:', e.message);
      }
    } else {
      console.log('ℹ️ genres/kiahk already contains annual-aspasmos-adam.');
    }
  }

  console.log('🎉 Done!');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
