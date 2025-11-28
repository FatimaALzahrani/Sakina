import express from "express";
import cors from "cors";
import OpenAI from "openai";
import dotenv from "dotenv";
import { initializeApp } from "firebase/app";
import {
  getDatabase,
  ref,
  set,
  get,
  update,
  increment,
} from "firebase/database";
import crypto from "crypto";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: process.env.FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.FIREBASE_DATABASE_URL,
  projectId: process.env.FIREBASE_PROJECT_ID,
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.FIREBASE_APP_ID,
  measurementId: process.env.FIREBASE_MEASUREMENT_ID,
};

const firebaseApp = initializeApp(firebaseConfig);
const database = getDatabase(firebaseApp);

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const verses = [
  {
    id: 1,
    arabic: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا * إِنَّ مَعَ الْعُسْرِ يُسْرًا",
    english:
      "For indeed, with hardship comes ease. Indeed, with hardship comes ease.",
    tafsir:
      "الله يطمئن عباده بأن الفرج والتيسير يأتيان مع الضيق والعسر، وليس بعدهما فقط، وتكرار الآية للتأكيد على أن اليسر الواحد سيغلب العسر",
    surah: "الشرح",
    verse: "5-6",
    categories: ["sadness", "despair", "anxiety", "difficulty"],
    weight: 10,
  },
  {
    id: 2,
    arabic: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",
    english: "Verily, in the remembrance of Allah do hearts find rest.",
    tafsir:
      "القلوب لا تجد السكينة والطمأنينة الحقيقية إلا بذكر الله، فذكره سبحانه دواء القلوب ونور الصدور",
    surah: "الرعد",
    verse: "28",
    categories: ["anxiety", "sadness", "weak_faith", "stress"],
    weight: 10,
  },
  {
    id: 3,
    arabic:
      "وَلَا تَيْأَسُوا مِن رَّوْحِ اللَّهِ ۖ إِنَّهُ لَا يَيْأَسُ مِن رَّوْحِ اللَّهِ إِلَّا الْقَوْمُ الْكَافِرُونَ",
    english:
      "And despair not of the Mercy of Allah, for none despairs of Allah's Mercy except those who disbelieve.",
    tafsir:
      "النهي عن اليأس من رحمة الله مهما اشتدت الكروب، فاليأس من صفات الكافرين وليس المؤمنين، ورحمة الله وسعت كل شيء",
    surah: "يوسف",
    verse: "87",
    categories: ["despair", "sadness", "hopelessness"],
    weight: 10,
  },
  {
    id: 4,
    arabic: "لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ",
    english: "If you are grateful, I will surely increase you in favor.",
    tafsir:
      "وعد إلهي صريح بزيادة النعم لمن يشكر، والشكر باللسان والقلب والجوارح، وهو سبب حفظ النعم وزيادتها",
    surah: "إبراهيم",
    verse: "7",
    categories: ["gratitude", "happiness", "blessing"],
    weight: 10,
  },
  {
    id: 5,
    arabic:
      "وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ",
    english:
      "And when My servants ask you concerning Me, indeed I am near. I respond to the invocation of the supplicant when he calls upon Me.",
    tafsir:
      "الله قريب من عباده، يسمع دعاءهم ويستجيب لهم بلا واسطة، فلا حاجة لوسيط بين العبد وربه",
    surah: "البقرة",
    verse: "186",
    categories: ["weak_faith", "loneliness", "prayer"],
    weight: 10,
  },
  {
    id: 6,
    arabic: "وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ",
    english: "And when I am ill, it is He who cures me.",
    tafsir:
      "الشفاء الحقيقي من الله وحده، وإن كان بأسباب، فالأسباب لا تنفع إلا بإذن الله، وهو القادر على كل شيء",
    surah: "الشعراء",
    verse: "80",
    categories: ["illness", "pain", "health"],
    weight: 10,
  },
  {
    id: 7,
    arabic:
      "وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا * وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ",
    english:
      "And whoever fears Allah, He will make for him a way out. And will provide for him from where he does not expect.",
    tafsir:
      "من اتقى الله بفعل الأوامر وترك النواهي، جعل له مخرجاً من كل ضيق، ورزقه من حيث لا يحتسب ولا يتوقع",
    surah: "الطلاق",
    verse: "2-3",
    categories: ["anxiety", "financial", "difficulty"],
    weight: 10,
  },
  {
    id: 8,
    arabic: "إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",
    english: "Indeed, Allah is with the patient.",
    tafsir:
      "معية خاصة من الله للصابرين على البلاء، بالنصر والتأييد والتوفيق، فمن صبر ظفر",
    surah: "البقرة",
    verse: "153",
    categories: ["sadness", "patience", "trial"],
    weight: 9,
  },
  {
    id: 9,
    arabic: "رَبِّ اشْرَحْ لِي صَدْرِي * وَيَسِّرْ لِي أَمْرِي",
    english: "My Lord, expand for me my breast and ease for me my task.",
    tafsir:
      "دعاء موسى عليه السلام لما كلفه الله برسالة عظيمة، فطلب انشراح الصدر وتيسير الأمر، وهو دعاء جامع نافع",
    surah: "طه",
    verse: "25-26",
    categories: ["anxiety", "difficulty", "stress"],
    weight: 10,
  },
  {
    id: 10,
    arabic:
      "وَاللَّهُ غَالِبٌ عَلَىٰ أَمْرِهِ وَلَٰكِنَّ أَكْثَرَ النَّاسِ لَا يَعْلَمُونَ",
    english:
      "And Allah is predominant over His affair, but most of the people do not know.",
    tafsir:
      "مشيئة الله نافذة وأمره غالب، وما شاء كان وما لم يشأ لم يكن، لكن أكثر الناس غافلون عن هذه الحقيقة",
    surah: "يوسف",
    verse: "21",
    categories: ["trust", "anxiety", "control"],
    weight: 9,
  },
  {
    id: 11,
    arabic: "وَاصْبِرْ لِحُكْمِ رَبِّكَ فَإِنَّكَ بِأَعْيُنِنَا",
    english:
      "And be patient for the decision of your Lord, for indeed, you are in Our eyes.",
    tafsir:
      "أمر بالصبر على قضاء الله وقدره، مع تطمين بأن الله يراك ويحفظك ويرعاك، فأنت في عنايته ورعايته",
    surah: "الطور",
    verse: "48",
    categories: ["patience", "sadness", "trial"],
    weight: 9,
  },
  {
    id: 12,
    arabic:
      "وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِّلْمُؤْمِنِينَ",
    english:
      "And We send down of the Quran that which is healing and mercy for the believers.",
    tafsir:
      "القرآن شفاء للقلوب من أمراض الشبهات والشهوات، وشفاء للأبدان بالرقية الشرعية، ورحمة شاملة للمؤمنين",
    surah: "الإسراء",
    verse: "82",
    categories: ["illness", "weak_faith", "healing"],
    weight: 10,
  },
  {
    id: 13,
    arabic: "فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ",
    english:
      "So remember Me; I will remember you. And be grateful to Me and do not deny Me.",
    tafsir:
      "أمر بذكر الله ووعد بأنه يذكر من ذكره، وذكر الله للعبد أعظم من ذكر العبد له، ومع الذكر الشكر على النعم",
    surah: "البقرة",
    verse: "152",
    categories: ["gratitude", "weak_faith", "remembrance"],
    weight: 9,
  },
  {
    id: 14,
    arabic:
      "وَلَا تَهِنُوا وَلَا تَحْزَنُوا وَأَنتُمُ الْأَعْلَوْنَ إِن كُنتُم مُّؤْمِنِينَ",
    english:
      "So do not weaken and do not grieve, and you will be superior if you are true believers.",
    tafsir:
      "نهي عن الضعف والحزن، وتذكير بأن المؤمن أعلى منزلة عند الله من غيره مهما واجه من صعاب في الدنيا",
    surah: "آل عمران",
    verse: "139",
    categories: ["sadness", "weakness", "strength"],
    weight: 9,
  },
  {
    id: 15,
    arabic: "وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ",
    english: "And He is with you wherever you are.",
    tafsir:
      "الله معنا بعلمه وسمعه وبصره وقدرته، يرانا ويسمعنا ويعلم أحوالنا أينما كنا، فلا نخشى مع هذه المعية",
    surah: "الحديد",
    verse: "4",
    categories: ["loneliness", "anxiety", "presence"],
    weight: 9,
  },
  {
    id: 16,
    arabic:
      "وَلَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا",
    english:
      "Do not despair of the mercy of Allah. Indeed, Allah forgives all sins.",
    tafsir:
      "النهي عن القنوط من رحمة الله مهما عظمت الذنوب، فإن الله يغفر الذنوب جميعاً لمن تاب وأناب إليه",
    surah: "الزمر",
    verse: "53",
    categories: ["guilt", "despair", "forgiveness"],
    weight: 10,
  },
  {
    id: 17,
    arabic: "وَمَا مِن دَابَّةٍ فِي الْأَرْضِ إِلَّا عَلَى اللَّهِ رِزْقُهَا",
    english:
      "And there is no creature on earth but that upon Allah is its provision.",
    tafsir:
      "الله متكفل برزق كل دابة على وجه الأرض، فلا داعي للقلق على الرزق، فهو مضمون من الله بوعده الصادق",
    surah: "هود",
    verse: "6",
    categories: ["financial", "anxiety", "provision"],
    weight: 9,
  },
  {
    id: 18,
    arabic:
      "اللَّهُ لَطِيفٌ بِعِبَادِهِ يَرْزُقُ مَن يَشَاءُ ۖ وَهُوَ الْقَوِيُّ الْعَزِيزُ",
    english:
      "Allah is Subtle with His servants; He gives provisions to whom He wills. And He is the Powerful, the Exalted in Might.",
    tafsir:
      "لطف الله بعباده يشمل الرزق والرحمة والتدبير الحكيم، ويرزق من يشاء بقوته وعزته",
    surah: "الشورى",
    verse: "19",
    categories: ["financial", "provision", "trust"],
    weight: 8,
  },
  {
    id: 19,
    arabic: "وَاللَّهُ يُرِيدُ أَن يَتُوبَ عَلَيْكُمْ",
    english: "And Allah wants to accept your repentance.",
    tafsir:
      "الله يريد التوبة لعباده ويفرح بها، ويحب التوابين، فباب التوبة مفتوح ما لم تغرغر الروح",
    surah: "النساء",
    verse: "27",
    categories: ["guilt", "repentance", "hope"],
    weight: 9,
  },
  {
    id: 20,
    arabic:
      "إِنَّ اللَّهَ لَا يُغَيِّرُ مَا بِقَوْمٍ حَتَّىٰ يُغَيِّرُوا مَا بِأَنفُسِهِمْ",
    english:
      "Indeed, Allah will not change the condition of a people until they change what is in themselves.",
    tafsir:
      "التغيير يبدأ من الداخل، فمن أراد تغيير حاله للأحسن فليبدأ بتغيير نفسه وإصلاح قلبه وعمله",
    surah: "الرعد",
    verse: "11",
    categories: ["guidance", "change", "improvement"],
    weight: 9,
  },
  {
    id: 21,
    arabic: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ",
    english:
      "Sufficient for us is Allah, and He is the best Disposer of affairs.",
    tafsir:
      "الله كافينا ونعم الوكيل الذي يتولى أمورنا، ومن توكل على الله كفاه، وهذا ما قاله إبراهيم حين ألقي في النار",
    surah: "آل عمران",
    verse: "173",
    categories: ["anxiety", "trust", "reliance"],
    weight: 10,
  },
  {
    id: 22,
    arabic: "وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ",
    english: "And your Lord is going to give you, and you will be satisfied.",
    tafsir:
      "وعد من الله لنبيه بالعطاء المستمر حتى يرضى، وهو وعد لكل مؤمن بأن الله سيعطيه حتى يرضى",
    surah: "الضحى",
    verse: "5",
    categories: ["hope", "provision", "satisfaction"],
    weight: 9,
  },
  {
    id: 23,
    arabic: "أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ",
    english: "Did We not expand for you your breast?",
    tafsir:
      "تذكير بنعمة شرح الصدر وانفساحه، وهي من أعظم النعم التي يمن الله بها على عباده",
    surah: "الشرح",
    verse: "1",
    categories: ["gratitude", "blessing", "comfort"],
    weight: 8,
  },
  {
    id: 24,
    arabic:
      "إِنَّ رَبِّي لَطِيفٌ لِّمَا يَشَاءُ ۚ إِنَّهُ هُوَ الْعَلِيمُ الْحَكِيمُ",
    english:
      "Indeed, my Lord is Subtle in what He wills. Indeed, it is He who is the Knowing, the Wise.",
    tafsir:
      "لطف الله يأتي بالخير من حيث لا نحتسب، ويصرف الشر بحكمته، فهو العليم بأحوالنا الحكيم في تدبيره",
    surah: "يوسف",
    verse: "100",
    categories: ["trust", "patience", "wisdom"],
    weight: 8,
  },
  {
    id: 25,
    arabic:
      "وَعَسَىٰ أَن تَكْرَهُوا شَيْئًا وَهُوَ خَيْرٌ لَّكُمْ ۖ وَعَسَىٰ أَن تُحِبُّوا شَيْئًا وَهُوَ شَرٌّ لَّكُمْ ۗ وَاللَّهُ يَعْلَمُ وَأَنتُمْ لَا تَعْلَمُونَ",
    english:
      "But perhaps you hate a thing and it is good for you; and perhaps you love a thing and it is bad for you. And Allah Knows, while you know not.",
    tafsir:
      "ما نكرهه قد يكون فيه الخير الكثير، وما نحبه قد يكون فيه الشر، والله يعلم حقيقة الأمور ونحن لا نعلم",
    surah: "البقرة",
    verse: "216",
    categories: ["trust", "difficulty", "wisdom"],
    weight: 9,
  },
  {
    id: 26,
    arabic:
      "قُلْ لَن يُصِيبَنَا إِلَّا مَا كَتَبَ اللَّهُ لَنَا ۖ هُوَ مَوْلَانَا ۚ وَعَلَى اللَّهِ فَلْيَتَوَكَّلِ الْمُؤْمِنُونَ",
    english:
      "Say, 'Never will we be struck except by what Allah has decreed for us; He is our protector.' And upon Allah let the believers rely.",
    tafsir:
      "الإيمان بالقدر والتوكل على الله، فلن يصيبنا إلا ما كتبه الله لنا، وهو مولانا وناصرنا",
    surah: "التوبة",
    verse: "51",
    categories: ["anxiety", "trust", "fate"],
    weight: 9,
  },
  {
    id: 27,
    arabic: "وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ",
    english: "And that there is not for man except that for which he strives.",
    tafsir:
      "الإنسان لا ينال إلا ما سعى له وعمل من أجله، فالجزاء من جنس العمل، وهذا تحفيز على السعي والعمل",
    surah: "النجم",
    verse: "39",
    categories: ["motivation", "work", "effort"],
    weight: 7,
  },
  {
    id: 28,
    arabic:
      "وَلَا تَحْزَنْ عَلَيْهِمْ وَلَا تَكُن فِي ضَيْقٍ مِّمَّا يَمْكُرُونَ",
    english:
      "And do not grieve over them or be in distress from what they conspire.",
    tafsir:
      "تطمين من الله بعدم الحزن والضيق مما يفعله الناس، فالله حافظ ومدبر الأمور",
    surah: "النحل",
    verse: "127",
    categories: ["sadness", "worry", "peace"],
    weight: 7,
  },
  {
    id: 29,
    arabic:
      "وَبَشِّرِ الصَّابِرِينَ * الَّذِينَ إِذَا أَصَابَتْهُم مُّصِيبَةٌ قَالُوا إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
    english:
      "And give good tidings to the patient, who, when disaster strikes them, say, 'Indeed we belong to Allah, and indeed to Him we will return.'",
    tafsir:
      "بشارة للصابرين الذين يسترجعون عند المصيبة، فيقولون إنا لله وإنا إليه راجعون، وهذا من علامات الإيمان",
    surah: "البقرة",
    verse: "155-156",
    categories: ["patience", "trial", "acceptance"],
    weight: 9,
  },
  {
    id: 30,
    arabic: "وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ",
    english: "And whoever relies upon Allah - then He is sufficient for him.",
    tafsir:
      "من توكل على الله حق التوكل كفاه الله ما أهمه، فالله حسبه ونعم الوكيل",
    surah: "الطلاق",
    verse: "3",
    categories: ["trust", "reliance", "sufficiency"],
    weight: 10,
  },
  {
    id: 31,
    arabic: "إِنَّ اللَّهَ لَا يُحِبُّ الْفَرِحِينَ",
    english: "Indeed, Allah does not like the exultant.",
    tafsir:
      "النهي عن الفرح المذموم وهو الفرح بالدنيا المؤدي للكبر والبطر، أما الفرح بنعم الله وطاعته فمحمود",
    surah: "القصص",
    verse: "76",
    categories: ["guidance", "humility", "moderation"],
    weight: 6,
  },
  {
    id: 32,
    arabic:
      "وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ وَإِنَّهَا لَكَبِيرَةٌ إِلَّا عَلَى الْخَاشِعِينَ",
    english:
      "And seek help through patience and prayer, and indeed, it is difficult except for the humbly submissive.",
    tafsir:
      "الأمر بالاستعانة بالصبر والصلاة عند المصائب والشدائد، فهما من أعظم ما يعين العبد على تحمل البلاء",
    surah: "البقرة",
    verse: "45",
    categories: ["patience", "prayer", "difficulty"],
    weight: 9,
  },
  {
    id: 33,
    arabic:
      "فَاصْبِرْ إِنَّ وَعْدَ اللَّهِ حَقٌّ ۖ وَلَا يَسْتَخِفَّنَّكَ الَّذِينَ لَا يُوقِنُونَ",
    english:
      "So be patient. Indeed, the promise of Allah is truth. And let them not disquiet you who are not certain in faith.",
    tafsir:
      "أمر بالصبر مع التذكير بأن وعد الله حق لا يتخلف، والنهي عن الاستخفاف بقول من لا يوقنون",
    surah: "الروم",
    verse: "60",
    categories: ["patience", "faith", "certainty"],
    weight: 8,
  },
  {
    id: 34,
    arabic:
      "وَلَنَبْلُوَنَّكُم بِشَيْءٍ مِّنَ الْخَوْفِ وَالْجُوعِ وَنَقْصٍ مِّنَ الْأَمْوَالِ وَالْأَنفُسِ وَالثَّمَرَاتِ ۗ وَبَشِّرِ الصَّابِرِينَ",
    english:
      "And We will surely test you with something of fear and hunger and a loss of wealth and lives and fruits, but give good tidings to the patient.",
    tafsir:
      "الابتلاء سنة الله في خلقه، والله يبتلي عباده بأنواع من البلاء ليختبر صبرهم وإيمانهم، والبشرى للصابرين",
    surah: "البقرة",
    verse: "155",
    categories: ["trial", "patience", "test"],
    weight: 10,
  },
  {
    id: 35,
    arabic: "وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ",
    english: "And your Lord says, 'Call upon Me; I will respond to you.'",
    tafsir:
      "أمر من الله بالدعاء مع وعد بالاستجابة، والدعاء عبادة عظيمة ومن أحب العبادات إلى الله",
    surah: "غافر",
    verse: "60",
    categories: ["prayer", "hope", "response"],
    weight: 10,
  },
  {
    id: 36,
    arabic: "فَإِذَا فَرَغْتَ فَانصَبْ * وَإِلَىٰ رَبِّكَ فَارْغَب",
    english:
      "So when you have finished, then stand up for worship. And to your Lord direct your longing.",
    tafsir:
      "إذا فرغت من عمل فاجتهد في عمل آخر من الطاعات، واجعل رغبتك ورجاءك إلى ربك وحده",
    surah: "الشرح",
    verse: "7-8",
    categories: ["motivation", "worship", "devotion"],
    weight: 8,
  },
  {
    id: 37,
    arabic: "وَلَا تُلْقُوا بِأَيْدِيكُمْ إِلَى التَّهْلُكَةِ",
    english: "And do not throw yourselves into destruction.",
    tafsir:
      "النهي عن إلقاء النفس في المهالك، سواء كانت دينية أو دنيوية، والأمر بالحفاظ على النفس",
    surah: "البقرة",
    verse: "195",
    categories: ["guidance", "safety", "caution"],
    weight: 7,
  },
  {
    id: 38,
    arabic: "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا",
    english: "Our Lord, let not our hearts deviate after You have guided us.",
    tafsir:
      "دعاء المؤمنين بأن يثبت الله قلوبهم على الهداية بعد أن هداهم، فالقلوب بين إصبعين من أصابع الرحمن",
    surah: "آل عمران",
    verse: "8",
    categories: ["weak_faith", "guidance", "steadfastness"],
    weight: 9,
  },
  {
    id: 39,
    arabic:
      "وَإِن يَمْسَسْكَ اللَّهُ بِضُرٍّ فَلَا كَاشِفَ لَهُ إِلَّا هُوَ ۖ وَإِن يُرِدْكَ بِخَيْرٍ فَلَا رَادَّ لِفَضْلِهِ",
    english:
      "And if Allah should touch you with adversity, there is no remover of it except Him. And if He intends for you good, then there is no repeller of His bounty.",
    tafsir:
      "لا يكشف الضر إلا الله، ولا يرد الخير إلا هو، فهو المتصرف في الكون، والأمر كله بيده",
    surah: "يونس",
    verse: "107",
    categories: ["trust", "reliance", "sovereignty"],
    weight: 9,
  },
  {
    id: 40,
    arabic: "فَلَا تَخَافُوهُمْ وَخَافُونِ إِن كُنتُم مُّؤْمِنِينَ",
    english: "So fear them not, but fear Me, if you are true believers.",
    tafsir:
      "النهي عن الخوف من المخلوقين والأمر بالخوف من الله وحده، فهذا من تمام الإيمان والتوحيد",
    surah: "آل عمران",
    verse: "175",
    categories: ["fear", "faith", "courage"],
    weight: 8,
  },
  {
    id: 41,
    arabic: "وَمَا النَّصْرُ إِلَّا مِنْ عِندِ اللَّهِ",
    english: "And victory is not but from Allah.",
    tafsir:
      "النصر والظفر من عند الله وحده، فمهما كانت الأسباب فإن النصر بيد الله يؤتيه من يشاء",
    surah: "آل عمران",
    verse: "126",
    categories: ["trust", "victory", "reliance"],
    weight: 7,
  },
  {
    id: 42,
    arabic: "وَلَا تَيْأَسُوا مِن رَّوْحِ اللَّهِ",
    english: "And do not despair of the mercy of Allah.",
    tafsir:
      "النهي عن اليأس من روح الله، أي من رحمته وفرجه، فباب الرحمة مفتوح دائماً",
    surah: "يوسف",
    verse: "87",
    categories: ["hope", "despair", "mercy"],
    weight: 10,
  },
  {
    id: 43,
    arabic: "إِنَّ اللَّهَ يُحِبُّ التَّوَّابِينَ وَيُحِبُّ الْمُتَطَهِّرِينَ",
    english:
      "Indeed, Allah loves those who are constantly repentant and loves those who purify themselves.",
    tafsir:
      "الله يحب التوابين الذين يكثرون من التوبة والاستغفار، ويحب المتطهرين من الأدناس الحسية والمعنوية",
    surah: "البقرة",
    verse: "222",
    categories: ["repentance", "purity", "love"],
    weight: 9,
  },
  {
    id: 44,
    arabic:
      "وَهُوَ الَّذِي يَقْبَلُ التَّوْبَةَ عَنْ عِبَادِهِ وَيَعْفُو عَنِ السَّيِّئَاتِ",
    english:
      "And it is He who accepts repentance from His servants and pardons misdeeds.",
    tafsir:
      "الله يقبل التوبة من عباده مهما عظمت ذنوبهم إذا تابوا توبة نصوحاً، ويعفو عن السيئات بفضله",
    surah: "الشورى",
    verse: "25",
    categories: ["repentance", "forgiveness", "mercy"],
    weight: 10,
  },
  {
    id: 45,
    arabic: "وَاصْبِرْ وَمَا صَبْرُكَ إِلَّا بِاللَّهِ",
    english: "And be patient, and your patience is not but through Allah.",
    tafsir:
      "أمر بالصبر مع التذكير بأن الصبر لا يكون إلا بمعونة الله وتوفيقه، فيطلب من الله العون على الصبر",
    surah: "النحل",
    verse: "127",
    categories: ["patience", "perseverance", "help"],
    weight: 9,
  },
  {
    id: 46,
    arabic:
      "قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ",
    english:
      "Say, 'O My servants who have transgressed against themselves, do not despair of the mercy of Allah.'",
    tafsir:
      "نداء رحيم للعصاة والمذنبين بعدم القنوط من رحمة الله، فإن الله يغفر الذنوب جميعاً للتائبين",
    surah: "الزمر",
    verse: "53",
    categories: ["guilt", "hope", "mercy"],
    weight: 10,
  },
  {
    id: 47,
    arabic: "وَلَلْآخِرَةُ خَيْرٌ لَّكَ مِنَ الْأُولَىٰ",
    english: "And the Hereafter is better for you than the first life.",
    tafsir:
      "الآخرة خير من الدنيا، فما عند الله خير وأبقى، وهذا تسلية للمؤمنين عما فاتهم في الدنيا",
    surah: "الضحى",
    verse: "4",
    categories: ["hope", "perspective", "afterlife"],
    weight: 8,
  },
  {
    id: 48,
    arabic: "إِنَّ مَعَ الْعُسْرِ يُسْرًا",
    english: "Indeed, with hardship comes ease.",
    tafsir:
      "تأكيد على أن اليسر يأتي مع العسر، وليس بعده فقط، فالفرج ملازم للشدة",
    surah: "الشرح",
    verse: "6",
    categories: ["hope", "relief", "ease"],
    weight: 10,
  },
  {
    id: 49,
    arabic: "وَلَا تَحْسَبَنَّ اللَّهَ غَافِلًا عَمَّا يَعْمَلُ الظَّالِمُونَ",
    english: "And never think that Allah is unaware of what the wrongdoers do.",
    tafsir:
      "الله ليس بغافل عما يعمل الظالمون، بل يمهلهم ولا يهملهم، وسيحاسبهم على أعمالهم",
    surah: "إبراهيم",
    verse: "42",
    categories: ["justice", "patience", "awareness"],
    weight: 7,
  },
  {
    id: 50,
    arabic: "أَلَيْسَ اللَّهُ بِكَافٍ عَبْدَهُ",
    english: "Is not Allah sufficient for His Servant?",
    tafsir:
      "الله كافٍ لعبده في كل أموره، فمن كان الله معه فلن يضره شيء، ومن كان الله عليه فلن ينفعه أحد",
    surah: "الزمر",
    verse: "36",
    categories: ["sufficiency", "trust", "reliance"],
    weight: 10,
  },
];

