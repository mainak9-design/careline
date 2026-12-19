import type { Metric } from "./types";

/**
 * Indian-language words for voice logging, mapped to the English words the voice parser knows.
 * Spoken Indian languages mix in English ("पीरियड", "எனர்ஜி"), so those loanwords are listed too.
 * `words`: whole words or short phrases. `stems`: parts of a longer word (Tamil, Telugu and
 * Malayalam join words: "வலியும்" = pain + and). An empty value means a filler word.
 * Reviewed by rules only: native speakers should check and grow these lists.
 */
export type Lang = "en" | "hi" | "ta" | "te" | "bn" | "ml";

export const LANGS: { id: Lang; name: string; code: string; example: string; ask: Record<Metric, string> }[] = [
  { id: "en", name: "English", code: "en-IN", example: "pain seven, heavy flow, two clots, tired, bloated",
    ask: { pain: "", flow: "", mood: "", energy: "" } },
  { id: "hi", name: "हिन्दी", code: "hi-IN", example: "दर्द सात, ब्लीडिंग ज़्यादा, थकान, पेट फूला",
    ask: { pain: "दर्द कितना है?", flow: "ब्लीडिंग कितनी है?", mood: "मूड कैसा है?", energy: "एनर्जी कैसी है?" } },
  { id: "ta", name: "தமிழ்", code: "ta-IN", example: "வலி ஏழு, ரத்தப்போக்கு அதிகம், சோர்வு, தலைவலி",
    ask: { pain: "வலி எவ்வளவு?", flow: "ரத்தப்போக்கு எவ்வளவு?", mood: "மனநிலை எப்படி?", energy: "எனர்ஜி எப்படி?" } },
  { id: "te", name: "తెలుగు", code: "te-IN", example: "నొప్పి ఏడు, బ్లీడింగ్ ఎక్కువ, అలసట, తలనొప్పి",
    ask: { pain: "నొప్పి ఎంత ఉంది?", flow: "బ్లీడింగ్ ఎంత ఉంది?", mood: "మూడ్ ఎలా ఉంది?", energy: "ఎనర్జీ ఎలా ఉంది?" } },
  { id: "bn", name: "বাংলা", code: "bn-IN", example: "ব্যথা সাত, ব্লিডিং বেশি, ক্লান্ত, মাথাব্যথা",
    ask: { pain: "ব্যথা কতটা?", flow: "ব্লিডিং কতটা?", mood: "মুড কেমন?", energy: "এনার্জি কেমন?" } },
  { id: "ml", name: "മലയാളം", code: "ml-IN", example: "വേദന ഏഴ്, ബ്ലീഡിംഗ് കൂടുതൽ, ക്ഷീണം, തലവേദന",
    ask: { pain: "വേദന എത്രയുണ്ട്?", flow: "ബ്ലീഡിംഗ് എത്രയുണ്ട്?", mood: "മൂഡ് എങ്ങനെ?", energy: "എനർജി എങ്ങനെ?" } },
];
export const isLang = (v: unknown): v is Lang => LANGS.some((l) => l.id === v);

type Lex = { words: Record<string, string>; stems?: Record<string, string> };

