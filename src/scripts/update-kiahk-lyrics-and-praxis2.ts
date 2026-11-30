import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes } from 'firebase/storage';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { firebaseConfig } from '../firebase/config';
import * as fs from 'fs';
import { uploadCatalogToStorage } from './upload-catalog-to-storage';
import { execSync } from 'child_process';

async function main() {
  console.log('🚀 Updating Kiahk Hymn Lyrics & Adding Praxis Response Week 2...\n');

  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const storage = getStorage(app);
  const auth = getAuth(app);

  await signInAnonymously(auth);
  console.log('✅ Authenticated anonymously with Firebase.\n');

  // 1. Upload Praxis Response Week 2 audio to Firebase Storage
  const praxis2LocalPath = 'staging/kiahk_new/trimmed/praxis_response_2_ibrahim.mp3';
  const praxis2StoragePath = 'tracks/cantor-ibrahim/cantor-ibrahim_praxis-response-kiahk-2.mp3';
  const fileBuf = fs.readFileSync(praxis2LocalPath);
  const sRef = ref(storage, praxis2StoragePath);
  await uploadBytes(sRef, fileBuf, { contentType: 'audio/mpeg' });
  console.log(`☁️ Uploaded: ${praxis2StoragePath} (${(fileBuf.length / (1024 * 1024)).toFixed(2)} MB)`);

  // Compute duration
  const durStr = execSync(`ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${praxis2LocalPath}"`).toString().trim();
  const praxis2Duration = parseFloat(durStr);
  console.log(`   Duration: ${praxis2Duration.toFixed(2)}s`);

  // 2. Upsert Recording for Praxis Response Week 2
  const recDoc = {
    id: 'cantor-ibrahim_praxis-response-kiahk-2',
    hymnId: 'praxis-response-kiahk-2',
    cantorId: 'cantor-ibrahim',
    audioUrl: praxis2StoragePath,
    audioLength: praxis2Duration,
    markers: [],
    lyricsMapping: [],
    active: true,
    mode: 'listen',
    cantorCloudActive: true,
    updatedAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'recordings', recDoc.id), recDoc, { merge: true });
  console.log(`🎵 Synced recording: recordings/${recDoc.id}`);

  // 3. Define Hymn Updates
  const HYMN_UPDATES = [
    {
      id: 'intro-doxologies-kiahk',
      name: 'Kiahk Intro to Doxologies',
      subGenre: 'General',
      lyrics: {
        coptic: `Ϧⲉⲛ Ⲡⲭ̅ⲥ̅ Ⲓⲏ̅ⲥ̅ ⲡⲉⲛⲟ̅ⲥ̅: Ⲁⲙⲏⲛ ⲁ̅ⲗ̅.

Ⲭⲉⲣⲉ ⲛⲉ ⲧⲉⲛϯϩⲟ ⲉ̀ⲣⲟ: ⲱ̀ ⲑⲏⲉ̅ⲑ̅ⲩ̅ ⲉⲑⲙⲉϩ ⲛ̀ⲱ̀ⲟⲩ: ⲉ̀ⲧⲟⲓ ⲙ̀Ⲡⲁⲣⲑⲉⲛⲟⲥ ⲛ̀ⲥⲏⲟⲩ ⲛⲓⲃⲉⲛ: ϯⲙⲁⲥⲛⲟⲩϯ ⲑ̀ⲙⲁⲩ ⲙ̀Ⲡⲭ̅ⲥ̅.

Ⲁⲛⲓⲟⲩⲓ̀ ⲛ̀ⲧⲉⲡ̀ⲣⲟⲥⲉ̀ⲩⲭⲏ: ⲉ̀ⲡ̀ϣⲱⲓ ϩⲁ ⲡⲉϣⲏⲣⲓ ⲙ̀ⲙⲉⲛⲣⲓⲧ: ⲛ̀ⲧⲉϥⲭⲁ ⲛⲉⲛⲛⲟⲃⲓ ⲛⲁⲛ ⲉ̀ⲃⲟⲗ.

Ⲭⲉⲣⲉ ⲑⲏⲉ̀ⲧⲁⲥⲙⲓⲥⲓ ⲛⲁⲛ: ⲙ̀ⲡⲓⲞⲩⲱⲓⲛⲓ ⲛ̀ⲧⲁⲫ̀ⲙⲏⲓ: Ⲡⲭ̅ⲥ̅ ⲡⲉⲛⲚⲟⲩϯ: ϯⲠⲁⲣⲑⲉⲛⲟⲥ ⲉ̅ⲑ̅ⲩ̅.

Ⲙⲁϯϩⲟ ⲙ̀Ⲡⲟ̅ⲥ̅ ⲉ̀ϩ̀ⲣⲏⲓ ⲉ̀ϫⲱⲛ: ⲛ̀ⲧⲉϥⲉ̀ⲣ ⲟⲩⲛⲁⲓ ⲛⲉⲙ ⲛⲉⲛⲯⲩⲭⲏ: ⲛ̀ⲧⲉϥⲭⲁ ⲛⲉⲛⲛⲟⲃⲓ ⲛⲁⲛ ⲉ̀ⲃⲟⲗ.

ϮⲠⲁⲣⲑⲉⲛⲟⲥ Ⲙⲁⲣⲓⲁⲙ: ϯⲑⲉⲟⲧⲟⲕⲟⲥ ⲉ̅ⲑ̅ⲩ̅: ϯⲡ̀ⲣⲟⲥⲧⲁⲧⲏⲥ ⲉ̀ⲧⲉⲛϩⲟⲧ: ⲛ̀ⲧⲉ ⲡ̀ⲅⲉⲛⲟⲥ ⲛ̀ⲧⲉ ϯⲙⲉⲧⲣⲱⲙⲓ.

Ⲁⲣⲓⲡ̀ⲣⲉⲥⲃⲉⲩⲓⲛ ⲉ̀ϩ̀ⲣⲏⲓ ⲉϫⲱⲛ: ⲛⲁϩⲣⲉⲛ Ⲡⲭ̅ⲥ̅ ⲫⲏⲉ̀ⲧⲁⲣⲉ̀ϫⲫⲟϥ: ϩⲟⲡⲱⲥ ⲛ̀ⲧⲉϥⲉ̀ⲣϩ̀ⲙⲟⲧ ⲛⲁⲛ: ⲙ̀ⲡ̀ⲭⲱ ⲉ̀ⲃⲟⲗ ⲛ̀ⲧⲉ ⲛⲉⲛⲛⲟⲃⲓ.

Ⲭⲉⲣⲉ ⲛⲉ ⲱ̀ ϯⲠⲁⲣⲑⲉⲛⲟⲥ: ϯⲟⲩⲣⲱ ⲙ̀ⲙⲏⲓ ⲛ̀ⲁ̀ⲗⲏⲑⲓⲛⲏ: ⲭⲉⲣⲉ ⲡ̀ϣⲟⲩϣⲟⲩ ⲛ̀ⲧⲉ ⲡⲉⲛⲅⲉⲛⲟⲥ: ⲁⲣⲉϫ̀ⲫⲟ ⲛⲁⲛ ⲛ̀Ⲉⲙⲙⲁⲛⲟⲩⲏⲗ.

Ⲧⲉⲛϯϩⲟ ⲁ̀ⲣⲉⲡⲉⲛⲙⲉⲩⲓ̀: ⲱ̀ ϯⲡ̀ⲣⲟⲥⲧⲁⲧⲏⲥ ⲉ̀ⲧⲉⲛϩⲟⲧ: ⲛⲁϩⲣⲉⲛ ⲡⲉⲛⲟ̅ⲥ̅ Ⲓⲏ̅ⲥ̅ Ⲡⲭ̅ⲥ̅: ⲛ̀ⲧⲉϥⲭⲁ ⲛⲉⲛⲛⲟⲃⲓ ⲛⲁⲛ ⲉ̀ⲃⲟⲗ.`,
        arabic: `بالمسيح يسوع ربنا. آمين الليلويا.

السلام لكِ نسألكِ: أيتها القديسة الممتلئة مجداً، العذراء كل حين، والدة الإله، أم المسيح.

أصعدي صلواتنا إلى ابنكِ الحبيب، ليغفر لنا خطايانا.

السلام للتي ولدت لنا النور الحقيقي، المسيح إلهنا، العذراء القديسة.

اسألي الرب عنا، ليصنع رحمة مع نفوسنا، ويغفر لنا خطايانا.

أيتها العذراء مريم، والدة الإله القديسة، الشفيعة المؤتمنة، لجنس البشر.

اشفعي فينا أمام المسيح الذي ولدته، لكي ينعم لنا بمغفرة خطايانا.

السلام لكِ أيتها العذراء، الملكة الحقيقية الحقانية، السلام لفخر جنسنا، ولدتِ لنا عمانوئيل.

نسألكِ اذكرينا، أيتها الشفيعة المؤتمنة، أمام ربنا يسوع المسيح، ليغفر لنا خطايانا.`,
        english: `In Christ Jesus our Lord. Amen Alleluia.

Hail to you we ask you, O saint full of glory, the ever-Virgin, Mother of God Mother of Christ.

Lift our prayers, to your beloved Son, that He may forgive us our sins.

Hail to her who gave birth, to the true Light, Christ our God, the saintly Virgin.

Ask the Lord on our behalf, to have mercy upon our souls, and that He may forgive us our sins.

O Virgin Mary, the holy Mother of God, the trusted advocate, of the human race.

Intercede on our behalf, before Christ to whom you gave birth, that He may grant us the forgiveness of our sins.

Hail to you O Virgin, the very and true queen, hail to the pride of our race, who gave birth to Emmanuel.

We ask you to remember us, O our trusted advocate, before our Lord Jesus Christ, that He may forgive us our sins.`,
      },
    },
    {
      id: 'praxis-response-kiahk-1',
      name: 'Kiahk Praxis Response (Week 1 & 3)',
      subGenre: 'Liturgy',
      lyrics: {
        coptic: `Ⲭⲉⲣⲉ Ⲅⲁⲃⲣⲓⲏⲗ: ⲡⲓⲛⲓϣϯ ⲛ̀ⲁⲣⲭⲏⲁⲅⲅⲉⲗⲟⲥ: ⲭⲉⲣⲉ ⲫⲏⲉ̀ⲧⲁϥϩⲓϣⲉⲛⲛⲟⲩϥⲓ: ⲙ̀Ⲙⲁⲣⲓⲁ Ϯⲡⲁⲣⲑⲉⲛⲟⲥ.

Ⲕ̀ⲥ̀ⲙⲁⲣⲱⲟⲩⲧ ⲁ̀ⲗⲏⲑⲱⲥ: ⲛⲉⲙ Ⲡⲉⲕⲓⲱⲧ ⲛ̀ⲁ̀ⲅⲁⲑⲟⲥ: ⲛⲉⲙ Ⲡⲓⲡ̀ⲛⲉⲩⲙⲁ ⲉⲑⲟⲩⲁⲃ: ϫⲉ ⲁⲕⲓ̀ ⲁⲕⲥⲱϯ ⲙ̀ⲙⲟⲛ: Ⲛⲁⲓ ⲛⲁⲛ.`,
        arabic: `السلام لغبريال، رئيس الملائكة العظيم، السلام للذي بشَّر، مريم العذراء.

مبارك أنت بالحقيقة، مع أبيك الصالح، والروح القدس، لأنك أتيت وخلصتنا: ارحمنا.`,
        english: `Hail to Gabriel, the great archangel, hail to the announcer, of the Virgin Mary.

Blessed are You indeed, with Your good Father, and the Holy Spirit, for You have come and saved us: Have mercy on us.`,
      },
    },
    {
      id: 'praxis-response-kiahk-2',
      name: 'Kiahk Praxis Response (Week 2)',
      subGenre: 'Liturgy',
      lyrics: {
        coptic: `Ⲭⲉⲣⲉ Ⲅⲁⲃⲣⲓⲏⲗ ⲡⲓϥⲁⲓϣⲉⲛⲛⲟⲩϥⲓ: ⲡⲓⲛⲓϣϯ ϧⲉⲛ ⲛⲓⲁⲅⲅⲉⲗⲟⲥ: ⲛⲉⲙ ⲛⲓⲧⲁⲅⲙⲁ ⲉⲑⲟⲩⲁⲃ ⲉⲧϭⲟⲥⲓ: ⲉⲧϥⲁⲓ ϧⲁ ⲧ̀ⲥⲏϥⲓ ⲛ̀ϣⲁϩ ⲛ̀ⲭ̀ⲣⲱⲙ.

Ⲕ̀ⲥ̀ⲙⲁⲣⲱⲟⲩⲧ ⲁ̀ⲗⲏⲑⲱⲥ: ⲛⲉⲙ Ⲡⲉⲕⲓⲱⲧ ⲛ̀ⲁ̀ⲅⲁⲑⲟⲥ: ⲛⲉⲙ Ⲡⲓⲡ̀ⲛⲉⲩⲙⲁ ⲉⲑⲟⲩⲁⲃ: ϫⲉ ⲁⲕⲓ̀ ⲁⲕⲥⲱϯ ⲙ̀ⲙⲟⲛ: Ⲛⲁⲓ ⲛⲁⲛ.`,
        arabic: `السلام لغبريال المبشر، العظيم في الملائكة، والطغمات المقدسة العلوية، الحامل السيف الملتهب ناراً.

مبارك أنت بالحقيقة، مع أبيك الصالح، والروح القدس، لأنك أتيت وخلصتنا: ارحمنا.`,
        english: `Hail to Gabriel the announcer, the great among the angels, and the holy orders on high, who carry flaming fiery swords.

Blessed are You indeed, with Your good Father, and the Holy Spirit, for You have come and saved us: Have mercy on us.`,
      },
    },
    {
      id: 'praxis-response-kiahk-4',
      name: 'Kiahk Praxis Response (Week 4)',
      subGenre: 'Liturgy',
      lyrics: {
        coptic: `Ⲭⲉⲣⲉ ⲛⲉ Ⲙⲁⲣⲓⲁ: ϧⲉⲛ ⲟⲩⲭⲉⲣⲉ ⲉϥⲟⲩⲁⲃ: ⲭⲉⲣⲉ ⲛⲉ Ⲙⲁⲣⲓⲁ: ⲑ̀ⲙⲁⲩ ⲙ̀ⲫⲏⲈ̀ⲑⲟⲩⲁⲃ.

Ⲕ̀ⲥ̀ⲙⲁⲣⲱⲟⲩⲧ ⲁ̀ⲗⲏⲑⲱⲥ: ⲛⲉⲙ Ⲡⲉⲕⲓⲱⲧ ⲛ̀ⲁ̀ⲅⲁⲑⲟⲥ: ⲛⲉⲙ Ⲡⲓⲡ̀ⲛⲉⲩⲙⲁ ⲉⲑⲟⲩⲁⲃ: ϫⲉ ⲁⲕⲓ̀ ⲁⲕⲥⲱϯ ⲙ̀ⲙⲟⲛ: Ⲛⲁⲓ ⲛⲁⲛ.`,
        arabic: `السلام لكِ يا مريم، سلاماً مقدساً، السلام لكِ يا مريم، أم القدوس.

مبارك أنت بالحقيقة، مع أبيك الصالح، والروح القدس، لأنك أتيت وخلصتنا: ارحمنا.`,
        english: `Hail to you O Mary, a holy hail, hail to you O Mary, the Mother of the Holy.

Blessed are You indeed, with Your good Father, and the Holy Spirit, for You have come and saved us: Have mercy on us.`,
      },
    },
    {
      id: 'aspasmos-adam-kiahk-1',
      name: 'Kiahk Aspasmos Adam (Week 1)',
      subGenre: 'Liturgy',
      lyrics: {
        coptic: `Ⲍⲁⲭⲁⲣⲓⲁⲥ ⲡⲓⲟⲩⲏⲃ: ⲡ̀ϣⲏⲣⲓ ⲙ̀Ⲃⲁⲣⲁⲭⲓⲁⲥ: ⲉϥⲭⲏ ϧⲉⲛ ⲡⲓⲉⲣⲫⲉⲓ: ⲉϥⲧⲁⲗⲉ ⲟⲩⲥ̀ⲑⲟⲓⲛⲟⲩϥⲓ ⲉ̀ⲡ̀ϣⲱⲓ.

Ⲉ̀ⲧⲁϥⲛⲁⲩ ⲉ̀ⲡⲓⲟⲩⲱⲓⲛⲓ: ⲉⲧⲭⲏ ϧⲉⲛ ⲡⲉϥϩⲟ: ⲁϥⲉⲣϩⲟϯ ⲟⲩⲟϩ ⲁϥϩⲉⲓ: ϧⲁⲣⲁⲧⲟⲩ ⲛ̀ⲛⲉϥϭⲁⲗⲁⲩϫ.

ϩⲓⲛⲁ ⲛ̀ⲧⲉⲛϩⲱⲥ ⲉ̀ⲣⲟⲕ: ⲛⲉⲙ ⲛⲓⲭⲉⲣⲟⲩⲃⲓⲙ: ⲛⲉⲙ ⲛⲓⲥⲉⲣⲁⲫⲓⲙ: ⲉⲛⲱϣ ⲉ̀ⲃⲟⲗ ⲉⲛϫⲱ ⲙ̀ⲙⲟⲥ.

Ϫⲉ ⲭ̀ⲟⲩⲁⲃ ⲭ̀ⲟⲩⲁⲃ ⲭ̀ⲟⲩⲁⲃ: Ⲡ̀ϭⲟⲓⲥ ⲡⲓⲡⲁⲛⲧⲟⲕⲣⲁⲧⲱⲣ: ⲧ̀ⲫⲉ ⲛⲉⲙ ⲡ̀ⲕⲁϩⲓ ⲙⲉϩ ⲉ̀ⲃⲟⲗ: ϧⲉⲛ ⲡⲉⲕⲱ̀ⲟⲩ ⲛⲉⲙ ⲡⲉⲕⲧⲁⲓⲟ.`,
        arabic: `زكريا الكاهن ابن براخيا، فيما هو في الهيكل يرفع البخور.

لما رأى النور الكائن في وجهه، خاف وسقط تحت رجليه.

لكي نسبحك مع الشاروبيم والسيرافيم، صارخين قائلين:

قدوس قدوس قدوس، أيها الرب الضابط الكل، السماء والأرض مملوءتان من مجدك وكرامتك.`,
        english: `Zechariah the priest, son of Berachiah, was in the temple offering incense.

When he saw the light, which was in his face, he was terrified and fell down to his feet.

That we may praise You with the cherubim and the seraphim, proclaiming and saying:

Holy, holy, holy, O Lord, the Pantocrator, heaven and earth are full of Your glory and Your honor.`,
      },
    },
    {
      id: 'aspasmos-watos-kiahk-1',
      name: 'Kiahk Aspasmos Watos (Week 1)',
      subGenre: 'Liturgy',
      lyrics: {
        coptic: `Ⲅⲁⲃⲣⲓⲏⲗ ⲡⲓⲁⲅⲅⲉⲗⲟⲥ: ⲁϥϩⲓϣⲉⲛⲛⲟⲩϥⲓ ⲛ̀ϯⲡⲁⲣⲑⲉⲛⲟⲥ: ϫⲉ ⲭⲉⲣⲉ ⲑⲏⲉⲑⲙⲉϩ ⲛ̀ϩ̀ⲙⲟⲧ: ⲟⲩⲟϩ Ⲡ̀ϭⲟⲓⲥ ϣⲟⲡ ⲛⲉⲙⲉ.

Ⲧⲉⲣⲁⲉⲣⲃⲟⲕⲓ ⲟⲩⲟϩ ⲛ̀ⲧⲉⲙⲓⲥⲓ ⲛ̀ⲟⲩϣⲏⲣⲓ: ⲉⲩⲉⲙⲟⲩϯ ⲉⲡⲉϥⲣⲁⲛ ϫⲉ Ⲓⲏⲥⲟⲩⲥ: ⲁⲥⲉⲣⲟⲩⲱ ⲛ̀ϫⲉ ϯⲥⲁⲃⲉ: ⲡⲉⲧⲉϩⲛⲁⲕ Ⲡ̀ϭⲟⲓⲥ ⲙⲁⲣⲉϥϣⲱⲡⲓ.

Ⲁⲗⲗⲏⲗⲟⲩⲓⲁ ⲁⲗⲗⲏⲗⲟⲩⲓⲁ ⲁⲗⲗⲏⲗⲟⲩⲓⲁ: ⲡⲓⲙⲓⲥⲓ ⲉ̀ⲃⲟⲗ ϧⲉⲛ ⲫ̀ⲓⲱⲧ: ϧⲁϫⲱⲟⲩ ⲛ̀ⲛⲓⲉ̀ⲱⲛ ⲧⲏⲣⲟⲩ: ⲥⲱϯ ⲙ̀ⲙⲟⲛ ⲟⲩⲟϩ ⲛⲁⲓ ⲛⲁⲛ.

Ⲁⲅⲓⲟⲥ ⲁⲅⲓⲟⲥ ⲁⲅⲓⲟⲥ: Ⲕⲩⲣⲓⲟⲥ ⲥⲁⲃⲁⲱⲑ: ⲡ̀ⲗⲏⲣⲏⲥ ⲟ ⲟⲩⲣⲁⲛⲟⲥ: ⲕⲉ ⲏ ⲅⲏ ⲧⲏⲥ ⲁⲅⲓⲁⲥ ⲥⲟⲩ ⲇⲟⲝⲏⲥ.`,
        arabic: `غبريال الملاك، بشر العذراء قائلاً: افرحي يا ممتلئة نعمة الرب معكِ.

ستحبلين وتلدين ابناً، ويدعى اسمه يسوع، فأجابت الحكيمة: لتكن مشيئتك يا رب.

الليلوبا الليلويا الليلويا، المولود من الآب قبل كل الدهور، خلصنا وارحمنا.

قدوس قدوس قدوس، رب الصاباؤوت، السماء والأرض مملوءتان من مجدك الأقدس.`,
        english: `Gabriel the angel announced glad tidings to the Virgin, saying: Hail, O full of grace, the Lord is with you.

You will conceive and give birth to a Son, His name shall be called Jesus, so the wise answered: Your will Lord, let it be.

Alleluia, Alleluia, Alleluia: Who was born of the Father before all the ages, save us and have mercy upon us.

Holy, holy, holy, Lord of hosts, heaven and earth are full of Your holy glory.`,
      },
    },
    {
      id: 'aspasmos-adam-kiahk-2',
      name: 'Kiahk Aspasmos Adam (Week 2)',
      subGenre: 'Liturgy',
      lyrics: {
        coptic: `Ⲛ̀ⲑⲟⲕ ⲟⲛ ⲁⲕϩⲱⲗ: ϣⲁ ⲑⲏⲉ̀ⲑⲟⲩⲁⲃ Ⲙⲁⲣⲓⲁ: ⲁⲕϩⲓϣⲉⲛⲛⲟⲩϥⲓ ⲛⲁⲥ: ⲙ̀ⲫ̀ⲣⲁϣⲓ ⲙ̀ⲡⲓⲕⲟⲥⲙⲟⲥ.

Ⲟⲩⲟϩ ⲁⲕⲱϣ ⲉ̀ⲃⲟⲗ ⲉ̀ⲣⲟⲥ: ϧⲉⲛ ⲟⲩⲥ̀ⲙⲏ ⲛ̀ⲑⲉⲗⲏⲗ: ϫⲉ ⲭⲉⲣⲉ ⲑⲏⲉ̀ⲑⲙⲉϩ ⲛ̀ϩ̀ⲙⲟⲧ: ⲟⲩⲟϩ Ⲡ̀ϭⲟⲓⲥ ϣⲟⲡ ⲛⲉⲙⲉ.

ϩⲓⲛⲁ ⲛ̀ⲧⲉⲛϩⲱⲥ ⲉ̀ⲣⲟⲕ: ⲛⲉⲙ ⲛⲓⲭⲉⲣⲟⲩⲃⲓⲙ: ⲛⲉⲙ ⲛⲓⲥⲉⲣⲁⲫⲓⲙ: ⲉⲛⲱϣ ⲉ̀ⲃⲟⲗ ⲉⲛϫⲱ ⲙ̀ⲙⲟⲥ.

Ϫⲉ ⲭ̀ⲟⲩⲁⲃ ⲭ̀ⲟⲩⲁⲃ ⲭ̀ⲟⲩⲁⲃ: Ⲡ̀ϭⲟⲓⲥ ⲡⲓⲡⲁⲛⲧⲟⲕⲣⲁⲧⲱⲣ: ⲧ̀ⲫⲉ ⲛⲉⲙ ⲡ̀ⲕⲁϩⲓ ⲙⲉϩ ⲉ̀ⲃⲟⲗ: ϧⲉⲛ ⲡⲉⲕⲱ̀ⲟⲩ ⲛⲉⲙ ⲡⲉⲕⲧⲁⲓⲟ.`,
        arabic: `أنت أيضاً طرت إلى القديسة مريم، وبشرتها بفرح العالم.

وصرخت إليها بصوت التهليل قائلاً: السلام لكِ يا ممتلئة نعمة والرب معكِ.

لكي نسبحك مع الشاروبيم والسيرافيم، صارخين قائلين:

قدوس قدوس قدوس، أيها الرب الضابط الكل، السماء والأرض مملوءتان من مجدك وكرامتك.`,
        english: `You also flew to Saint Mary, and announced to her glad tidings of the joy of the world.

And You cried out to her, with a voice of joy, saying: “Hail, O full of grace, the Lord is with you.”

That we may praise You with the cherubim and the seraphim, proclaiming and saying:

Holy, holy, holy, O Lord, the Pantocrator, heaven and earth are full of Your glory and Your honor.`,
      },
    },
    {
      id: 'aspasmos-watos-kiahk-3',
      name: 'Kiahk Aspasmos Watos (Week 3)',
      subGenre: 'Liturgy',
      lyrics: {
        coptic: `Ⲟⲩⲟϩ Ⲍⲁⲭⲁⲣⲓⲁⲥ ⲡⲓⲟⲩⲏⲃ: ⲛ̀ⲑⲟⲕ ⲁⲕϩⲓϣⲉⲛⲛⲟⲩϥⲓ ⲛⲁϥ: ϧⲉⲛ ⲡ̀ϫⲓⲛⲙⲓⲥⲓ ⲙ̀ⲡⲓⲡ̀ⲣⲟⲇⲣⲟⲙⲟⲥ: Ⲓⲱⲁⲛⲛⲏⲥ ⲡⲓⲣⲉϥϯⲱⲙⲥ.

Ⲁⲗⲗⲏⲗⲟⲩⲓⲁ ⲁⲗⲗⲏⲗⲟⲩⲓⲁ ⲁⲗⲗⲏⲗⲟⲩⲓⲁ: ⲡⲓⲙⲓⲥⲓ ⲉ̀ⲃⲟⲗ ϧⲉⲛ ⲫ̀ⲓⲱⲧ: ϧⲁϫⲱⲟⲩ ⲛ̀ⲛⲓⲉ̀ⲱⲛ ⲧⲏⲣⲟⲩ: ⲥⲱϯ ⲙ̀ⲙⲟⲛ ⲟⲩⲟϩ ⲛⲁⲓ ⲛⲁⲛ.

Ⲁⲅⲓⲟⲥ ⲁⲅⲓⲟⲥ ⲁⲅⲓⲟⲥ: Ⲕⲩⲣⲓⲟⲥ ⲥⲁⲃⲁⲱⲑ: ⲡ̀ⲗⲏⲣⲏⲥ ⲟ ⲟⲩⲣⲁⲛⲟⲥ: ⲕⲉ ⲏ ⲅⲏ ⲧⲏⲥ ⲁⲅⲓⲁⲥ ⲥⲟⲩ ⲇⲟⲝⲏⲥ.`,
        arabic: `وزكريا الكاهن، أنتَ بشرته بميلاد السابق، يوحنا المعمدان.

الليلوبا الليلويا الليلويا، المولود من الآب قبل كل الدهور، خلصنا وارحمنا.

قدوس قدوس قدوس، رب الصاباؤوت، السماء والأرض مملوءتان من مجدك الأقدس.`,
        english: `You announced glad tidings to Zacharias the priest of the birth of the forerunner, John the Baptist.

Alleluia, Alleluia, Alleluia: Who was born of the Father before all the ages, save us and have mercy upon us.

Holy, holy, holy, Lord of hosts, heaven and earth are full of Your holy glory.`,
      },
    },
    {
      id: 'aspasmos-adam-kiahk-4',
      name: 'Kiahk Aspasmos Adam (Week 4)',
      subGenre: 'Liturgy',
      lyrics: {
        coptic: `Ⲟⲩⲟⲩⲱⲓⲛⲓ ⲡⲉ Ⲫ̀ⲛⲟⲩϯ: ⲉϥϣⲟⲡ ϧⲉⲛ ⲡⲓⲟⲩⲱⲓⲛⲓ: ϩⲁⲛⲁⲅⲅⲉⲗⲟⲥ ⲛ̀ⲟⲩⲱⲓⲛⲓ: ⲉⲧⲉⲣϩⲩⲙⲛⲟⲥ ⲉ̀ⲣⲟϥ.

Ⲁⲡⲓⲟⲩⲱⲓⲛⲓ ϣⲁⲓ: ⲉ̀ⲃⲟⲗ ϧⲉⲛ Ⲙⲁⲣⲓⲁ: ⲁ̀ Ⲉ̀ⲗⲓⲥⲁⲃⲉⲧ ⲙⲓⲥⲓ: ⲙ̀ⲡⲓⲡ̀ⲣⲟⲇⲣⲟⲙⲟⲥ.

ϩⲓⲛⲁ ⲛ̀ⲧⲉⲛϩⲱⲥ ⲉ̀ⲣⲟⲕ: ⲛⲉⲙ ⲛⲓⲭⲉⲣⲟⲩⲃⲓⲙ: ⲛⲉⲙ ⲛⲓⲥⲉⲣⲁⲫⲓⲙ: ⲉⲛⲱϣ ⲉ̀ⲃⲟⲗ ⲉⲛϫⲱ ⲙ̀ⲙⲟⲥ.

Ϫⲉ ⲭ̀ⲟⲩⲁⲃ ⲭ̀ⲟⲩⲁⲃ ⲭ̀ⲟⲩⲁⲃ: Ⲡ̀ϭⲟⲓⲥ ⲡⲓⲡⲁⲛⲧⲟⲕⲣⲁⲧⲱⲣ: ⲧ̀ⲫⲉ ⲛⲉⲙ ⲡ̀ⲕⲁϩⲓ ⲙⲉϩ ⲉ̀ⲃⲟⲗ: ϧⲉⲛ ⲡⲉⲕⲱ̀ⲟⲩ ⲛⲉⲙ ⲡⲉⲕⲧⲁⲓⲟ.`,
        arabic: `الله هو نور، وساكن في النور، تسبحه ملائكة النور.

النور أشرق، من مريم، وأليصابات ولدت السابق.

لكي نسبحك مع الشاروبيم والسيرافيم، صارخين قائلين:

قدوس قدوس قدوس، أيها الرب الضابط الكل، السماء والأرض مملوءتان من مجدك وكرامتك.`,
        english: `God is light, He abides in light, and the angels of light sing unto Him.

The light has shone from Mary, and Elizabeth gave birth to the forerunner.

That we may praise You with the cherubim and the seraphim, proclaiming and saying:

Holy, holy, holy, O Lord, the Pantocrator, heaven and earth are full of Your glory and Your honor.`,
      },
    },
  ];

  console.log('\n📄 Writing Hymn documents to Cloud Firestore...');
  for (const h of HYMN_UPDATES) {
    const hymnDoc = {
      id: h.id,
      name: h.name,
      genreId: ['kiahk'],
      subGenreId: { kiahk: h.subGenre },
      description: '',
      lyrics: h.lyrics,
      lyricsEnglishUrl: `lyrics/english/${h.id}_english.md`,
      lyricsCopticUrl: `lyrics/coptic/${h.id}_coptic.md`,
      lyricsArabicUrl: `lyrics/arabic/${h.id}_arabic.md`,
      cantorCloudActive: true,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'hymns', h.id), hymnDoc, { merge: true });
    console.log(`  ✅ Synced hymn: hymns/${h.id} -> "${h.name}"`);
  }

  // 4. Update genres/kiahk content layout in Cloud Firestore
  console.log('\n🗂️ Updating Kiahk subgenre layout in Cloud Firestore...');
  const newKiahkContent = [
    'subGenre:General',
    'intro-doxologies-kiahk',
    'doxology-1-kiahk',
    'subGenre:Liturgy',
    'psalm-150-kiahk',
    'je-efesmaroout-kiahk-weekdays',
    'ti-parthenos-kiahk-weekdays',
    'je-efesmaroout-kiahk-weekends',
    'ef-emepsha-ghar-kiahk-weekends',
    'praxis-response-kiahk-1',
    'praxis-response-kiahk-2',
    'praxis-response-kiahk-4',
    'kiahk-mohayar',
    'aspasmos-adam-kiahk-1',
    'aspasmos-watos-kiahk-1',
    'aspasmos-adam-kiahk-2',
    'aspasmos-watos-kiahk-3',
    'aspasmos-adam-kiahk-4',
    'subGenre:Vespers Praises',
    'alleluia-al-asr',
    'roumi-1',
    'moaqab-1',
    'roumi-2',
    'moaqab-2',
    'roumi-3',
    'moaqab-3',
    'roumi-4',
    'moaqab-4',
    'roumi-5',
    'moaqab-5',
    'roumi-6',
    'moaqab-6',
    'roumi-7',
    'moaqab-7',
    'aretenthonti-kiahk',
    'roumi-8',
    'moaqab-8',
    'roumi-9',
    'moaqab-9',
    'sherat-kiahk',
    'tarh',
    'subGenre:Midnight Praises',
    'tenen',
  ].join('\n');

  await setDoc(doc(db, 'genres', 'kiahk'), {
    content: newKiahkContent,
    updatedAt: serverTimestamp(),
  }, { merge: true });
  console.log('  ✅ Synced genres/kiahk content with praxis-response-kiahk-2 included.');

  // 5. Export Firestore to all 4 mirrors and deploy catalog.json to Firebase Storage CDN
  console.log('\n📦 Exporting complete catalog from Cloud Firestore & syncing mirrors...');
  await uploadCatalogToStorage();

  console.log('\n🎉 ALL HYMN LYRICS & PRAXIS RESPONSE WEEK 2 ARE DEPLOYED!');
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal error during update:', err);
  process.exit(1);
});