const duas = [
  {
    id: 1,
    arabic:
      "اللَّهُمَّ إِنَّي أَعُوذُ بِكَ مِنَ الْهَمَّ وَالْحَزَنِ وَالْعَجْزِ وَالْكَسَلِ",
    english:
      "O Allah, I seek refuge in You from worry and grief, from incapacity and laziness.",
    source: "صحيح البخاري (6363)",
    categories: ["sadness", "anxiety", "weakness"],
    weight: 10,
  },
  {
    id: 2,
    arabic:
      "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
    english:
      "Our Lord, give us in this world good and in the Hereafter good and protect us from the punishment of the Fire.",
    source: "سورة البقرة (201)",
    categories: ["general", "comprehensive", "protection"],
    weight: 10,
  },
  {
    id: 3,
    arabic: "حَسْبِيَ اللَّهُ وَنِعْمَ الْوَكِيلُ",
    english:
      "Sufficient for me is Allah, and He is the best Disposer of affairs.",
    source: "سورة آل عمران (173)",
    categories: ["trust", "anxiety", "reliance"],
    weight: 10,
  },
  {
    id: 4,
    arabic:
      "لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنَّي كُنتُ مِنَ الظَّالِمِينَ",
    english:
      "There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers.",
    source: "سورة الأنبياء (87) - دعاء يونس",
    categories: ["despair", "difficulty", "salvation"],
    weight: 10,
  },
  {
    id: 5,
    arabic: "رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا",
    english:
      "Our Lord, do not impose blame upon us if we have forgotten or erred.",
    source: "سورة البقرة (286)",
    categories: ["forgiveness", "guilt", "mercy"],
    weight: 10,
  },
  {
    id: 6,
    arabic: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
    english: "All praise is due to Allah, Lord of the worlds.",
    source: "سورة الفاتحة (2)",
    categories: ["gratitude", "praise", "general"],
    weight: 10,
  },
  {
    id: 7,
    arabic:
      "رَبَّنَا آتِنَا مِن لَدُنكَ رَحْمَةً وَهَيَّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا",
    english:
      "Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.",
    source: "سورة الكهف (10)",
    categories: ["guidance", "mercy", "direction"],
    weight: 10,
  },
  {
    id: 8,
    arabic: "رَبَّ اشْرَحْ لِي صَدْرِي وَيَسَّرْ لِي أَمْرِي",
    english: "My Lord, expand for me my breast and ease for me my task.",
    source: "سورة طه (25-26)",
    categories: ["anxiety", "ease", "comfort"],
    weight: 10,
  },
  {
    id: 9,
    arabic:
      "رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً",
    english:
      "Our Lord, let not our hearts deviate after You have guided us and grant us from Yourself mercy.",
    source: "سورة آل عمران (8)",
    categories: ["steadfastness", "guidance", "mercy"],
    weight: 10,
  },
  {
    id: 10,
    arabic:
      "اللَّهُمَّ رَبَّ النَّاسِ أَذْهِبِ الْبَأْسَ اشْفِ أَنْتَ الشَّافِي لَا شِفَاءَ إِلَّا شِفَاؤُكَ",
    english:
      "O Allah, Lord of mankind, remove the hardship and heal, You are the Healer, there is no healing except Your healing.",
    source: "صحيح البخاري (5675)",
    categories: ["illness", "healing", "health"],
    weight: 10,
  },
  {
    id: 11,
    arabic:
      "اللَّهُمَّ إِنَّي أَعُوذُ بِكَ مِنَ الْعَجْزِ وَالْكَسَلِ وَالْجُبْنِ وَالْبُخْلِ",
    english:
      "O Allah, I seek refuge in You from incapacity, laziness, cowardice, and miserliness.",
    source: "صحيح مسلم (2706)",
    categories: ["weakness", "strength", "protection"],
    weight: 9,
  },
  {
    id: 12,
    arabic:
      "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَىٰ وَالتُّقَىٰ وَالْعَفَافَ وَالْغِنَىٰ",
    english:
      "O Allah, I ask You for guidance, piety, chastity, and self-sufficiency.",
    source: "صحيح مسلم (2721)",
    categories: ["guidance", "piety", "contentment"],
    weight: 9,
  },
  {
    id: 13,
    arabic:
      "اللَّهُمَّ أَعِنِّي عَلَىٰ ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ",
    english:
      "O Allah, help me remember You, to be grateful to You, and to worship You in an excellent manner.",
    source: "سنن أبي داود (1522)",
    categories: ["remembrance", "gratitude", "worship"],
    weight: 9,
  },
  {
    id: 14,
    arabic:
      "رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالْإِيمَانِ",
    english: "Our Lord, forgive us and our brothers who preceded us in faith.",
    source: "سورة الحشر (10)",
    categories: ["forgiveness", "unity", "mercy"],
    weight: 9,
  },
  {
    id: 15,
    arabic:
      "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ زَوَالِ نِعْمَتِكَ وَتَحَوُّلِ عَافِيَتِكَ وَفُجَاءَةِ نِقْمَتِكَ",
    english:
      "O Allah, I seek refuge in You from the removal of Your favor, the decline of the wellness You have given, and Your sudden punishment.",
    source: "صحيح مسلم (2739)",
    categories: ["protection", "gratitude", "safety"],
    weight: 9,
  },
  {
    id: 16,
    arabic: "رَبَّنَا اغْفِرْ لَنَا ذُنُوبَنَا وَإِسْرَافَنَا فِي أَمْرِنَا",
    english:
      "Our Lord, forgive us our sins and the excess committed in our affairs.",
    source: "سورة آل عمران (147)",
    categories: ["forgiveness", "guilt", "repentance"],
    weight: 10,
  },
  {
    id: 17,
    arabic:
      "رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ",
    english:
      "My Lord, enable me to be grateful for Your favor which You have bestowed upon me.",
    source: "سورة النمل (19)",
    categories: ["gratitude", "thankfulness", "blessing"],
    weight: 9,
  },
  {
    id: 18,
    arabic:
      "رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ",
    english:
      "Our Lord, grant us from among our spouses and offspring comfort to our eyes.",
    source: "سورة الفرقان (74)",
    categories: ["family", "happiness", "peace"],
    weight: 8,
  },
  {
    id: 19,
    arabic: "اللَّهُمَّ اهْدِنِي وَسَدِّدْنِي",
    english: "O Allah, guide me and grant me uprightness.",
    source: "صحيح مسلم (2725)",
    categories: ["guidance", "direction", "righteousness"],
    weight: 9,
  },
  {
    id: 20,
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الثَّبَاتَ فِي الْأَمْرِ",
    english: "O Allah, I ask You for steadfastness in affairs.",
    source: "سنن النسائي (1305)",
    categories: ["steadfastness", "strength", "perseverance"],
    weight: 9,
  },
  {
    id: 21,
    arabic:
      "اللَّهُمَّ اغْفِرْ لِي خَطِيئَتِي وَجَهْلِي وَإِسْرَافِي فِي أَمْرِي",
    english:
      "O Allah, forgive my mistakes, my ignorance, and my excess in my affairs.",
    source: "صحيح البخاري (6398)",
    categories: ["forgiveness", "mercy", "repentance"],
    weight: 10,
  },
  {
    id: 22,
    arabic: "رَبَّنَا لَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ",
    english:
      "Our Lord, and burden us not with that which we have no ability to bear.",
    source: "سورة البقرة (286)",
    categories: ["relief", "mercy", "ease"],
    weight: 9,
  },
  {
    id: 23,
    arabic:
      "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا طَيِّبًا وَعَمَلًا مُتَقَبَّلًا",
    english:
      "O Allah, I ask You for beneficial knowledge, good provision, and accepted deeds.",
    source: "سنن ابن ماجه (925)",
    categories: ["knowledge", "provision", "success"],
    weight: 9,
  },
  {
    id: 24,
    arabic: "رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي",
    english:
      "My Lord, make me an establisher of prayer, and from my descendants.",
    source: "سورة إبراهيم (40)",
    categories: ["prayer", "family", "worship"],
    weight: 8,
  },
  {
    id: 25,
    arabic: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ عِلْمٍ لَا يَنْفَعُ",
    english:
      "O Allah, I seek refuge in You from knowledge that does not benefit.",
    source: "سنن ابن ماجه (3843)",
    categories: ["knowledge", "guidance", "benefit"],
    weight: 7,
  },
  {
    id: 26,
    arabic: "رَبَّنَا تَقَبَّلْ مِنَّا ۖ إِنَّكَ أَنتَ السَّمِيعُ الْعَلِيمُ",
    english:
      "Our Lord, accept this from us. Indeed, You are the Hearing, the Knowing.",
    source: "سورة البقرة (127)",
    categories: ["acceptance", "worship", "prayer"],
    weight: 9,
  },
  {
    id: 27,
    arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ",
    english: "O Allah, I ask You from Your bounty.",
    source: "سنن الترمذي (3553)",
    categories: ["provision", "bounty", "request"],
    weight: 8,
  },
  {
    id: 28,
    arabic: "رَبِّ هَبْ لِي مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً",
    english: "My Lord, grant me from Yourself a good offspring.",
    source: "سورة آل عمران (38)",
    categories: ["family", "offspring", "blessing"],
    weight: 7,
  },
  {
    id: 29,
    arabic:
      "اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ",
    english:
      "O Allah, make what is lawful sufficient for me over what is unlawful, and make me independent of all except You.",
    source: "سنن الترمذي (3563)",
    categories: ["contentment", "sufficiency", "independence"],
    weight: 9,
  },
  {
    id: 30,
    arabic: "رَبَّنَا وَآتِنَا مَا وَعَدتَّنَا عَلَىٰ رُسُلِكَ",
    english:
      "Our Lord, and grant us what You promised us through Your messengers.",
    source: "سورة آل عمران (194)",
    categories: ["promise", "hope", "fulfillment"],
    weight: 8,
  },
];