const hi: Lex = {
  words: {
    "दर्द": "pain", "दरद": "pain", "पेन": "pain", "ऐंठन": "cramps", "मरोड़": "cramps", "क्रैम्प": "cramps", "क्रैंप": "cramps",
    "ब्लीडिंग": "bleeding", "खून": "bleeding", "रक्तस्राव": "bleeding", "पीरियड": "period", "पीरियड्स": "period", "माहवारी": "period", "मासिक": "period",
    "स्पॉटिंग": "spotting", "भारी": "heavy", "ज़्यादा": "much", "ज्यादा": "much", "अधिक": "much", "बहुत": "very", "थोड़ा": "little", "थोड़ी": "little", "हल्का": "light", "हल्की": "light", "कम": "light",
    "मूड": "mood", "मन": "mood", "उदास": "sad", "दुखी": "sad", "चिड़चिड़ा": "irritable", "चिड़चिड़ी": "irritable", "चिड़चिड़ापन": "irritable", "गुस्सा": "angry",
    "घबराहट": "anxious", "बेचैनी": "anxious", "चिंता": "anxious", "तनाव": "stressed", "टेंशन": "stressed", "खुश": "happy", "अच्छा": "good", "अच्छी": "good", "ठीक": "okay",
    "बुरा": "bad", "बुरी": "bad", "खराब": "bad", "ख़राब": "bad",
    "थकान": "tired", "थकावट": "tired", "थका": "tired", "थकी": "tired", "थके": "tired", "कमजोरी": "weak", "कमज़ोरी": "weak", "कमजोर": "weak", "कमज़ोर": "weak",
    "एनर्जी": "energy", "ऊर्जा": "energy", "ताकत": "energy", "ताक़त": "energy",
    "थक्के": "clots", "थक्का": "clots", "थक्कों": "clots", "क्लॉट": "clots", "क्लॉट्स": "clots", "पैड": "pads", "पैड्स": "pads", "बदले": "changed", "बदला": "changed", "बदली": "changed", "बार": "times",
    "दवा": "medicine", "दवाई": "medicine", "गोली": "medicine", "गोलियां": "medicine", "टैबलेट": "medicine", "पेनकिलर": "painkiller",
    "आराम नहीं": "no relief", "फायदा नहीं": "no relief", "फ़ायदा नहीं": "no relief", "आराम मिला": "helped", "फायदा हुआ": "helped", "फ़ायदा हुआ": "helped", "थोड़ा आराम": "helped a bit", "थोड़ा आराम मिला": "helped a bit", "आराम": "relief",
    "पेट फूला": "bloated", "पेट फूल": "bloated", "पेट फूलना": "bloated", "गैस": "bloated", "सिर दर्द": "headache", "सिरदर्द": "headache",
    "मुंहासे": "acne", "मुँहासे": "acne", "मुहांसे": "acne", "पिंपल": "acne", "पिंपल्स": "acne", "दाने": "acne",
    "बाल झड़": "hair fall", "बाल झड़ रहे": "hair fall", "बाल गिर": "hair fall", "बाल गिर रहे": "hair fall", "चेहरे पर बाल": "facial hair",
    "नींद नहीं": "no sleep", "नींद नहीं आई": "no sleep", "अनिद्रा": "insomnia", "नींद": "sleep",
    "चक्कर": "dizzy", "बेहोश": "fainted", "कमर": "back", "पीठ": "back", "पेट": "stomach", "पैर": "legs", "टांग": "legs", "टाँग": "legs",
    "नहीं": "no", "नही": "no", "ना": "no", "कोई": "", "और": "and", "लेकिन": "but", "मगर": "but", "भी": "also",
    "शून्य": "zero", "एक": "one", "दो": "two", "तीन": "three", "चार": "four", "पांच": "five", "पाँच": "five", "छह": "six", "छः": "six", "छे": "six",
    "सात": "seven", "आठ": "eight", "नौ": "nine", "दस": "ten",
    ...fill("है हैं था थी थे हो रहा रही रहे हुआ हुई हुए आज मुझे मेरा मेरी मेरे मैं में से का की के को ने पर तो ही लग लगा लगी लगता लगती कल अभी सुबह शाम रात वाला वाली गया गई कर किया ली लिया ले आई आया दिन स्तर लेवल सा सी मिला मिली खाई खाया"),
  },
};

