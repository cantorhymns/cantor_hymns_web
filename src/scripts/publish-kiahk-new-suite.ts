import { initializeApp } from 'firebase/app';
import { getStorage, ref, uploadBytes } from 'firebase/storage';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { firebaseConfig } from '../firebase/config';
import * as fs from 'fs';
import * as path from 'path';
import { uploadCatalogToStorage } from './upload-catalog-to-storage';

interface NewHymnDef {
  id: string;
  name: string;
  subGenre: string;
  lyrics: {
    coptic: string;
    english: string;
    arabic: string;
  };
}

interface NewRecDef {
  id: string;
  hymnId: string;
  cantorId: string;
  localAudioPath: string;
}

const NEW_HYMNS: NewHymnDef[] = [
  {
    id: 'intro-doxologies-kiahk',
    name: 'Introduction to Doxologies',
    subGenre: 'General',
    lyrics: {
      coptic: `Ϩⲓⲧⲉⲛ ⲛⲓⲡ̀ⲣⲉⲥⲃⲓⲁ: ⲛ̀ⲧⲉ ϯⲑⲉⲟ̀ⲧⲟⲕⲟⲥ ⲉⲑⲟⲩⲁⲃ Ⲙⲁⲣⲓⲁ: Ⲡ̀ϭⲟⲓⲥ ⲁ̀ⲣⲓϩ̀ⲙⲟⲧ ⲛⲁⲛ: ⲙ̀ⲡⲓⲭⲱ ⲉ̀ⲃⲟⲗ ⲛ̀ⲧⲉ ⲛⲉⲛⲛⲟⲃⲓ.\n\nⲀⲗⲗⲏⲗⲟⲩⲓⲁ: ⲭⲉⲣⲉ ⲛⲉ Ⲙⲁⲣⲓⲁ: ϯⲟⲩⲣⲱ ⲛ̀ⲁⲗⲏⲑⲓⲛⲏ: ⲭⲉⲣⲉ ⲡ̀ϣⲟⲩϣⲟⲩ ⲛ̀ⲧⲉ ⲡⲉⲛⲅⲉⲛⲟⲥ: ⲁ̀ⲣⲉϫ̀ⲫⲟ ⲛⲁⲛ ⲙ̀Ⲉⲙⲙⲁⲛⲟⲩⲏⲗ.\n\nⲦⲉⲛϯϩⲟ ⲁ̀ⲣⲓⲡⲉⲛⲙⲉⲩⲓ: ⲱ̀ ϯⲡ̀ⲣⲟⲥⲧⲁⲧⲏⲥ ⲉ̀ⲧⲉⲛϩⲟⲧ: ⲛⲁϩⲣⲉⲛ Ⲡⲉⲛϭⲟⲓⲥ Ⲓⲏⲥⲟⲩⲥ Ⲡⲓⲭ̀ⲣⲓⲥⲧⲟⲥ: ⲛ̀ⲧⲉϥⲭⲁ ⲛⲉⲛⲛⲟⲃⲓ ⲛⲁⲛ ⲉ̀ⲃⲟⲗ.`,
      arabic: `بشفاعات والدة الإله القديسة مريم، يا رب أنعم لنا بمغفرة خطايانا.\n\nهلليلويا: السلام لك يا مريم الملكة الحقيقية، السلام لفخر جنسنا، ولدتِ لنا عمانوئيل.\n\nنسألك اذكرينا، أيتها الشفيعة المؤتمنة، أمام ربنا يسوع المسيح، ليغفر لنا خطايانا.`,
      english: `Through the intercessions of the Theotokos Saint Mary, O Lord grant us the forgiveness of our sins.\n\nAlleluia: Hail to you Mary the true Queen, Hail to the pride of our race, you gave birth to Emmanuel.\n\nWe ask you remember us, O faithful advocate, before our Lord Jesus Christ, that He may forgive us our sins.`,
    },
  },
  {
    id: 'aspasmos-adam-kiahk-1',
    name: 'Kiahk Aspasmos Adam (Week 1)',
    subGenre: 'Liturgy',
    lyrics: {
      coptic: `Ⲍⲁⲭⲁⲣⲓⲁⲥ ⲡⲓⲟⲩⲏⲃ: ⲡ̀ϣⲏⲣⲓ ⲙ̀Ⲃⲁⲣⲁⲭⲓⲁⲥ: ⲉϥⲭⲏ ϧⲉⲛ ⲡⲓⲉⲣⲫⲉⲓ: ⲉϥⲧⲁⲗⲉ ⲟⲩⲥ̀ⲑⲟⲓⲛⲟⲩϥⲓ ⲉ̀ⲡ̀ϣⲱⲓ.\n\nⲀϥⲟⲩⲱⲛϩ ⲉ̀ⲣⲟϥ ⲛ̀ϫⲉ Ⲅⲁⲃⲣⲓⲏⲗ: ⲡⲓⲁⲣⲭⲏⲁⲅⲅⲉⲗⲟⲥ: ⲁϥϩⲓϣⲉⲛⲛⲟⲩϥⲓ ⲛⲁϥ: ϧⲉⲛ ⲡ̀ϫⲓⲛⲙⲓⲥⲓ ⲛ̀Ⲓⲱⲁⲛⲛⲏⲥ.`,
      arabic: `زكريا الكاهن ابن براخيا، فيما هو في الهيكل يرفع البخور.\n\nظهر له جبرائيل رئيس الملائكة، وبشره بميلاد يوحنا.`,
      english: `Zechariah the priest, the son of Berechiah, was in the temple, offering up incense.\n\nGabriel the archangel appeared unto him, and announced to him the birth of John.`,
    },
  },
  {
    id: 'aspasmos-watos-kiahk-1',
    name: 'Kiahk Aspasmos Watos (Week 1)',
    subGenre: 'Liturgy',
    lyrics: {
      coptic: `Ⲅⲁⲃⲣⲓⲏⲗ ⲡⲓⲁ̀ⲅⲅⲉⲗⲟⲥ: ⲁϥϩⲓϣⲉⲛⲛⲟⲩϥⲓ ⲛ̀ϯⲠⲁⲣⲑⲉⲛⲟⲥ: ϫⲉ ⲭⲉⲣⲉ ⲑⲏⲉ̀ⲑⲙⲉϩ ⲛ̀ϩ̀ⲙⲟⲧ: ⲟⲩⲟϩ Ⲡ̀ϭⲟⲓⲥ ϣⲟⲡ ⲛⲉⲙⲉ.\n\nϪⲉ ⲭⲉⲣⲉ ⲛⲉ Ⲙⲁⲣⲓⲁ: ϯⲟⲩⲣⲱ ⲛ̀ⲁ̀ⲗⲏⲑⲓⲛⲏ: ⲭⲉⲣⲉ ⲡ̀ϣⲟⲩϣⲟⲩ ⲛ̀ⲧⲉ ⲡⲉⲛⲅⲉⲛⲟⲥ: ⲁ̀ⲣⲉϫ̀ⲫⲟ ⲛⲁⲛ ⲙ̀Ⲉⲙⲙⲁⲛⲟⲩⲏⲗ.\n\nⲦⲉⲛϯϩⲟ ⲁ̀ⲣⲓⲡⲉⲛⲙⲉⲩⲓ: ⲱ̀ ϯⲡ̀ⲣⲟⲥⲧⲁⲧⲏⲥ ⲉ̀ⲧⲉⲛϩⲟⲧ: ⲛⲁϩⲣⲉⲛ Ⲡⲉⲛϭⲟⲓⲥ Ⲓⲏⲥⲟⲩⲥ Ⲡⲓⲭ̀ⲣⲓⲥⲧⲟⲥ: ⲛ̀ⲧⲉϥⲭⲁ ⲛⲉⲛⲛⲟⲃⲓ ⲛⲁⲛ ⲉ̀ⲃⲟⲗ.`,
      arabic: `غبريال الملاك بشر العذراء قائلاً: افرحي يا ممتلئة نعمة الرب معكِ.\n\nالسلام لك يا مريم الملكة الحقيقية، السلام لفخر جنسنا، ولدتِ لنا عمانوئيل.\n\nنسألك اذكرينا، أيتها الشفيعة المؤتمنة، أمام ربنا يسوع المسيح، ليغفر لنا خطايانا.`,
      english: `Gabriel the angel announced to the Virgin saying: Hail to you O full of grace, the Lord is with you.\n\nHail to you Mary the true Queen, Hail to the pride of our race, you gave birth to Emmanuel.\n\nWe ask you remember us, O faithful advocate, before our Lord Jesus Christ, that He may forgive us our sins.`,
    },
  },
  {
    id: 'aspasmos-adam-kiahk-2',
    name: 'Kiahk Aspasmos Adam (Week 2)',
    subGenre: 'Liturgy',
    lyrics: {
      coptic: `Ⲛ̀ⲑⲟⲕ ⲟⲛ ⲁⲕϩⲱⲗ: ϣⲁ ⲑⲏⲉ̀ⲑⲟⲩⲁⲃ Ⲙⲁⲣⲓⲁ: ⲁⲕϩⲓϣⲉⲛⲛⲟⲩϥⲓ ⲛⲁⲥ: ⲙ̀ⲫ̀ⲣⲁϣⲓ ⲙ̀ⲡⲓⲕⲟⲥⲙⲟⲥ.\n\nⲀⲕϫⲟⲥ ⲛⲁⲥ ϫⲉ ⲭⲉⲣⲉ: ⲑⲏⲉ̀ⲑⲙⲉϩ ⲛ̀ϩ̀ⲙⲟⲧ: Ⲡ̀ϭⲟⲓⲥ ϣⲟⲡ ⲛⲉⲙⲉ: ⲁ̀ⲣⲉϫ̀ⲙⲓ ⲅⲁⲣ ⲛ̀ⲟⲩϩ̀ⲙⲟⲧ.`,
      arabic: `أنت أيضاً طرت إلى القديسة مريم، وبشرتها بفرح العالم.\n\nقلت لها: السلام لكِ يا ممتلئة نعمة، الرب معكِ، لأنكِ وجدتِ نعمة.`,
      english: `You also flew to Saint Mary, and announced to her the joy of the world.\n\nYou said to her: Hail, O full of grace, the Lord is with you, for you have found favor.`,
    },
  },
  {
    id: 'aspasmos-watos-kiahk-3',
    name: 'Kiahk Aspasmos Watos (Week 3)',
    subGenre: 'Liturgy',
    lyrics: {
      coptic: `Ⲟⲩⲟϩ Ⲍⲁⲭⲁⲣⲓⲁⲥ ⲡⲓⲟⲩⲏⲃ: ⲛ̀ⲑⲟⲕ ⲁⲕϩⲓϣⲉⲛⲛⲟⲩϥⲓ ⲛⲁϥ: ϧⲉⲛ ⲡ̀ϫⲓⲛⲙⲓⲥⲓ ⲙ̀ⲡⲓⲡ̀ⲣⲟⲇⲣⲟⲙⲟⲥ: Ⲓⲱⲁⲛⲛⲏⲥ ⲡⲓⲣⲉϥϯⲱⲙⲥ.\n\nⲀϥϫⲱⲕ ⲉ̀ⲃⲟⲗ ⲛ̀ϫⲉ ⲡⲉⲕⲥⲁϫⲓ: ⲙ̀ⲡⲓⲁ̀ⲃⲟⲧ ⲙ̀ⲙⲁϩⲥⲟⲟⲩ: ⲁ̀ⲣⲉ Ⲉ̀ⲗⲓⲥⲁⲃⲉⲧ ⲙⲓⲥⲓ: ⲙ̀ⲡⲓⲡ̀ⲣⲟⲫⲏⲧⲏⲥ.`,
      arabic: `وزكريا الكاهن أنت بشرته، بميلاد السابق يوحنا المعمدان.\n\nتم قولك في الشهر السادس، ولدت أليصابات النبي العظيم.`,
      english: `And to Zechariah the priest you announced, the birth of the forerunner John the Baptist.\n\nYour word was fulfilled in the sixth month, Elizabeth gave birth to the prophet.`,
    },
  },
  {
    id: 'aspasmos-adam-kiahk-4',
    name: 'Kiahk Aspasmos Adam (Week 4)',
    subGenre: 'Liturgy',
    lyrics: {
      coptic: `Ⲟⲩⲟ̀ⲩⲱⲓⲛⲓ ⲡⲉ Ⲫ̀ⲛⲟⲩϯ: ⲉϥϣⲟⲡ ϧⲉⲛ ⲡⲓⲟ̀ⲩⲱⲓⲛⲓ: ϩⲁⲛⲁⲅⲅⲉⲗⲟⲥ ⲛ̀ⲟ̀ⲩⲱⲓⲛⲓ: ⲉ̀ⲧⲉⲣϩⲩⲙⲛⲟⲥ ⲉ̀ⲣⲟϥ.\n\nⲠⲓⲟ̀ⲩⲱⲓⲛⲓ ⲁϥϣⲁ: ⲉ̀ϫⲉⲛ ⲛⲏⲉⲧϩⲉⲙⲥⲓ ϧⲉⲛ ⲡⲓⲭⲁⲕⲓ: ⲛⲉⲙ ⲧ̀ϧⲏⲓⲃⲓ ⲙ̀ⲫ̀ⲙⲟⲩ: Ⲫ̀ⲛⲟⲩϯ ⲁϥⲟⲩⲟⲛϩϥ ⲉ̀ⲣⲟⲛ.`,
      arabic: `الله هو نور وساكن في النور، وملائكة النور تسبحه.\n\nالنور أشرق على الجالسين في الظلمة وظلال الموت، الله تراءى لنا.`,
      english: `God is light and dwells in the light, and the angels of light praise Him.\n\nThe light has shone upon those who sit in darkness and the shadow of death, God appeared unto us.`,
    },
  },
  {
    id: 'praxis-response-kiahk-1',
    name: 'Kiahk Praxis Response (Week 1)',
    subGenre: 'Liturgy',
    lyrics: {
      coptic: `Ϣⲁⲣⲉ Ⲍⲁⲭⲁⲣⲓⲁⲥ ⲡⲓⲟⲩⲏⲃ: ⲛⲉⲙ ⲧⲉϥⲥϩⲓⲙⲓ Ⲉ̀ⲗⲓⲥⲁⲃⲉⲧ: ⲛⲉⲙ Ⲓⲱⲁⲛⲛⲏⲥ ⲡⲓⲣⲉϥϯⲱⲙⲥ: ⲡⲓⲥⲩⲅⲅⲉⲛⲏⲥ ⲛ̀Ⲉⲙⲙⲁⲛⲟⲩⲏⲗ.\n\nⲦⲱⲃϩ ⲙ̀Ⲡ̀ϭⲟⲓⲥ ⲉ̀ϩ̀ⲣⲏⲓ ⲉ̀ϫⲱⲛ: ⲱ̀ ⲡⲓⲡ̀ⲣⲟⲇⲣⲟⲙⲟⲥ ⲙ̀ⲃⲁⲡⲧⲓⲥⲧⲏⲥ: Ⲓⲱⲁⲛⲛⲏⲥ ⲡⲓⲣⲉϥϯⲱⲙⲥ: ⲛ̀ⲧⲉϥⲭⲁ ⲛⲉⲛⲛⲟⲃⲓ ⲛⲁⲛ ⲉ̀ⲃⲟⲗ.`,
      arabic: `السلام لزكريا الكاهن، وامرأته أليصابات، ويوحنا المعمدان، نسيب عمانوئيل.\n\nاطلب من الرب عنا، أيها السابق المعمدان، يوحنا الصابغ، ليغفر لنا خطايانا.`,
      english: `Hail to Zechariah the priest, and his wife Elizabeth, and John the Baptist, the kinsman of Emmanuel.\n\nPray to the Lord on our behalf, O forerunner and baptizer, John the Baptist, that He may forgive us our sins.`,
    },
  },
  {
    id: 'praxis-response-kiahk-4',
    name: 'Kiahk Praxis Response (Week 4)',
    subGenre: 'Liturgy',
    lyrics: {
      coptic: `ⲀⲠ̀ϭⲟⲓⲥ ⲕⲱϯ ⲛ̀ⲛⲓⲫⲏⲟⲩⲓ: ⲁϥⲓ̀ ⲉ̀ⲡⲉⲥⲏⲧ ⲉ̀ⲡⲓⲕⲟⲥⲙⲟⲥ: ⲁϥϭⲓⲥⲁⲣⲝ ⲉ̀ⲃⲟⲗ ϧⲉⲛ ϯⲠⲁⲣⲑⲉⲛⲟⲥ: ϣⲁ ⲛⲓⲉ̀ⲱⲛ ⲛ̀ⲧⲉ ⲛⲓⲉ̀ⲱⲛ ⲁ̀ⲙⲏⲛ.\n\nⲦⲉⲛⲟⲩⲱϣⲧ ⲙ̀ⲙⲟⲕ ⲱ̀ Ⲡⲓⲭ̀ⲣⲓⲥⲧⲟⲥ: ⲛⲉⲙ Ⲡⲉⲕⲓⲱⲧ ⲛ̀ⲁ̀ⲅⲁⲑⲟⲥ: ⲛⲉⲙ Ⲡⲓⲡ̀ⲛⲉⲩⲙⲁ Ⲉⲑⲟⲩⲁⲃ: ϫⲉ ⲁⲕⲓ̀ ⲁⲕⲥⲱϯ ⲙ̀ⲙⲟⲛ.`,
      arabic: `الرب طأطأ السموات ونزل إلى العالم، وتجسد من العذراء إلى دهر الدهور آمين.\n\nنسجد لك أيها المسيح، مع أبيك الصالح والروح القدس، لأنك أتيت وخلصتنا.`,
      english: `The Lord bowed the heavens and came down into the world, and took flesh from the Virgin unto the ages of ages, Amen.\n\nWe worship You, O Christ, with Your good Father and the Holy Spirit, for You have come and saved us.`,
    },
  },
  {
    id: 'kiahk-mohayar',
    name: 'Kiahk Mohayar (Alleluia Fai Pe Pi)',
    subGenre: 'Liturgy',
    lyrics: {
      coptic: `Ⲁⲗⲗⲏⲗⲟⲩⲓⲁ: Ⲫⲁⲓ ⲡⲉ ⲡⲓⲉ̀ϩⲟⲟⲩ: ⲉ̀ⲧⲁ Ⲡ̀ϭⲟⲓⲥ ⲑⲁⲙⲓⲟϥ: ⲙⲁⲣⲉⲛⲑⲉⲗⲏⲗ ⲛ̀ⲧⲉⲛⲟⲩⲛⲟϥ ⲙ̀ⲙⲟⲛ ⲛ̀ϧⲏⲧϥ.\n\nⲰ̀ Ⲡ̀ϭⲟⲓⲥ ⲙⲁⲛⲟϩⲉⲙ: ⲱ̀ Ⲡ̀ϭⲟⲓⲥ ⲙⲁⲥⲟⲩⲧⲱⲛ ⲛⲓⲙⲱⲓⲧ: ϥ̀ⲥ̀ⲙⲁⲣⲱⲟⲩⲧ ⲛ̀ϫⲉ ⲫⲏⲉⲑⲛⲏⲟⲩ: ϧⲉⲛ ⲫ̀ⲣⲁⲛ ⲙ̀Ⲡ̀ϭⲟⲓⲥ: Ⲁⲗⲗⲏⲗⲟⲩⲓⲁ.`,
      arabic: `هلليلويا: هذا هو اليوم الذي صنعه الرب، فلنتهلل ونفرح به.\n\nيا رب خلصنا، يا رب سهل سبلنا، مبارك الآتي باسم الرب، هلليلويا.`,
      english: `Alleluia: This is the day which the Lord has made; let us rejoice and be glad in it.\n\nO Lord save us, O Lord guide our ways, blessed is He who comes in the name of the Lord: Alleluia.`,
    },
  },
  {
    id: 'sherat-kiahk',
    name: 'Kiahk Sherat',
    subGenre: 'Vespers Praises',
    lyrics: {
      coptic: `Ⲭⲉⲣⲉ ⲑⲏⲉ̀ⲑⲙⲉϩ ⲛ̀ϩ̀ⲙⲟⲧ: Ϯⲡⲁⲣⲑⲉⲛⲟⲥ ⲛ̀ⲁⲧⲑⲱⲗⲉⲃ: ⲡⲓⲕⲩⲙⲓⲗⲗⲓⲟⲛ ⲉⲧⲥⲱⲧⲡ: ⲛ̀ⲧⲉ ϯⲟⲓⲕⲟⲩⲙⲉⲛⲏ ⲧⲏⲣⲥ.\n\nⲠⲓⲗⲁⲙⲡⲁⲥ ⲛ̀ⲁⲧϭⲉⲛⲟ: ⲡ̀ϣⲟⲩϣⲟⲩ ⲛ̀ⲧⲉ ϯⲡⲁⲣⲑⲉⲛⲓⲁ: ⲡⲓⲉⲣⲫⲉⲓ ⲛ̀ⲁⲧⲃⲱⲗ ⲉ̀ⲃⲟⲗ: ⲟⲩⲟϩ ⲡⲓϣ̀ⲃⲱⲧ ⲛ̀ⲧⲉ ⲡⲓⲛⲁϩϯ.\n\nⲘⲁϯϩⲟ ⲙ̀ⲫⲏⲉ̀ⲧⲁⲣⲉⲙⲁⲥϥ: Ⲡⲉⲛⲥⲱⲧⲏⲣ ⲛ̀ⲁ̀ⲅⲁⲑⲟⲥ: ⲛ̀ⲧⲉϥⲱ̀ⲗⲓ ⲛ̀ⲛⲁⲓϧⲓⲥⲓ ⲉ̀ⲃⲟⲗ ϩⲁⲣⲟⲛ: ⲛ̀ⲧⲉϥⲥⲉⲙⲛⲓ ⲛⲁⲛ ⲛ̀ⲧⲉϥϩⲓⲣⲏⲛⲏ.\n\nⲬⲉⲣⲉ ⲛⲉ Ⲙⲁⲣⲓⲁ ϯⲟⲩⲣⲱ: ϯⲥⲱⲧⲉ ⲛ̀ⲧⲉ ⲛⲉⲛⲯⲩⲭⲏ: ⲑⲏⲉ̀ⲧⲁⲥⲙⲓⲥⲓ ⲛⲁⲛ ⲙ̀Ⲡⲉⲛⲥⲱⲧⲏⲣ: Ⲡⲉⲛϭⲟⲓⲥ Ⲓⲏⲥⲟⲩⲥ Ⲡⲓⲭ̀ⲣⲓⲥⲧⲟⲥ.`,
      arabic: `السلام لكِ يا ممتلئة نعمة، العذراء غير الدنسة، الإناء المختار، لكل المسكونة.\n\nالمصباح غير المطفأ، فخر البتولية، الهيكل غير المنقض، وقضيب الإيمان.\n\nاسألي الذي ولدته، مخلصنا الصالح، أن يرفع عنا هذه الأتعاب، ويقرر لنا سلامه.\n\nالسلام لكِ يا مريم الملكة، خلاص نفوسنا، التي ولدت لنا مخلصنا، ربنا يسوع المسيح.`,
      english: `Hail to you O full of grace, the undefiled Virgin, the chosen vessel, of the whole world.\n\nThe unquenched lamp, the glory of virginity, the indissoluble temple, and the rod of faith.\n\nBeseech Him whom you bore, our good Savior, to take away our tribulations, and establish His peace among us.\n\nHail to you Mary the Queen, the salvation of our souls, who gave birth to our Savior, our Lord Jesus Christ.`,
    },
  },
];