const emotionCategories = {
  sadness: {
    keywords: [
      "حزن",
      "حزين",
      "مكتئب",
      "كآبة",
      "بكيت",
      "بكاء",
      "دموع",
      "ألم",
      "وجع نفسي",
      "متألم نفسياً",
      "محبط",
      "يائس من الحياة",
      "تعبان نفسي",
      "مهموم",
      "ضايق",
      "زعلان",
      "مضايق",
      "منكسر",
      "قلبي يوجع",
      "نفسيتي تعبانة",
      "مو قادر",
      "محطم",
      "مكسور",
      "صدري ضايق",
    ],
    weight: 1.2,
  },
  anxiety: {
    keywords: [
      "قلق",
      "قلقان",
      "خائف",
      "خوف",
      "توتر",
      "متوتر",
      "ضيق",
      "خنقة",
      "مهموم",
      "قلق من",
      "خايف من",
      "رعب",
      "فزع",
      "هلع",
      "وسواس",
      "أفكار سلبية",
      "مقهور",
      "مكتوم",
      "ضيقة صدر",
      "مختنق",
      "خايف من المستقبل",
      "متخوف",
    ],
    weight: 1.3,
  },
  anger: {
    keywords: [
      "غضب",
      "غضبان",
      "زعلان",
      "منزعج",
      "مستفز",
      "غاضب",
      "عصبي",
      "متضايق",
      "عصباني",
      "مغاظ",
      "محنق",
      "متنرفز",
      "زعل شديد",
      "اعصابي تعبانة",
      "مستفز جداً",
      "ما أطيقه",
    ],
    weight: 1.1,
  },
  despair: {
    keywords: [
      "يأس",
      "يائس",
      "فقدت الأمل",
      "لا أمل",
      "استسلمت",
      "ميؤوس منه",
      "محبط جداً",
      "مافي فايدة",
      "مافيه أمل",
      "انتهيت",
      "خلاص تعبت",
      "ماعاد فيني",
      "مافي حل",
      "ضايع",
      "مافي مخرج",
    ],
    weight: 1.5,
  },
  gratitude: {
    keywords: [
      "شكر",
      "امتنان",
      "ممتن لله",
      "فرح",
      "فرحان",
      "سعيد",
      "مبسوط",
      "فزت",
      "نجحت",
      "حمد",
      "الحمد لله",
      "مسرور",
      "فرحة",
      "بشرى",
      "نجاح",
      "انبسطت",
      "سعادة",
      "نعمة",
      "بركة",
    ],
    weight: 1.0,
  },
  guidance: {
    keywords: [
      "حائر",
      "لا أعرف",
      "محتار",
      "ضايع",
      "تائه",
      "مش عارف",
      "نصيحة",
      "إرشاد",
      "حيران",
      "مو عارف وش أسوي",
      "ودي أعرف",
      "كيف",
      "ماذا أفعل",
      "أحتاج مساعدة",
      "محتاج توجيه",
    ],
    weight: 1.0,
  },
  weak_faith: {
    keywords: [
      "ضعف إيمان",
      "بعدت عن الله",
      "غافل",
      "مقصر في العبادة",
      "تركت الصلاة",
      "ذنوب كثيرة",
      "معاصي",
      "قلبي قاسي",
      "ما أحس بالله",
      "ابتعدت عن الطاعة",
      "تقصير",
      "غفلة",
      "مقصر في حق الله",
    ],
    weight: 1.2,
  },
  illness: {
    keywords: [
      "مريض",
      "مرض",
      "ألم جسدي",
      "وجع في جسمي",
      "تعبان جسدياً",
      "صحتي تعبانة",
      "شفاء",
      "علاج",
      "وجعان",
      "مرضان",
      "مستشفى",
      "دواء",
      "عملية",
      "مرض مزمن",
    ],
    weight: 1.3,
  },
};

