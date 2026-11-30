import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes } from 'firebase/storage';
import { getFirestore, doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { firebaseConfig } from '../firebase/config';
import * as fs from 'fs';
import * as path from 'path';

interface AspasmosConfig {
  hymnId: string;
  name: string;
  recordingId: string;
  audioLength: number;
  localAudio: string;
  storageAudio: string;
  coptic: string;
  english: string;
  arabic: string;
}

const configs: AspasmosConfig[] = [
  {
    hymnId: 'aspasmos-adam-kiahk-1',
    name: 'Kiahk Aspasmos Adam (Week 1)',
    recordingId: 'cantor-ibrahim_aspasmos-adam-kiahk-1',
    audioLength: 152.00,
    localAudio: 'staging/kiahk_new/trimmed/cantor-ibrahim_aspasmos-adam-kiahk-1.mp3',
    storageAudio: 'tracks/cantor-ibrahim/cantor-ibrahim_aspasmos-adam-kiahk-1.mp3',
    coptic: `Ⲍⲁⲭⲁⲣⲓⲁⲥ ⲡⲓⲟⲩⲏⲃ: ⲡ̀ϣⲏⲣⲓ ⲙ̀Ⲃⲁⲣⲁⲭⲓⲁⲥ: ⲉⲩⲭⲏ ϧⲉⲛ ⲡⲓⲉ̀ⲣⲫⲉⲓ: ⲉϥⲧⲁⲗⲉ ⲟⲩⲥ̀ⲑⲟⲓ ⲛⲟⲩϥⲓ ⲉ̀ⲡ̀ϣⲱⲓ.\n\nⲈⲧⲁϥⲛⲁⲩ ⲉ̀ⲡⲓⲟ̀ⲩⲱⲓⲛⲓ: ⲉⲧⲭⲏ ϧⲉⲛ ⲡⲉϥϩⲟ: ⲁϥⲉ̀ⲣϩⲟϯ ⲟⲩⲟϩ ⲁϥϩⲉⲓ: ϧⲁⲣⲁⲧⲟⲩ ⲛ̀ⲛⲉϥϭⲁⲗⲁⲩϫ.`,
    english: `Zechariah the priest, the son of Barachias, was in the temple, offering up incense.\n\nWhen he saw the light, which was before his face, he was terrified and fell down, under his feet.`,
    arabic: `زكريا الكاهن ابن براخيا، فيما هو في الهيكل يرفع البخور.\n\nلما رأى النور، الكائن في وجهه، خاف وسقط تحت رجليه.`
  },
  {
    hymnId: 'aspasmos-vatos-kiahk-1',
    name: 'Kiahk Aspasmos Vatos (Week 1)',
    recordingId: 'cantor-ibrahim_aspasmos-vatos-kiahk-1',
    audioLength: 391.10,
    localAudio: 'staging/kiahk_new/trimmed/cantor-ibrahim_aspasmos-vatos-kiahk-1.mp3',
    storageAudio: 'tracks/cantor-ibrahim/cantor-ibrahim_aspasmos-vatos-kiahk-1.mp3',
    coptic: `Ⲅⲁⲃⲣⲓⲏⲗ ⲡⲓⲁ̀ⲅⲅⲉⲗⲟⲥ: ⲁϥϩⲓϣⲉⲛⲛⲟⲩϥⲓ ⲛ̀ϯⲠⲁⲣⲑⲉⲛⲟⲥ: ϫⲉ ⲭⲉⲣⲉ ⲑⲏⲉ̀ⲑⲙⲉϩ ⲛ̀ϩ̀ⲙⲟⲧ: ⲟⲩⲟϩ Ⲡⲟ̅ⲥ̅ ϣⲟⲡ ⲛⲉⲙⲉ.\n\nⲦⲉⲣⲁⲉ̀ⲣⲃⲟⲕⲓ ⲟⲩⲟϩ ⲛ̀ⲧⲉ ⲙⲓⲥⲓ ⲛ̀ⲟⲩϢⲏⲣⲓ: ⲉⲩⲉ̀ⲙⲟⲩϯ ⲉ̀ⲡⲉϥⲣⲁⲛ ⲛ̀ϫⲉ Ⲓⲏ̅ⲥ̅: ⲁⲥⲉ̀ⲣⲟⲩⲱ ⲛ̀ϫⲉ ϯⲥⲁⲃⲉ: ⲡⲉⲧϩ̀ⲛⲁⲕ Ⲡⲟ̅ⲥ̅ ⲙⲁⲣⲉϥϣⲱⲡⲓ.\n\nⲀⲗⲗⲏⲗⲟⲩⲓⲁ ⲁ̅ⲗ̅ ⲁ̅ⲗ̅: ⲡⲓⲙⲓⲥⲓ ⲉ̀ⲃⲟⲗ ϧⲉⲛ Ⲫ̀ⲓⲱⲧ: ϧⲁϫⲱⲟⲩ ⲛ̀ⲛⲓ ⲉ̀ⲱ̀ⲛ ⲧⲏⲣⲟⲩ: ⲥⲱϯ ⲙ̀ⲙⲟⲛ ⲟⲩⲟϩ ⲛⲁⲓ ⲛⲁⲛ.`,
    english: `Gabriel the holy Angel, announced to the Virgin: "Hail to you O full of grace, the Lord is with you."\n\n"Behold you will conceive, and bring forth a Son, He will be named Jesus," so the wise one answered: "Let it be according to Your will O Lord."\n\nAlleluia Alleluia Alleluia: the begotten of the Father before all ages, save us and have mercy upon us.`,
    arabic: `غبريال الملاك، بشر العذراء قائلاً: افرحي يا ممتلئة نعمة الرب معكِ.\n\nستحبلين وتلدين ابناً، ويدعى اسمه يسوع، فأجابت الحكيمة: لتكن مشيئتك يا رب.\n\nهلليلويا هلليلويا هلليلويا، المولود من الآب قبل كل الدهور، خلصنا وارحمنا.`
  },
  {
    hymnId: 'aspasmos-adam-kiahk-2',
    name: 'Kiahk Aspasmos Adam (Week 2)',
    recordingId: 'cantor-ibrahim_aspasmos-adam-kiahk-2',
    audioLength: 152.70,
    localAudio: 'staging/kiahk_new/trimmed/cantor-ibrahim_aspasmos-adam-kiahk-2.mp3',
    storageAudio: 'tracks/cantor-ibrahim/cantor-ibrahim_aspasmos-adam-kiahk-2.mp3',
    coptic: `Ⲛ̀ⲑⲟⲕ ⲟⲛ ⲁⲕϩⲱⲗ: ϣⲁ ⲑⲏ ⲉ̀ⲑⲟⲩⲁⲃ Ⲙⲁⲣⲓⲁ: ⲁⲕϩⲓϣⲉⲛⲛⲟⲩϥⲓ ⲛⲁⲥ: ⲙ̀ⲫ̀ⲣⲁϣⲓ ⲙ̀ⲡⲓⲕⲟⲥⲙⲟⲥ.\n\nⲞⲩⲟϩ ⲁⲕⲱϣ ⲉ̀ⲃⲟⲗ ⲉ̀ⲣⲟⲥ: ϧⲉⲛ ⲟⲩⲥ̀ⲙⲏⲓ ⲛ̀ⲑⲉⲗⲏⲗ: ϫⲉ ⲭⲉⲣⲉ ⲑⲏⲉ̀ⲑⲙⲉϩ ⲛ̀ϩ̀ⲙⲟⲧ: Ⲡⲟ̅ⲥ̅ ϣⲟⲡ ⲛⲉⲙⲉ.`,
    english: `You also flew to Saint Mary, and announced to her the joy of the world.\n\nAnd proclaimed to her in a voice of joy saying: "Hail to you O full of grace, the Lord is with you."`,
    arabic: `أنت أيضاً طرت إلى القديسة مريم، وبشرتها بفرح العالم.\n\nوصرخت إليها بصوت التهليل قائلاً: السلام لكِ يا ممتلئة نعمة الرب معكِ.`
  },
  {
    hymnId: 'aspasmos-vatos-kiahk-2',
    name: 'Kiahk Aspasmos Vatos (Week 2)',
    recordingId: 'cantor-ibrahim_aspasmos-vatos-kiahk-2',
    audioLength: 307.60,
    localAudio: 'staging/kiahk_new/trimmed/cantor-ibrahim_aspasmos-vatos-kiahk-2.mp3',
    storageAudio: 'tracks/cantor-ibrahim/cantor-ibrahim_aspasmos-vatos-kiahk-2.mp3',
    coptic: `Ⲡⲓⲁ̀ⲅⲅⲉⲗⲟⲥ ⲉⲑⲟⲩⲁⲃ Ⲅⲁⲃⲣⲓⲏⲗ: ⲁϥϩⲓϣⲉⲛⲛⲟⲩϥⲓ ⲛ̀ϯⲠⲁⲣⲑⲉⲛⲟⲥ: ⲙⲉⲛⲉⲛⲥⲁ ⲡⲓⲁ̀ⲥⲡⲁⲥⲙⲟⲥ: ⲁϥⲧⲁϫⲣⲟ ⲙ̀ⲙⲟⲥ ϧⲉⲛ ⲡⲉϥⲥⲁϫⲓ.\n\nϪⲉ ⲙ̀ⲡⲉⲣⲉⲣϩⲟϯ Ⲙⲁⲣⲓⲁⲙ: ⲁ̀ⲣⲉϫⲓⲙⲓ ⲅⲁⲣ ⲛ̀ⲟⲩϩ̀ⲙⲟⲧ: ϧⲁⲧⲉⲛ Ⲫϯ: ϩⲏⲡⲡⲉ ⲅⲁⲣ ⲧⲉⲣⲁⲉ̀ⲣⲃⲟⲕⲓ: ⲟⲩⲟϩ ⲛ̀ⲧⲉⲙⲓⲥⲓ ⲛ̀ⲟⲩϢⲏⲣⲓ.\n\nⲀⲗⲗⲏⲗⲟⲩⲓⲁ ⲁ̅ⲗ̅ ⲁ̅ⲗ̅: ⲡⲓⲙⲓⲥⲓ ⲉ̀ⲃⲟⲗ ϧⲉⲛ Ⲫ̀ⲓⲱⲧ: ϧⲁϫⲱⲟⲩ ⲛ̀ⲛⲓ ⲉ̀ⲱ̀ⲛ ⲧⲏⲣⲟⲩ: ⲥⲱϯ ⲙ̀ⲙⲟⲛ ⲟⲩⲟϩ ⲛⲁⲓ ⲛⲁⲛ.`,
    english: `Gabriel the holy Angel, announced to the Virgin, and after the greeting, he strengthened her saying:\n\n"Do not be afraid Mary, for you have found favor with God, behold you will conceive, and bring forth a Son."\n\nAlleluia Alleluia Alleluia: the begotten of the Father before all ages, save us and have mercy upon us.`,
    arabic: `الملاك المقدس غبريال، بشر العذراء، وبعد السلام قواها بقوله:\n\nلا تخافي يا مريم، لأنكِ قد وجدتِ نعمة عند الله، ها ستحبلين وتلدين ابناً.\n\nهلليلويا هلليلويا هلليلويا، المولود من الآب قبل كل الدهور، خلصنا وارحمنا.`
  },
  {
    hymnId: 'aspasmos-vatos-kiahk-3',
    name: 'Kiahk Aspasmos Vatos (Week 3)',
    recordingId: 'cantor-ibrahim_aspasmos-vatos-kiahk-3',
    audioLength: 174.25,
    localAudio: 'staging/kiahk_new/trimmed/cantor-ibrahim_aspasmos-vatos-kiahk-3.mp3',
    storageAudio: 'tracks/cantor-ibrahim/cantor-ibrahim_aspasmos-vatos-kiahk-3.mp3',
    coptic: `Ⲟⲩⲟϩ Ⲍⲁⲭⲁⲣⲓⲁⲥ ⲡⲓⲟⲩⲏⲃ: ⲛ̀ⲑⲟⲕ ⲁⲕϩⲓϣⲉⲛⲛⲟⲩϥⲓ ⲛⲁϥ: ϧⲉⲛ ⲡ̀ϫⲓⲛⲙⲓⲥⲓ ⲙ̀ⲡⲓⲡ̀ⲣⲟⲇⲣⲟⲙⲟⲥ: Ⲓⲱⲁ̀ⲛⲛⲏⲥ ⲡⲓⲣⲉϥϯⲱⲙⲥ.\n\nⲀⲗⲗⲏⲗⲟⲩⲓⲁ ⲁ̅ⲗ̅ ⲁ̅ⲗ̅: ⲡⲓⲙⲓⲥⲓ ⲉ̀ⲃⲟⲗ ϧⲉⲛ Ⲫ̀ⲓⲱⲧ: ϧⲁϫⲱⲟⲩ ⲛ̀ⲛⲓ ⲉ̀ⲱ̀ⲛ ⲧⲏⲣⲟⲩ: ⲥⲱϯ ⲙ̀ⲙⲟⲛ ⲟⲩⲟϩ ⲛⲁⲓ ⲛⲁⲛ.`,
    english: `And you also announced the birth of the forerunner John the Baptist to Zechariah the priest.\n\nAlleluia Alleluia Alleluia: the begotten of the Father before all ages, save us and have mercy upon us.`,
    arabic: `وزكريا الكاهن، أنت بشرته بميلاد السابق يوحنا المعمدان.\n\nهلليلويا هلليلويا هلليلويا، المولود من الآب قبل كل الدهور، خلصنا وارحمنا.`
  },
  {
    hymnId: 'aspasmos-adam-kiahk-4',
    name: 'Kiahk Aspasmos Adam (Week 4)',
    recordingId: 'cantor-ibrahim_aspasmos-adam-kiahk-4',
    audioLength: 157.30,
    localAudio: 'staging/kiahk_new/trimmed/cantor-ibrahim_aspasmos-adam-kiahk-4.mp3',
    storageAudio: 'tracks/cantor-ibrahim/cantor-ibrahim_aspasmos-adam-kiahk-4.mp3',
    coptic: `Ⲟⲩⲟ̀ⲩⲱⲓⲛⲓ ⲡⲉ Ⲫϯ: ⲉϥϣⲟⲡ ϧⲉⲛ ⲡⲓⲟ̀ⲩⲱⲓⲛⲓ: ϩⲁⲛ ⲁⲅⲅⲉⲗⲟⲥ ⲛ̀ⲟ̀ⲩⲱⲓⲛⲓ ⲉ̀ⲧⲉⲣϩⲩⲙⲛⲟⲥ ⲉⲣⲟϥ.\n\nⲀ̀ⲡⲓⲞⲩⲱⲓⲛⲓ ϣⲁⲓ ⲉ̀ⲃⲟⲗ ϧⲉⲛ Ⲙⲁⲣⲓⲁ: Ⲉ̀ⲗⲓⲥⲁⲃⲉⲧ ⲙⲓⲥⲓ ⲙ̀ⲡⲓⲡ̀ⲣⲟⲇⲣⲟⲙⲟⲥ.`,
    english: `God is light, and dwells in light, and the angels of light praise Him.\n\nThe Light shone from Mary, and Elizabeth gave birth to the forerunner.`,
    arabic: `الله هو نور، وساكن في نور، وملائكة النور تسبحه.\n\nالنور أشرق من مريم، وأليصابات ولدت السابق.`
  }
];

async function main() {
  console.log('🚀 Updating Kiahk Aspasmos hymns & recordings in Firebase...');
  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const storage = getStorage(app);
  const db = getFirestore(app);

  await signInAnonymously(auth);
  console.log('✅ Authenticated anonymously.');

  // 1. Upload audio files to Firebase Storage
  console.log('\n☁️ Uploading audio files to Firebase Storage...');
  for (const cfg of configs) {
    if (fs.existsSync(cfg.localAudio)) {
      const buf = fs.readFileSync(cfg.localAudio);
      const sRef = ref(storage, cfg.storageAudio);
      await uploadBytes(sRef, buf, {
        contentType: 'audio/mpeg',
        cacheControl: 'public, max-age=31536000'
      });
      console.log(`  ✅ Uploaded audio: ${cfg.storageAudio} (${(buf.length / 1024 / 1024).toFixed(2)} MB)`);
    } else {
      console.error(`  ❌ Local file missing: ${cfg.localAudio}`);
    }

    // Also upload lyrics markdown files
    const copticPath = `lyrics/coptic/${cfg.hymnId}_coptic.md`;
    const englishPath = `lyrics/english/${cfg.hymnId}_english.md`;
    const arabicPath = `lyrics/arabic/${cfg.hymnId}_arabic.md`;

    await uploadBytes(ref(storage, copticPath), Buffer.from(cfg.coptic, 'utf-8'), { contentType: 'text/markdown; charset=utf-8' });
    await uploadBytes(ref(storage, englishPath), Buffer.from(cfg.english, 'utf-8'), { contentType: 'text/markdown; charset=utf-8' });
    await uploadBytes(ref(storage, arabicPath), Buffer.from(cfg.arabic, 'utf-8'), { contentType: 'text/markdown; charset=utf-8' });
    console.log(`  ✅ Uploaded markdown lyrics for: ${cfg.hymnId}`);
  }

  // 2. Delete obsolete recordings with "watos" in Firestore
  console.log('\n🗑️ Deleting obsolete "watos" recordings from Firestore...');
  const obsoleteRecIds = [
    'cantor-ibrahim_aspasmos-watos-kiahk-1',
    'cantor-ibrahim_aspasmos-watos-kiahk-3'
  ];
  for (const oid of obsoleteRecIds) {
    try {
      await deleteDoc(doc(db, 'recordings', oid));
      console.log(`  ✅ Deleted obsolete recording: ${oid}`);
    } catch (e: any) {
      console.warn(`  ⚠️ Could not delete ${oid}:`, e.message);
    }
  }

  // 3. Update Hymn docs and Recording docs in Firestore
  console.log('\n📝 Updating Firestore hymn and recording docs...');
  for (const cfg of configs) {
    // Hymn doc
    const hymnRef = doc(db, 'hymns', cfg.hymnId);
    await setDoc(hymnRef, {
      id: cfg.hymnId,
      name: cfg.name,
      genres: ['kiahk'],
      subGenreId: {
        kiahk: 'Liturgy'
      },
      lyrics: {
        coptic: cfg.coptic,
        english: cfg.english,
        arabic: cfg.arabic
      },
      lyricsCopticUrl: `lyrics/coptic/${cfg.hymnId}_coptic.md`,
      lyricsEnglishUrl: `lyrics/english/${cfg.hymnId}_english.md`,
      lyricsArabicUrl: `lyrics/arabic/${cfg.hymnId}_arabic.md`,
      updatedAt: serverTimestamp()
    }, { merge: true });
    console.log(`  ✅ Firestore hymn synced: ${cfg.hymnId}`);

    // Recording doc
    const recRef = doc(db, 'recordings', cfg.recordingId);
    await setDoc(recRef, {
      id: cfg.recordingId,
      hymnId: cfg.hymnId,
      cantorId: 'cantor-ibrahim',
      audioLength: cfg.audioLength,
      audioUrl: cfg.storageAudio,
      mode: 'listen',
      markers: [],
      lyricsMapping: [],
      active: true,
      updatedAt: serverTimestamp()
    }, { merge: true });
    console.log(`  ✅ Firestore recording synced: ${cfg.recordingId}`);
  }

  console.log('\n🎉 Aspasmos updates complete in Cloud Firestore and Storage!');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