/** Typed Hinglish, used only when Hindi is chosen ("do" is two in Hindi, a verb in English). */
export const HINGLISH: Record<string, string> = {
  dard: "pain", dardh: "pain", marod: "cramps", khoon: "bleeding", mahwari: "period", zyada: "much", jyada: "much", bahut: "very", thoda: "little", thodi: "little", halka: "light",
  udaas: "sad", udas: "sad", dukhi: "sad", chidchida: "irritable", chidchidi: "irritable", ghabrahat: "anxious", tension: "stressed", khush: "happy", accha: "good", acha: "good", theek: "okay", thik: "okay", bura: "bad", kharab: "bad",
  thakan: "tired", thakaan: "tired", thaki: "tired", thaka: "tired", kamzori: "weak", kamjori: "weak", kamzor: "weak", taakat: "energy", takat: "energy",
  thakke: "clots", badle: "changed", baar: "times", dawai: "medicine", dawa: "medicine", goli: "medicine", "aaram nahi": "no relief", "aaram mila": "helped", aaram: "relief",
  "pet phula": "bloated", "pet fula": "bloated", sirdard: "headache", "sir dard": "headache", "sar dard": "headache", "baal jhad": "hair fall", "baal gir": "hair fall",
  "neend nahi": "no sleep", "neend nahin": "no sleep", neend: "sleep", chakkar: "dizzy", behosh: "fainted", kamar: "back", pet: "stomach",
  nahi: "no", nahin: "no", nhi: "no", aur: "and", lekin: "but", magar: "but", bhi: "also",
  ek: "one", do: "two", teen: "three", char: "four", paanch: "five", panch: "five", chhe: "six", che: "six", saat: "seven", aath: "eight", nau: "nine", das: "ten",
  ...fill("hai hain tha thi the ho raha rahi rahe hua hui aaj mujhe mera meri mere main mein se ka ki ke ko ne par toh lag laga lagi kal abhi subah shaam raat aayi aaya aai mila mili li liya khayi khaya"),
};

const ta: Lex = {
  words: {
    "பிளீடிங்": "bleeding", "ப்ளீடிங்": "bleeding", "பீரியட்ஸ்": "period", "பீரியட்": "period", "மாதவிடாய்": "period", "அதிகம்": "much", "அதிகமா": "much", "அதிகமாக": "much", "ஜாஸ்தி": "much",
    "ரொம்ப": "very", "கொஞ்சம்": "little", "குறைவு": "light", "குறைவா": "light",
    "மூட்": "mood", "மனநிலை": "mood", "பரவாயில்லை": "okay", "நல்லா": "good", "நல்ல": "good", "நன்றாக": "good",
    "எனர்ஜி": "energy", "ஆற்றல்": "energy", "சக்தி": "energy", "டயர்ட்": "tired",
    "கட்டிகள்": "clots", "கட்டி": "clots", "பேட்": "pads", "பேடு": "pads", "பேட்ஸ்": "pads", "மாற்றினேன்": "changed", "மாத்தினேன்": "changed", "தடவை": "times", "முறை": "times",
    "கொஞ்சம் குறைஞ்சது": "helped a bit", "கொஞ்சம் குறைந்தது": "helped a bit",
    "முடி உதிர்வு": "hair fall", "முடி கொட்டுது": "hair fall", "முடி கொட்டுகிறது": "hair fall", "முடி உதிர்கிறது": "hair fall",
    "தூக்கம் இல்லை": "no sleep", "தூங்கல": "no sleep", "தூக்கம்": "sleep", "தலை சுற்றுது": "dizzy", "தலை சுற்றுகிறது": "dizzy",
    "முதுகு": "back", "இடுப்பு": "back", "கால்": "legs",
    "இல்லை": "no", "இல்ல": "no", "மற்றும்": "and", "ஆனா": "but", "ஆனால்": "but", "கூட": "also",
    "பூஜ்ஜியம்": "zero", "பூஜ்யம்": "zero", "ஒன்று": "one", "ஒண்ணு": "one", "இரண்டு": "two", "ரெண்டு": "two", "மூன்று": "three", "மூணு": "three", "நான்கு": "four", "நாலு": "four",
    "ஐந்து": "five", "அஞ்சு": "five", "ஆறு": "six", "ஏழு": "seven", "எட்டு": "eight", "ஒன்பது": "nine", "பத்து": "ten",
    ...fill("இன்று இன்னைக்கு எனக்கு என் என்னுடைய இருக்கு இருக்கிறது இருந்தது ஆச்சு ஆகுது நான் காலையில காலை ராத்திரி இருக்குது ரொம்பவே போட்டேன் சாப்பிட்டேன் எடுத்தேன்"),
  },
  stems: {
    "வலி": "pain", "வலிமை": "energy", "பிடிப்பு": "cramps", "ரத்தப்போக்கு": "bleeding", "இரத்தப்போக்கு": "bleeding", "உதிரப்போக்கு": "bleeding",
    "சோகம்": "sad", "சோகமா": "sad", "வருத்தம்": "sad", "கவலை": "anxious", "பதட்டம்": "anxious", "பதற்றம்": "anxious", "எரிச்சல்": "irritable", "கோபம்": "angry",
    "சந்தோஷ": "happy", "மகிழ்ச்சி": "happy", "மோசம்": "bad", "மோசமா": "bad",
    "சோர்வ": "tired", "களைப்ப": "tired", "அசதி": "tired", "பலவீன": "weak",
    "மாத்திரை": "medicine", "மருந்து": "medicine", "குறையவில்லை": "didn't help", "குறையல": "didn't help", "குறைந்தது": "helped", "குறைஞ்சது": "helped",
    "உப்புசம்": "bloated", "வாயு": "bloated", "தலைவலி": "headache", "பருக்கள்": "acne", "முகப்பரு": "acne", "தூக்கமில்லை": "no sleep",
    "தலைசுற்றல்": "dizzy", "மயக்கம்": "dizzy", "வயிற": "stomach", "வயிறு": "stomach",
  },
};