function hashUserId(ip) {
  return crypto.createHash("sha256").update(ip).digest("hex").substring(0, 16);
}

function analyzeEmotionLocally(text) {
  const normalizedText = text.toLowerCase().trim();
  const scores = {};

  Object.keys(emotionCategories).forEach((category) => {
    const { keywords, weight } = emotionCategories[category];
    let score = 0;
    let matchCount = 0;

    keywords.forEach((keyword) => {
      const regex = new RegExp(keyword, "gi");
      const matches = normalizedText.match(regex);
      if (matches) {
        matchCount += matches.length;
        score += 10 * matches.length * weight;
      }
    });

    if (score > 0) {
      scores[category] = {
        score: Math.round(score),
        matchCount,
        confidence: Math.min(95, 60 + matchCount * 10),
      };
    }
  });

  const sortedCategories = Object.entries(scores)
    .sort((a, b) => b[1].score - a[1].score)
    .map(([category, data]) => ({
      category,
      score: data.score,
      confidence: data.confidence,
    }));

  return sortedCategories.length > 0
    ? sortedCategories
    : [{ category: "sadness", score: 10, confidence: 50 }];
}

async function getUserHistory(userId) {
  try {
    const historyRef = ref(database, `userHistory/${userId}`);
    const snapshot = await get(historyRef);

    if (snapshot.exists()) {
      return snapshot.val();
    } else {
      const defaultHistory = { usedVerses: [], usedDuas: [] };
      await set(historyRef, defaultHistory);
      return defaultHistory;
    }
  } catch (error) {
    console.error("Error getting user history:", error);
    return { usedVerses: [], usedDuas: [] };
  }
}

