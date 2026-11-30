import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, deleteDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { firebaseConfig } from '../firebase/config';
import { uploadCatalogToStorage } from './upload-catalog-to-storage';

async function main() {
  console.log('🚀 Removing St. John Doxologies & Renaming General -> Raising of Incense in Kiahk...\n');

  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const auth = getAuth(app);

  await signInAnonymously(auth);
  console.log('✅ Authenticated anonymously with Firebase.\n');

  // 1. Delete St. John Doxologies from Cloud Firestore
  console.log('🗑️ Deleting St. John Doxologies from Cloud Firestore...');
  const toDelete = ['doxology-st-john-kiahk', 'doxology-st-john-another-kiahk'];
  for (const id of toDelete) {
    try {
      await deleteDoc(doc(db, 'hymns', id));
      console.log(`  ✅ Deleted hymn: hymns/${id}`);
    } catch (e) {
      console.log(`  ℹ️ Could not delete ${id}:`, e);
    }
  }

  // 2. Update subGenreId for all remaining Kiahk doxologies to "Raising of Incense"
  console.log('\n📄 Updating subGenreId for Kiahk Doxologies to "Raising of Incense"...');
  const doxHymnIds = [
    'intro-doxologies-kiahk',
    'doxology-1-kiahk',
    'doxology-2-kiahk',
    'doxology-3-kiahk',
    'doxology-4-kiahk',
    'doxology-5-kiahk',
    'doxology-6-kiahk',
    'doxology-gabriel-kiahk',
  ];

  for (const id of doxHymnIds) {
    await updateDoc(doc(db, 'hymns', id), {
      'subGenreId.kiahk': 'Raising of Incense',
      updatedAt: serverTimestamp(),
    });
    console.log(`  ✅ Updated hymn subGenre: hymns/${id} -> "Raising of Incense"`);
  }

  // 3. Update genres/kiahk content layout
  console.log('\n🗂️ Updating Kiahk subgenre layout in Cloud Firestore...');
  const newKiahkContent = [
    'subGenre:Raising of Incense',
    'intro-doxologies-kiahk',
    'doxology-1-kiahk',
    'doxology-2-kiahk',
    'doxology-3-kiahk',
    'doxology-4-kiahk',
    'doxology-5-kiahk',
    'doxology-6-kiahk',
    'doxology-gabriel-kiahk',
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

  // 4. Export Firestore to all 4 mirrors and deploy catalog.json to Firebase Storage CDN
  console.log('\n📦 Exporting complete catalog from Cloud Firestore & syncing mirrors...');
  await uploadCatalogToStorage();

  console.log('\n🎉 ALL UPDATES DEPLOYED SUCCESSFULLY!');
  process.exit(0);
}

main().catch(err => {
  console.error('Fatal error during update:', err);
  process.exit(1);
});