const te: Lex = {
  words: {
    "బ్లీడింగ్": "bleeding", "రక్తస్రావం": "bleeding", "పీరియడ్స్": "period", "పీరియడ్": "period", "నెలసరి": "period", "రుతుస్రావం": "period",
    "ఎక్కువ": "much", "ఎక్కువగా": "much", "చాలా": "very", "కొంచెం": "little", "కాస్త": "little", "తక్కువ": "light",
    "మూడ్": "mood", "మనసు": "mood", "బాగుంది": "good", "బాగా": "good", "బాగానే": "good", "పర్వాలేదు": "okay",
    "ఎనర్జీ": "energy", "శక్తి": "energy", "గడ్డలు": "clots", "గడ్డ": "clots", "ప్యాడ్": "pads", "ప్యాడ్స్": "pads", "ప్యాడ్లు": "pads", "మార్చాను": "changed", "సార్లు": "times",
    "కొంచెం తగ్గింది": "helped a bit", "తగ్గింది": "helped", "తగ్గలేదు": "didn't help",
    "జుట్టు రాలడం": "hair fall", "జుట్టు రాలుతోంది": "hair fall", "జుట్టు ఊడుతోంది": "hair fall",
    "నిద్ర లేదు": "no sleep", "నిద్ర పట్టలేదు": "no sleep", "నిద్ర": "sleep", "తల తిరుగుతోంది": "dizzy", "కళ్ళు తిరుగుతున్నాయి": "dizzy", "స్పృహ తప్పాను": "fainted",
    "నడుము": "back", "వీపు": "back", "కాళ్ళు": "legs",
    "లేదు": "no", "లేవు": "no", "మరియు": "and", "కానీ": "but", "కూడా": "also",
    "సున్నా": "zero", "ఒకటి": "one", "రెండు": "two", "మూడు": "three", "నాలుగు": "four", "ఐదు": "five", "ఆరు": "six", "ఏడు": "seven", "ఎనిమిది": "eight", "తొమ్మిది": "nine", "పది": "ten",
    ...fill("ఈరోజు ఇవాళ నాకు నా నేను ఉంది ఉన్నాయి ఉంటుంది అనిపిస్తోంది ఉదయం రాత్రి గా వేసుకున్నాను తీసుకున్నాను"),
  },
  stems: {
    "నొప్పి": "pain", "నొప్పులు": "pain", "తలనొప్పి": "headache", "బాధ": "sad", "విచారం": "sad", "ఆందోళన": "anxious", "టెన్షన్": "stressed", "భయం": "anxious",
    "చిరాకు": "irritable", "కోపం": "angry", "సంతోష": "happy", "అలస": "tired", "నీరస": "tired", "బలహీన": "weak",
    "మాత్ర": "medicine", "మందు": "medicine", "టాబ్లెట్": "medicine", "ఉబ్బరం": "bloated", "గ్యాస్": "bloated", "మొటిమ": "acne", "తలతిరుగుడు": "dizzy", "కడుపు": "stomach",
  },
};