async function updateUserHistory(userId, verseId, duaId) {
  try {
    const historyRef = ref(database, `userHistory/${userId}`);
    const snapshot = await get(historyRef);
    const history = snapshot.exists()
      ? snapshot.val()
      : { usedVerses: [], usedDuas: [] };

    history.usedVerses.push(verseId);
    history.usedDuas.push(duaId);

    if (history.usedVerses.length > 20) {
      history.usedVerses = history.usedVerses.slice(-15);
    }
    if (history.usedDuas.length > 15) {
      history.usedDuas = history.usedDuas.slice(-10);
    }

    await set(historyRef, history);
  } catch (error) {
    console.error("Error updating user history:", error);
  }
}

function selectBestVerse(emotionScores, usedVerses = []) {
  const verseScores = verses.map((verse) => {
    if (usedVerses.includes(verse.id)) {
      return { verse, score: 0 };
    }

    let totalScore = 0;

    emotionScores.forEach(({ category, score }) => {
      if (verse.categories.includes(category)) {
        totalScore += score * verse.weight;
      }
    });

    return { verse, score: totalScore };
  });

  verseScores.sort((a, b) => b.score - a.score);

  const topVerses = verseScores.slice(0, 5).filter((v) => v.score > 0);
  if (topVerses.length === 0) {
    const unusedVerses = verses.filter((v) => !usedVerses.includes(v.id));
    return unusedVerses.length > 0
      ? unusedVerses[Math.floor(Math.random() * unusedVerses.length)]
      : verses[0];
  }

  return topVerses[Math.floor(Math.random() * topVerses.length)].verse;
}