const NEW_RECORDINGS: NewRecDef[] = [
  {
    id: 'cantor-ibrahim_intro-doxologies-kiahk',
    hymnId: 'intro-doxologies-kiahk',
    cantorId: 'cantor-ibrahim',
    localAudioPath: 'staging/kiahk_new/trimmed/intro_doxologies_ibrahim.mp3',
  },
  {
    id: 'cantor-ibrahim_aspasmos-adam-kiahk-1',
    hymnId: 'aspasmos-adam-kiahk-1',
    cantorId: 'cantor-ibrahim',
    localAudioPath: 'staging/kiahk_new/trimmed/aspasmos_adam_1_ibrahim.mp3',
  },
  {
    id: 'cantor-zaher_aspasmos-adam-kiahk-1',
    hymnId: 'aspasmos-adam-kiahk-1',
    cantorId: 'cantor-zaher',
    localAudioPath: 'staging/kiahk_new/trimmed/aspasmos_adam_1_zaher.mp3',
  },
  {
    id: 'cantor-ibrahim_aspasmos-watos-kiahk-1',
    hymnId: 'aspasmos-watos-kiahk-1',
    cantorId: 'cantor-ibrahim',
    localAudioPath: 'staging/kiahk_new/trimmed/aspasmos_watos_1_ibrahim.mp3',
  },
  {
    id: 'cantor-ibrahim_aspasmos-adam-kiahk-2',
    hymnId: 'aspasmos-adam-kiahk-2',
    cantorId: 'cantor-ibrahim',
    localAudioPath: 'staging/kiahk_new/trimmed/aspasmos_adam_2_ibrahim.mp3',
  },
  {
    id: 'cantor-ibrahim_aspasmos-watos-kiahk-3',
    hymnId: 'aspasmos-watos-kiahk-3',
    cantorId: 'cantor-ibrahim',
    localAudioPath: 'staging/kiahk_new/trimmed/aspasmos_watos_3_ibrahim.mp3',
  },
  {
    id: 'cantor-ibrahim_aspasmos-adam-kiahk-4',
    hymnId: 'aspasmos-adam-kiahk-4',
    cantorId: 'cantor-ibrahim',
    localAudioPath: 'staging/kiahk_new/trimmed/aspasmos_adam_4_ibrahim.mp3',
  },
  {
    id: 'cantor-ibrahim_praxis-response-kiahk-1',
    hymnId: 'praxis-response-kiahk-1',
    cantorId: 'cantor-ibrahim',
    localAudioPath: 'staging/kiahk_new/trimmed/praxis_response_1_ibrahim.mp3',
  },
  {
    id: 'cantor-ibrahim_praxis-response-kiahk-4',
    hymnId: 'praxis-response-kiahk-4',
    cantorId: 'cantor-ibrahim',
    localAudioPath: 'staging/kiahk_new/trimmed/praxis_response_4_ibrahim.mp3',
  },
  {
    id: 'cantor-zaher_kiahk-mohayar',
    hymnId: 'kiahk-mohayar',
    cantorId: 'cantor-zaher',
    localAudioPath: 'staging/kiahk_new/trimmed/kiahk_mohayar_zaher.mp3',
  },
  {
    id: 'cantor-ibrahim_sherat-kiahk',
    hymnId: 'sherat-kiahk',
    cantorId: 'cantor-ibrahim',
    localAudioPath: 'staging/kiahk_new/trimmed/kiahk_sherat_ibrahim.mp3',
  },
];