const bn: Lex = {
  words: {
    "যন্ত্রণা": "pain", "খিঁচুনি": "cramps", "ব্লিডিং": "bleeding", "রক্তপাত": "bleeding", "রক্তক্ষরণ": "bleeding", "রক্ত": "bleeding",
    "পিরিয়ড": "period", "পিরিয়ডস": "period", "মাসিক": "period", "ঋতুস্রাব": "period", "বেশি": "much", "অনেক": "much", "খুব": "very", "একটু": "little", "অল্প": "little", "কম": "light",
    "মুড": "mood", "মেজাজ": "mood", "মন খারাপ": "sad", "মন": "mood", "দুঃখ": "sad", "দুঃখী": "sad", "বিরক্ত": "irritable", "খিটখিটে": "irritable", "রাগ": "angry",
    "চিন্তা": "anxious", "উদ্বেগ": "anxious", "অস্থির": "anxious", "টেনশন": "stressed", "খুশি": "happy", "আনন্দ": "happy", "ভালো": "good", "ভাল": "good", "ঠিক": "okay", "খারাপ": "bad",
    "ক্লান্ত": "tired", "ক্লান্তি": "tired", "দুর্বল": "weak", "দুর্বলতা": "weak", "এনার্জি": "energy", "শক্তি": "energy",
    "চাকা": "clots", "ক্লট": "clots", "জমাট": "clots", "প্যাড": "pads", "প্যাডস": "pads", "বদলেছি": "changed", "বার": "times",
    "ওষুধ": "medicine", "ট্যাবলেট": "medicine", "পেইনকিলার": "painkiller", "বড়ি": "medicine",
    "একটু কমেছে": "helped a bit", "কমেছে": "helped", "আরাম পেয়েছি": "helped", "কমেনি": "didn't help", "আরাম পাইনি": "no relief",
    "পেট ফাঁপা": "bloated", "পেট ফুলে": "bloated", "গ্যাস": "bloated", "মাথা ব্যথা": "headache", "মাথাব্যথা": "headache", "ব্রণ": "acne",
    "চুল পড়া": "hair fall", "চুল পড়ছে": "hair fall", "চুল ঝরছে": "hair fall", "ঘুম হয়নি": "no sleep", "ঘুম আসেনি": "no sleep", "ঘুম হচ্ছে না": "no sleep", "ঘুম": "sleep",
    "মাথা ঘোরা": "dizzy", "মাথা ঘুরছে": "dizzy", "অজ্ঞান": "fainted", "কোমর": "back", "পিঠ": "back", "পেট": "stomach", "পেটে": "stomach", "কোমরে": "back", "পা": "legs",
    "না": "no", "নেই": "no", "নি": "no", "আর": "and", "এবং": "and", "ও": "and", "কিন্তু": "but",
    "শূন্য": "zero", "এক": "one", "দুই": "two", "দু": "two", "তিন": "three", "চার": "four", "পাঁচ": "five", "ছয়": "six", "সাত": "seven", "আট": "eight", "নয়": "nine", "দশ": "ten",
    ...fill("আজ আমার আমি আছে ছিল হচ্ছে হয়েছে হয়েছে লাগছে করছে সকাল রাত থেকে সকালে খুবই খেয়েছি খেলাম নিয়েছি"),
  },
  stems: { "ব্যথা": "pain", "ব্যাথা": "pain" },
};