function selectBestDua(emotionScores, usedDuas = []) {
  const duaScores = duas.map((dua) => {
    if (usedDuas.includes(dua.id)) {
      return { dua, score: 0 };
    }

    let totalScore = 0;

    emotionScores.forEach(({ category, score }) => {
      if (dua.categories.includes(category)) {
        totalScore += score * dua.weight;
      }
    });

    return { dua, score: totalScore };
  });

  duaScores.sort((a, b) => b.score - a.score);

  const topDuas = duaScores.slice(0, 5).filter((d) => d.score > 0);
  if (topDuas.length === 0) {
    const unusedDuas = duas.filter((d) => !usedDuas.includes(d.id));
    return unusedDuas.length > 0
      ? unusedDuas[Math.floor(Math.random() * unusedDuas.length)]
      : duas[0];
  }

  return topDuas[Math.floor(Math.random() * topDuas.length)].dua;
}

async function generateSupportMessage(emotionText, primaryCategory, intensity) {
  const supportPrompts = {
    sadness: "الشخص حزين. رسالة دعم (2-3 جمل) تواسيه وتذكره بالفرج",
    anxiety: "الشخص قلقان. رسالة تطمينية (2-3 جمل) تذكره بالله",
    anger: "الشخص غضبان. رسالة هادئة (2-3 جمل) للتحكم بالمشاعر",
    despair: "الشخص يائس. رسالة قوية (2-3 جمل) تجدد أمله",
    gratitude: "الشخص ممتن. رسالة إيجابية (2-3 جمل) تشاركه فرحته",
    guidance: "الشخص حائر. رسالة إرشادية (2-3 جمل) للتوكل",
    weak_faith: "الشخص ضعيف إيمانياً. رسالة محفزة (2-3 جمل) للعودة",
    illness: "الشخص مريض. رسالة مواساة (2-3 جمل) عن الشفاء",
  };

  const prompt = `النص: "${emotionText}"
المشاعر: ${primaryCategory}
الشدة: ${intensity}

${supportPrompts[primaryCategory] || supportPrompts.sadness}

مهم: رسالة نهائية فقط، 2-3 جمل، عربية فصحى بسيطة`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "مستشار روحاني. رسالة نهائية فقط." },
        { role: "user", content: prompt },
      ],
      temperature: 0.8,
      max_tokens: 200,
    });
    return response.choices[0].message.content.trim();
  } catch (error) {
    return "نسأل الله أن يفرج همك. تذكر أن مع العسر يسراً.";
  }
}