async function main() {
  console.log('🚀 Publishing New Kiahk Hymns Suite & Reorganizing Subgenres...\n');

  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const storage = getStorage(app);
  const auth = getAuth(app);

  await signInAnonymously(auth);
  console.log('✅ Authenticated anonymously with Firebase.\n');

  // 1. Upload all audio tracks to Firebase Storage
  console.log('☁️ Uploading audio tracks to Firebase Storage...');
  for (const rec of NEW_RECORDINGS) {
    const fileBuf = fs.readFileSync(rec.localAudioPath);
    const storagePath = `tracks/${rec.cantorId}/${rec.id}.mp3`;
    const sRef = ref(storage, storagePath);
    await uploadBytes(sRef, fileBuf, { contentType: 'audio/mpeg' });
    console.log(`  ✅ Uploaded: ${storagePath} (${(fileBuf.length / (1024 * 1024)).toFixed(2)} MB)`);
  }

  // 2. Write/Upsert Hymns to Cloud Firestore
  console.log('\n📄 Writing Hymn documents to Cloud Firestore...');
  for (const h of NEW_HYMNS) {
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
    console.log(`  ✅ Synced hymn: hymns/${h.id} (subGenre: ${h.subGenre})`);
  }

  // Update doxology-1-kiahk subGenreId to General
  await setDoc(doc(db, 'hymns', 'doxology-1-kiahk'), {
    subGenreId: { kiahk: 'General' },
    updatedAt: serverTimestamp(),
  }, { merge: true });
  console.log('  ✅ Updated doxology-1-kiahk subGenreId to General.');

  // 3. Write/Upsert Recordings to Cloud Firestore
  console.log('\n🎵 Writing Recording documents to Cloud Firestore...');
  // helper to get audio duration via ffprobe
  const { execSync } = await import('child_process');
  for (const rec of NEW_RECORDINGS) {
    const durStr = execSync(`ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${rec.localAudioPath}"`).toString().trim();
    const duration = parseFloat(durStr);

    const recDoc = {
      id: rec.id,
      hymnId: rec.hymnId,
      cantorId: rec.cantorId,
      audioUrl: `tracks/${rec.cantorId}/${rec.id}.mp3`,
      audioLength: duration,
      markers: [],
      lyricsMapping: [],
      active: true,
      mode: 'listen',
      cantorCloudActive: true,
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'recordings', rec.id), recDoc, { merge: true });
    console.log(`  ✅ Synced recording: recordings/${rec.id} (${duration.toFixed(2)}s, mode: listen)`);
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
  console.log('  ✅ Synced genres/kiahk content with General, Liturgy, Vespers Praises, Midnight Praises.');

  // 5. Export Firestore to all 4 mirrors and deploy catalog.json to Firebase Storage CDN
  console.log('\n📦 Exporting complete catalog from Cloud Firestore & syncing mirrors...');
  await uploadCatalogToStorage();

  console.log('\n🎉 ALL KIAHK HYMNS, RECORDINGS & REORGANIZATION ARE DEPLOYED!');
}

main().catch(err => {
  console.error('Fatal error during publish:', err);
  process.exit(1);
});
