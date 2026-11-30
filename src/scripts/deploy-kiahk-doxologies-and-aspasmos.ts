import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { firebaseConfig } from '../firebase/config';
import * as fs from 'fs';
import { uploadCatalogToStorage } from './upload-catalog-to-storage';

async function main() {
  console.log('🚀 Deploying Kiahk Doxologies & Aspasmos Vatos Updates...\n');

  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const auth = getAuth(app);

  await signInAnonymously(auth);
  console.log('✅ Authenticated anonymously with Firebase.\n');

  // 1. Add all 8 Kiahk Doxologies from extracted_doxologies.json
  const rawDox = fs.readFileSync('staging/kiahk_new/extracted_doxologies.json', 'utf-8');
  const doxMap = JSON.parse(rawDox);

  console.log('📄 Writing Doxologies to Cloud Firestore...');
  for (const [id, dox] of Object.entries<any>(doxMap)) {
    const hymnDoc = {
      id: dox.id,
      name: dox.name,
      genreId: ['kiahk'],
      subGenreId: { kiahk: 'General' },
      description: '',
      lyrics: {
        coptic: dox.coptic,
        arabic: dox.arabic,
        english: dox.english,
      },
      lyricsEnglishUrl: `lyrics/english/${dox.id}_english.md`,
      lyricsCopticUrl: `lyrics/coptic/${dox.id}_coptic.md`,
      lyricsArabicUrl: `lyrics/arabic/${dox.id}_arabic.md`,
      cantorCloudActive: true,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'hymns', dox.id), hymnDoc, { merge: true });
    console.log(`  ✅ Synced doxology: hymns/${dox.id} ("${dox.name}")`);
  }

  // 2. Update Kiahk Mohayar
  console.log('\n📄 Updating Kiahk Mohayar in Cloud Firestore...');
  const mohayarDoc = {
    id: 'kiahk-mohayar',
    name: 'Kiahk Mohayar',
    genreId: ['kiahk'],
    subGenreId: { kiahk: 'Liturgy' },
    description: '',
    lyrics: {
      coptic: `Ⲡⲁϭⲟⲓⲥ Ⲓⲏⲥⲟⲩⲥ Ⲡⲓⲭ̀ⲣⲓⲥⲧⲟⲥ: Ⲡⲓⲙⲓⲥⲓ ⲉ̀ⲃⲟⲗϧⲉⲛ Ⲫ̀ⲓⲱⲧ: ϧⲁϫⲱⲟⲩ ⲛ̀ⲓⲉ̀ⲱⲛ ⲧⲏⲣⲟⲩ: ⲛⲁⲓ ⲛⲁⲛ ⲕⲁⲧⲁ ⲡⲉⲕⲛⲓϣϯ ⲛ̀ⲛⲁⲓ.

Ⲛⲓⲭⲉⲣⲟⲃⲓⲙ ⲥⲉⲟⲩⲱϣⲧ ⲙ̀ⲙⲟⲕ: Ⲛⲓⲥⲉⲣⲁⲫⲓⲙ ⲥⲉϯⲱ̀ⲟⲩ ⲛⲁⲕ: ⲉⲩⲱϣ ⲉ̀ⲃⲟⲗ ⲉⲩϫⲱ ⲙ̀ⲙⲟⲥ: ϫⲉ ⲭ̀ⲟⲩⲁⲃ ⲟⲩⲟϩ ⲭ̀ⲟⲩⲁⲃ.

Ⲭ̀ⲟⲩⲁⲃ Ⲡ̀ϭⲟⲓⲥ ϧⲉⲛ ⲛⲓⲁ̀ⲛⲁⲛϣⲟ: ⲕ̀ⲧⲁⲓⲏⲟⲩⲧ ϧⲉⲛ ⲛⲓⲁ̀ⲛⲁⲛⲑ̀ⲃⲁ: ⲛ̀ⲑⲟⲕ ⲟⲩⲥ̀ⲑⲟⲓⲛⲟⲩϥⲓ ⲡⲉ Ⲡⲁⲥⲱⲧⲏⲣ: ϫⲉ ⲁⲕⲓ̀ ⲁⲕⲥⲱϯ ⲙ̀ⲙⲟⲛ.`,
      arabic: `يا ربي يسوع المسيح، المولود من الآب، قبل كل الدهور، ارحمنا كعظيم رحمتك.

الشاروبيم يسجدون له، والسيرافيم يمجدونه، صارخين قائلين: قدوس قدوس.

قدوس رب الألوف، ومكرم بالربوات، أنت بخور يا مخلصي، لأنك أتيت وخلصتنا.`,
      english: `O My Lord Jesus Christ, who came from the Father, before all ages, have mercy upon us according to Your great mercy.

The Cherubim worship You, the Seraphim glorify You, proclaiming and saying, "Holy and holy.

Holy O Lord of the thousands, and honored by the myriads, You are the incense O my Savior, for You have come and saved us."`,
    },
    lyricsEnglishUrl: 'lyrics/english/kiahk-mohayar_english.md',
    lyricsCopticUrl: 'lyrics/coptic/kiahk-mohayar_coptic.md',
    lyricsArabicUrl: 'lyrics/arabic/kiahk-mohayar_arabic.md',
    cantorCloudActive: true,
    updatedAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'hymns', 'kiahk-mohayar'), mohayarDoc, { merge: true });
  console.log('  ✅ Synced hymns/kiahk-mohayar -> "Kiahk Mohayar"');

  // 3. Upsert Aspasmos Vatos 1, 2, 3 (changing Watos to Vatos)
  console.log('\n📄 Writing Aspasmos Vatos Hymns to Cloud Firestore...');
  const VATOS_ASPASMOS = [
    {
      id: 'aspasmos-vatos-kiahk-1',
      name: 'Kiahk Aspasmos Vatos (Week 1)',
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
      id: 'aspasmos-vatos-kiahk-2',
      name: 'Kiahk Aspasmos Vatos (Week 2)',
      subGenre: 'Liturgy',
      lyrics: {
        coptic: `Ⲡⲓⲁⲅⲅⲉⲗⲟⲥ ⲉⲑⲟⲩⲁⲃ Ⲅⲁⲃⲣⲓⲏⲗ: ⲁϥϩⲓϣⲉⲛⲛⲟⲩϥⲓ ⲛ̀ϯⲡⲁⲣⲑⲉⲛⲟⲥ: ⲙⲉⲛⲉⲛⲥⲁ ⲡⲓⲁⲥⲡⲁⲥⲙⲟⲥ: ⲁϥⲧⲁϫⲣⲟ ⲙ̀ⲙⲟⲥ ϧⲉⲛ ⲡⲉϥⲥⲁϫⲓ.

Ϫⲉ ⲙ̀ⲡⲉⲣⲉⲣϩⲟϯ Ⲙⲁⲣⲓⲁⲙ: ⲁⲣⲉϫⲓⲙⲓ ⲅⲁⲣ ⲛ̀ⲟⲩϩ̀ⲙⲟⲧ ⲛⲁϩⲣⲉⲛ Ⲫϯ: ϩⲏⲡⲡⲉ ⲧⲉⲣⲁⲉⲣⲃⲟⲕⲓ: ⲟⲩⲟϩ ⲛ̀ⲧⲉⲙⲓⲥⲓ ⲛ̀ⲟⲩϣⲏⲣⲓ.

Ⲁⲗⲗⲏⲗⲟⲩⲓⲁ ⲁⲗⲗⲏⲗⲟⲩⲓⲁ ⲁⲗⲗⲏⲗⲟⲩⲓⲁ: ⲡⲓⲙⲓⲥⲓ ⲉ̀ⲃⲟⲗ ϧⲉⲛ ⲫ̀ⲓⲱⲧ: ϧⲁϫⲱⲟⲩ ⲛ̀ⲛⲓⲉ̀ⲱⲛ ⲧⲏⲣⲟⲩ: ⲥⲱϯ ⲙ̀ⲙⲟⲛ ⲟⲩⲟϩ ⲛⲁⲓ ⲛⲁⲛ.

Ⲁⲅⲓⲟⲥ ⲁⲅⲓⲟⲥ ⲁⲅⲓⲟⲥ: Ⲕⲩⲣⲓⲟⲥ ⲥⲁⲃⲁⲱⲑ: ⲡ̀ⲗⲏⲣⲏⲥ ⲟ ⲟⲩⲣⲁⲛⲟⲥ: ⲕⲉ ⲏ ⲅⲏ ⲧⲏⲥ ⲁⲅⲓⲁⲥ ⲥⲟⲩ ⲇⲟⲝⲏⲥ.`,
        arabic: `الملاك المقدس غبريال، بشر العذراء، وبعد السلام، قواها بقوله:

لا تخافي يا مريم، لأنكِ قد وجدتِ نعمة عند الله، ها أنتِ ستحبلين وتلدين ابناً.

الليلوبا الليلويا الليلويا، المولود من الآب قبل كل الدهور، خلصنا وارحمنا.

قدوس قدوس قدوس، رب الصاباؤوت، السماء والأرض مملوءتان من مجدك الأقدس.`,
        english: `The holy angel Gabriel announced glad tidings to the Virgin, and after the salutation, he strengthened her with his words:

"Do not fear Mary, for you have found favor with God, behold you will conceive and give birth to a Son."

Alleluia, Alleluia, Alleluia: Who was born of the Father before all the ages, save us and have mercy upon us.

Holy, holy, holy, Lord of hosts, heaven and earth are full of Your holy glory.`,
      },
    },
    {
      id: 'aspasmos-vatos-kiahk-3',
      name: 'Kiahk Aspasmos Vatos (Week 3)',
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
  ];

  for (const v of VATOS_ASPASMOS) {
    const vDoc = {
      id: v.id,
      name: v.name,
      genreId: ['kiahk'],
      subGenreId: { kiahk: v.subGenre },
      description: '',
      lyrics: v.lyrics,
      lyricsEnglishUrl: `lyrics/english/${v.id}_english.md`,
      lyricsCopticUrl: `lyrics/coptic/${v.id}_coptic.md`,
      lyricsArabicUrl: `lyrics/arabic/${v.id}_arabic.md`,
      cantorCloudActive: true,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'hymns', v.id), vDoc, { merge: true });
    console.log(`  ✅ Synced hymn: hymns/${v.id} ("${v.name}")`);
  }

  // 4. Update Recordings pointing to aspasmos-watos-* to aspasmos-vatos-*
  console.log('\n🎵 Updating recording pointers to Vatos hymns...');
  await updateDoc(doc(db, 'recordings', 'cantor-ibrahim_aspasmos-watos-kiahk-1'), {
    hymnId: 'aspasmos-vatos-kiahk-1',
    updatedAt: serverTimestamp(),
  });
  console.log('  ✅ Updated recordings/cantor-ibrahim_aspasmos-watos-kiahk-1 -> hymnId: aspasmos-vatos-kiahk-1');

  await updateDoc(doc(db, 'recordings', 'cantor-ibrahim_aspasmos-watos-kiahk-3'), {
    hymnId: 'aspasmos-vatos-kiahk-3',
    updatedAt: serverTimestamp(),
  });
  console.log('  ✅ Updated recordings/cantor-ibrahim_aspasmos-watos-kiahk-3 -> hymnId: aspasmos-vatos-kiahk-3');

  // 5. Delete old watos hymns from Firestore
  console.log('\n🗑️ Removing deprecated watos hymn documents from Cloud Firestore...');
  try {
    await deleteDoc(doc(db, 'hymns', 'aspasmos-watos-kiahk-1'));
    console.log('  ✅ Deleted hymns/aspasmos-watos-kiahk-1');
  } catch (e) {
    console.log('  ℹ️ hymns/aspasmos-watos-kiahk-1 already gone');
  }
  try {
    await deleteDoc(doc(db, 'hymns', 'aspasmos-watos-kiahk-3'));
    console.log('  ✅ Deleted hymns/aspasmos-watos-kiahk-3');
  } catch (e) {
    console.log('  ℹ️ hymns/aspasmos-watos-kiahk-3 already gone');
  }

  // 6. Update genres/kiahk content layout
  console.log('\n🗂️ Updating Kiahk subgenre layout in Cloud Firestore...');
  const newKiahkContent = [
    'subGenre:General',
    'intro-doxologies-kiahk',
    'doxology-1-kiahk',
    'doxology-2-kiahk',
    'doxology-3-kiahk',
    'doxology-4-kiahk',
    'doxology-5-kiahk',
    'doxology-6-kiahk',
    'doxology-gabriel-kiahk',
    'doxology-st-john-kiahk',
    'doxology-st-john-another-kiahk',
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
    'aspasmos-vatos-kiahk-1',
    'aspasmos-adam-kiahk-2',
    'aspasmos-vatos-kiahk-2',
    'aspasmos-vatos-kiahk-3',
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
  console.log('  ✅ Synced genres/kiahk content layout.');

  // 7. Export Firestore to all 4 mirrors and deploy catalog.json to Firebase Storage CDN
  console.log('\n📦 Exporting complete catalog from Cloud Firestore & syncing mirrors...');
  await uploadCatalogToStorage();

  console.log('\n🎉 ALL KIAHK DOXOLOGIES, ASPASMOS VATOS & MOHAYAR DEPLOYED!');
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal error during deploy:', err);
  process.exit(1);
});