async function analyzeWithAI(emotionText) {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "محلل مشاعر دقيق. JSON فقط." },
        {
          role: "user",
          content: `حلل: "${emotionText}"

فئات: sadness, anxiety, anger, despair, gratitude, guidance, weak_faith, illness

"فزت" "نجحت" = gratitude`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "emotion_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              primary_category: {
                type: "string",
                enum: [
                  "sadness",
                  "anxiety",
                  "anger",
                  "despair",
                  "gratitude",
                  "guidance",
                  "weak_faith",
                  "illness",
                ],
              },
              secondary_categories: {
                type: "array",
                items: {
                  type: "string",
                  enum: [
                    "sadness",
                    "anxiety",
                    "anger",
                    "despair",
                    "gratitude",
                    "guidance",
                    "weak_faith",
                    "illness",
                  ],
                },
              },
              intensity: { type: "string", enum: ["low", "medium", "high"] },
              confidence: { type: "number", minimum: 0, maximum: 100 },
            },
            required: [
              "primary_category",
              "secondary_categories",
              "intensity",
              "confidence",
            ],
            additionalProperties: false,
          },
        },
      },
      temperature: 0.3,
    });
    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    const localScores = analyzeEmotionLocally(emotionText);
    return {
      primary_category: localScores[0]?.category || "sadness",
      secondary_categories: localScores.slice(1, 3).map((s) => s.category),
      intensity:
        localScores[0]?.score > 20
          ? "high"
          : localScores[0]?.score > 10
          ? "medium"
          : "low",
      confidence: localScores[0]?.confidence || 70,
    };
  }
}