const ml: Lex = {
  words: {
    "ബ്ലീഡിംഗ്": "bleeding", "ബ്ലീഡിങ്": "bleeding", "രക്തസ്രാവം": "bleeding", "ആർത്തവം": "period", "പീരിയഡ്സ്": "period", "പീരിയഡ്": "period", "മാസമുറ": "period",
    "കൂടുതൽ": "much", "കൂടുതലാണ്": "much", "ഒരുപാട്": "very", "വളരെ": "very", "നല്ലോണം": "very", "കുറച്ച്": "little", "കുറച്ചു": "little", "കുറവ്": "light",
    "മൂഡ്": "mood", "മനസ്സ്": "mood", "സന്തോഷം": "happy", "നല്ല": "good", "നല്ലത്": "good", "കുഴപ്പമില്ല": "okay", "മോശം": "bad",
    "എനർജി": "energy", "ഊർജ്ജം": "energy", "ഊർജം": "energy", "കട്ട": "clots", "കട്ടകൾ": "clots", "പാഡ്": "pads", "പാഡുകൾ": "pads", "മാറ്റി": "changed", "തവണ": "times",
    "കുറച്ച് കുറഞ്ഞു": "helped a bit", "കുറഞ്ഞു": "helped", "കുറഞ്ഞില്ല": "didn't help",
    "മുടി കൊഴിച്ചിൽ": "hair fall", "മുടി കൊഴിയുന്നു": "hair fall", "ഉറക്കം ഇല്ല": "no sleep", "ഉറക്കം കുറവ്": "no sleep", "ഉറക്കം": "sleep",
    "ബോധം പോയി": "fainted", "ബോധം കെട്ടു": "fainted", "നടുവ്": "back", "നടു": "back", "വയർ": "stomach", "വയറ്": "stomach", "കാല്": "legs",
    "ഇല്ല": "no", "പിന്നെ": "and", "പക്ഷേ": "but", "എന്നാൽ": "but",
    "പൂജ്യം": "zero", "ഒന്ന്": "one", "രണ്ട്": "two", "മൂന്ന്": "three", "നാല്": "four", "അഞ്ച്": "five", "ആറ്": "six", "ഏഴ്": "seven", "എട്ട്": "eight", "ഒമ്പത്": "nine", "ഒൻപത്": "nine", "പത്ത്": "ten",
    ...fill("ഇന്ന് എനിക്ക് എന്റെ ഞാൻ ഉണ്ട് ആണ് ആയിരുന്നു തോന്നുന്നു രാവിലെ രാത്രി കഴിച്ചു"),
  },
  stems: {
    "വേദന": "pain", "തലവേദന": "headache", "നടുവേദന": "back pain", "വയറുവേദന": "stomach pain", "യില്ല": "no",
    "സങ്കടം": "sad", "വിഷമം": "sad", "ദേഷ്യം": "angry", "അസ്വസ്ഥ": "anxious", "ഉത്കണ്ഠ": "anxious", "ടെൻഷൻ": "stressed", "പേടി": "anxious",
    "ക്ഷീണ": "tired", "തളർച്ച": "tired", "ബലക്ഷയം": "weak", "ബലക്കുറവ്": "weak", "ഗുളിക": "medicine", "മരുന്ന": "medicine",
    "വീർ": "bloated", "ഗ്യാസ്": "bloated", "മുഖക്കുരു": "acne", "മുടികൊഴിച്ചിൽ": "hair fall", "ഉറങ്ങിയില്ല": "no sleep", "ഉറക്കമില്ല": "no sleep",
    "തലകറക്ക": "dizzy", "തലചുറ്റ": "dizzy",
  },
};

function fill(list: string) {
  return Object.fromEntries(list.split(/\s+/).filter(Boolean).map((w) => [w, ""]));
}

const nfc = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.normalize("NFC"), v]));

/** All Indian-script words (the scripts never overlap, so one table serves every language). */
export const NATIVE_WORDS: Record<string, string> = nfc(Object.assign({}, hi.words, ta.words, te.words, bn.words, ml.words));
export const NATIVE_STEMS: [string, string][] = Object.entries(nfc(Object.assign({}, ta.stems, te.stems, bn.stems, ml.stems)))
  .sort((a, b) => b[0].length - a[0].length);

/** Devanagari, Bengali, Tamil, Telugu and Malayalam digits → 0-9. */
export function asciiDigits(s: string) {
  return s.replace(/[०-९০-৯௦-௯౦-౯൦-൯]/g, (d) => String((d.charCodeAt(0) - 6) & 0xf));
}