app.get("/api/analytics", async (req, res) => {
  try {
    const analyticsRef = ref(database, "analytics");
    const snapshot = await get(analyticsRef);

    if (snapshot.exists()) {
      const data = snapshot.val();
      res.json({
        totalVisitors: data.totalVisitors || 0,
        totalSearches: data.totalSearches || 0,
        lastReset: data.lastReset || new Date().toISOString(),
      });
    } else {
      res.json({
        totalVisitors: 0,
        totalSearches: 0,
        lastReset: new Date().toISOString(),
      });
    }
  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
});

app.post("/api/visitor", async (req, res) => {
  try {
    const userId = hashUserId(req.ip || "anonymous");
    const visitorsRef = ref(database, `visitors/${userId}`);
    const analyticsRef = ref(database, "analytics");

    const visitorSnapshot = await get(visitorsRef);
    const isNewVisitor = !visitorSnapshot.exists();

    if (isNewVisitor) {
      await set(visitorsRef, {
        firstVisit: new Date().toISOString(),
        lastVisit: new Date().toISOString(),
      });

      await update(analyticsRef, {
        totalVisitors: increment(1),
      });
    } else {
      await update(visitorsRef, {
        lastVisit: new Date().toISOString(),
      });
    }

    const analyticsSnapshot = await get(analyticsRef);
    const analytics = analyticsSnapshot.val() || {
      totalVisitors: 0,
      totalSearches: 0,
    };

    res.json({
      totalVisitors: analytics.totalVisitors || 0,
      totalSearches: analytics.totalSearches || 0,
      isNewVisitor,
    });
  } catch (error) {
    console.error("Error recording visitor:", error);
    res.status(500).json({ error: "Failed to record visitor" });
  }
});

app.post("/api/analyze", async (req, res) => {
  const startTime = Date.now();

  try {
    const { emotionText } = req.body;

    if (!emotionText || emotionText.trim().length === 0) {
      return res.status(400).json({ error: "الرجاء كتابة نص", code: "EMPTY" });
    }
    if (emotionText.trim().length < 3) {
      return res.status(400).json({ error: "النص قصير جداً", code: "SHORT" });
    }
    if (emotionText.trim().length > 1000) {
      return res.status(400).json({ error: "النص طويل جداً", code: "LONG" });
    }

    const userId = hashUserId(req.ip || "anonymous");
    const history = await getUserHistory(userId);

    const analyticsRef = ref(database, "analytics");
    await update(analyticsRef, {
      totalSearches: increment(1),
    });

    const analysis = await analyzeWithAI(emotionText);
    const emotionScores = [
      { category: analysis.primary_category, score: 100 },
      ...analysis.secondary_categories.map((cat) => ({
        category: cat,
        score: 50,
      })),
    ];

    const selectedVerse = selectBestVerse(emotionScores, history.usedVerses);
    const selectedDua = selectBestDua(emotionScores, history.usedDuas);

    // history.usedVerses.push(selectedVerse.id);
    // history.usedDuas.push(selectedDua.id);
    // if (history.usedVerses.length > 20)
    //   history.usedVerses = history.usedVerses.slice(-15);
    // if (history.usedDuas.length > 15)
    //   history.usedDuas = history.usedDuas.slice(-10);

    await updateUserHistory(userId, selectedVerse.id, selectedDua.id);

    const supportMessage = await generateSupportMessage(
      emotionText,
      analysis.primary_category,
      analysis.intensity
    );
    const processingTime = Date.now() - startTime;

    res.json({
      analysis: {
        category: analysis.primary_category,
        categories: [
          analysis.primary_category,
          ...analysis.secondary_categories,
        ],
        intensity: analysis.intensity,
        confidence: analysis.confidence,
      },
      verse: selectedVerse,
      dua: selectedDua,
      supportMessage,
      meta: {
        processingTime: `${processingTime}ms`,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("Error:", error);
    if (error.code === "insufficient_quota") {
      return res
        .status(503)
        .json({ error: "الخدمة غير متوفرة مؤقتاً", code: "UNAVAILABLE" });
    }
    res.status(500).json({ error: "حدث خطأ", code: "ERROR" });
  }
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "healthy",
    verses: verses.length,
    duas: duas.length,
    database: "firebase",
  });
});

app.get("/api/stats", (req, res) => {
  res.json({
    verses: verses.length,
    duas: duas.length,
    categories: Object.keys(emotionCategories),
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}`);
  console.log(`${verses.length} verses, ${duas.length} duas`);
});

process.on("SIGINT", () => {
  console.log("\nShutting down...");
  process.exit(0);
});
