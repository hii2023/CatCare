/* CatCare guide - content in 4 languages */

const GUIDE = {

  hinglish: {
    htmlLang: "hi",
    hero: {
      h1: "Agar aapke paas cat hai, to yeh zaroor padho",
      lead: "Kaise ensure karein ki aapki cat healthy rahe aur virus ki wajah se vomiting karte-karte na mar jaye.",
      p: "Har saal hazaaron kittens India mein sirf isliye mar jaate hain kyunki unhe time par vaccine ya deworming nahi milti. Sabse dukhad baat yeh hai ki inmein se bahut si deaths prevent ki ja sakti hain. Agar aapne ek kitten adopt ki hai ya rescue ki hai, to yeh guide aapke liye hai.",
    },
    understand: {
      h2: "Sabse pehle samjho",
      p1: "<strong>Vaccine bimari ka ilaaj nahi hai.</strong> Vaccine bimari hone se <strong>pehle</strong> protection deta hai.",
      p2: "Jab cat ko Parvo (Panleukopenia) ya doosre dangerous virus ho jaate hain, tab treatment sirf supportive hota hai. Kai cases mein jaan bachana mushkil ho jaata hai.",
      callout: "Prevention is always easier, cheaper, and safer than treatment.",
    },
    diseases: {
      h2: "Sabse dangerous diseases",
      parvoH3: "Feline Panleukopenia (Cat Parvo)",
      parvoIntro: "Yeh disease bahut contagious hai aur chhote kittens ke liye jaanleva ho sakti hai. Symptoms:",
      parvoList: ["Bahut zyada vomiting", "Loose motions", "Khana band", "Paani ki kami (dehydration)", "Extreme weakness"],
      fluH3: "Cat Flu (Herpesvirus aur Calicivirus)",
      fluList: ["Chheenk", "Naak aur aankhon se paani", "Mouth ulcers", "Fever", "Khana kam khana"],
      rabiesH3: "Rabies",
      rabiesP: "Ek baar symptoms shuru ho jaayein to lagbhag hamesha fatal hota hai. Isliye rabies vaccine bahut zaroori hai.",
    },
    vax: {
      h2: "Kab se vaccine lagwana chahiye?",
      headers: ["Kitten ki age", "Kya karna hai"],
      rows: [
        ["6-8 weeks", "Tricat, first dose"],
        ["9-12 weeks", "Tricat, second dose"],
        ["12-16 weeks", "Rabies + Tricat third dose (agar vet advise kare)"],
        ["1 year", "Booster"],
        ["Uske baad", "Har saal yearly booster"],
      ],
    },
    tricat: {
      h2: "Tricat kya hai?",
      intro: "Ek hi injection mein 3 dangerous viruses se protection:",
      list: ["Cat Parvo (Panleukopenia)", "Herpesvirus", "Calicivirus"],
      outro: "Yeh har pet cat ke liye recommended vaccine hai.",
    },
    deworm: {
      h2: "Deworming kab start karein?",
      headers: ["Age", "Deworming"],
      rows: [
        ["2 weeks", "First"], ["4 weeks", "Second"], ["6 weeks", "Third"], ["8 weeks", "Fourth"],
        ["3-6 months", "Har mahine"], ["6 months ke baad", "Har 3 mahine"],
      ],
    },
    cost: {
      h2: "Kitna kharcha aata hai?",
      intro: "India mein approximate rates (city aur clinic ke hisaab se badalte hain):",
      headers: ["Kya", "Common names", "Approx cost"],
      rows: [
        ["Tricat / FVRCP", "Nobivac Feline 1-HCP, Megavac Feli, Felocell CVR, Purevax RCP", "₹800 se ₹1,500 per dose"],
        ["Anti-rabies", "Nobivac Rabies, Rabisin, Defensor, Raksharab", "₹400 se ₹800 per dose"],
        ["Deworming tablet", "Drontal Cat, Kiwof Cat, Milbemax", "₹80 se ₹250 per tablet"],
        ["Vet consultation", "-", "₹300 se ₹800 per visit"],
      ],
      outro: "Pehle saal ka total kharcha aam taur par ₹3,000 se ₹6,000 ke beech aata hai. Yeh treatment ke kharche se bahut kam hai.",
    },
    dewormQ: {
      h2: "Kya har vaccine se pehle deworm karna zaroori hai?",
      no: "Nahi.",
      p: "Sirf pehle vaccine se 3-7 din pehle deworming karna achha mana jaata hai (agar kitten healthy ho). Uske baad vaccination aur deworming apne-apne schedule par chalte hain.",
    },
    rescue: {
      h2: "Agar aapne road se kitten rescue ki hai",
      intro: "Sabse pehle:",
      list: ["Vet ke paas le jao", "Weight check karao", "Deworming karao", "Kitten healthy ho to vaccine schedule start karao"],
      outro: "Age exact pata na ho to bhi vet estimate kar sakta hai.",
    },
    daily: {
      h2: "Cat ko healthy kaise rakhein?",
      intro: "Har din check karein:",
      list: ["Khana kha rahi hai?", "Paani pee rahi hai?", "Active hai?", "Normal potty kar rahi hai?", "Vomiting to nahi?", "Eyes aur nose clean hain?"],
      outro: "Agar inmein se kuch bhi unusual lage, ignore mat karo.",
    },
    danger: {
      h2: "In symptoms ko kabhi ignore mat karna",
      list: ["Baar-baar vomiting", "Bloody diarrhea", "Khana band", "Paani na peena", "Bahut weak hona", "Saans lene mein dikkat", "Lagataar sote rehna aur response kam hona"],
      p: "<strong>24 ghante se zyada wait mat karo.</strong> Jaldi vet dikhana bahut zaroori hai.",
    },
    foods: {
      h2: "Cat ko yeh cheezein kabhi mat khilana",
      list: ["Chocolate", "Onion", "Garlic", "Grapes", "Raisins", "Alcohol", "Coffee", "Human medicines"],
    },
    indoor: {
      h2: "Indoor cat ko bhi vaccine chahiye?",
      p: "<strong>Haan.</strong> Virus sirf bahar ghoomne se nahi aata. Woh aapke shoes, kapdon, ya kisi infected surface ke through bhi ghar tak aa sakta hai. Isliye indoor cats ko bhi core vaccines lagwane chahiye.",
    },
    formula: {
      h2: "Ek simple health formula",
      list: ["Deworming on time", "Vaccination on time", "Achha nutrition", "Fresh water", "Clean litter box", "Regular vet check-up"],
      outro: "Bas itna follow karne se aap apni cat ko bahut si serious aur jaanleva diseases se bacha sakte hain.",
    },
    final: {
      h2: "Final message",
      p1: "Cat sirf ek pet nahi hoti, woh family ka hissa hoti hai. Sirf kuch vaccines aur regular deworming se aap uski zindagi ko saalon tak healthy bana sakte hain.",
      p2: "Agar aapke aas-paas kisi ne nayi kitten adopt ki hai, to yeh guide unke saath bhi share karein. Ho sakta hai isse kisi chhoti si jaan ki zindagi bach jaaye.",
      cta: "Apni cat ka profile banao, CatCare app free hai",
      disclaimer: "Yeh general guidance hai. Aapke vet ki advice hamesha pehle aati hai.",
    },
  },

  hindi: {
    htmlLang: "hi",
    hero: {
      h1: "अगर आपके पास बिल्ली है, तो यह ज़रूर पढ़ें",
      lead: "कैसे पक्का करें कि आपकी बिल्ली स्वस्थ रहे और किसी वायरस की वजह से उसकी जान न चली जाए।",
      p: "हर साल भारत में हज़ारों बिल्ली के बच्चे सिर्फ़ इसलिए मर जाते हैं क्योंकि उन्हें समय पर वैक्सीन या डीवॉर्मिंग नहीं मिलती। सबसे दुखद बात यह है कि इनमें से बहुत सी मौतें रोकी जा सकती हैं। अगर आपने बिल्ली का बच्चा गोद लिया है या रेस्क्यू किया है, तो यह गाइड आपके लिए है।",
    },
    understand: {
      h2: "सबसे पहले यह समझें",
      p1: "<strong>वैक्सीन बीमारी का इलाज नहीं है।</strong> वैक्सीन बीमारी होने से <strong>पहले</strong> सुरक्षा देती है।",
      p2: "जब बिल्ली को पार्वो (पैनल्यूकोपेनिया) या कोई और खतरनाक वायरस हो जाता है, तब इलाज सिर्फ़ सहायक होता है। कई मामलों में जान बचाना मुश्किल हो जाता है।",
      callout: "इलाज से बचाव हमेशा आसान, सस्ता और सुरक्षित होता है।",
    },
    diseases: {
      h2: "सबसे खतरनाक बीमारियाँ",
      parvoH3: "फ़ीलाइन पैनल्यूकोपेनिया (कैट पार्वो)",
      parvoIntro: "यह बीमारी बहुत संक्रामक है और छोटे बच्चों के लिए जानलेवा हो सकती है। लक्षण:",
      parvoList: ["बहुत ज़्यादा उल्टी", "दस्त", "खाना बंद", "पानी की कमी (डिहाइड्रेशन)", "बेहद कमज़ोरी"],
      fluH3: "कैट फ़्लू (हर्पीसवायरस और कैलिसीवायरस)",
      fluList: ["छींक", "नाक और आँखों से पानी", "मुँह में छाले", "बुखार", "खाना कम खाना"],
      rabiesH3: "रेबीज़",
      rabiesP: "एक बार लक्षण शुरू हो जाएँ तो यह लगभग हमेशा जानलेवा होता है। इसीलिए रेबीज़ की वैक्सीन बहुत ज़रूरी है।",
    },
    vax: {
      h2: "वैक्सीन कब लगवानी चाहिए?",
      headers: ["बच्चे की उम्र", "क्या करना है"],
      rows: [
        ["6-8 हफ़्ते", "ट्राइकैट, पहली डोज़"],
        ["9-12 हफ़्ते", "ट्राइकैट, दूसरी डोज़"],
        ["12-16 हफ़्ते", "रेबीज़ + ट्राइकैट तीसरी डोज़ (अगर वेट सलाह दें)"],
        ["1 साल", "बूस्टर"],
        ["उसके बाद", "हर साल बूस्टर"],
      ],
    },
    tricat: {
      h2: "ट्राइकैट क्या है?",
      intro: "एक ही इंजेक्शन में 3 खतरनाक वायरस से सुरक्षा:",
      list: ["कैट पार्वो (पैनल्यूकोपेनिया)", "हर्पीसवायरस", "कैलिसीवायरस"],
      outro: "यह हर पालतू बिल्ली के लिए रिकमेंडेड वैक्सीन है।",
    },
    deworm: {
      h2: "डीवॉर्मिंग कब शुरू करें?",
      headers: ["उम्र", "डीवॉर्मिंग"],
      rows: [
        ["2 हफ़्ते", "पहली"], ["4 हफ़्ते", "दूसरी"], ["6 हफ़्ते", "तीसरी"], ["8 हफ़्ते", "चौथी"],
        ["3-6 महीने", "हर महीने"], ["6 महीने के बाद", "हर 3 महीने"],
      ],
    },
    cost: {
      h2: "कितना खर्च आता है?",
      intro: "भारत में अनुमानित रेट (शहर और क्लिनिक के हिसाब से बदलते हैं):",
      headers: ["क्या", "आम नाम", "अनुमानित खर्च"],
      rows: [
        ["ट्राइकैट / FVRCP", "Nobivac Feline 1-HCP, Megavac Feli, Felocell CVR, Purevax RCP", "₹800 से ₹1,500 प्रति डोज़"],
        ["रेबीज़", "Nobivac Rabies, Rabisin, Defensor, Raksharab", "₹400 से ₹800 प्रति डोज़"],
        ["डीवॉर्मिंग टैबलेट", "Drontal Cat, Kiwof Cat, Milbemax", "₹80 से ₹250 प्रति टैबलेट"],
        ["वेट कंसल्टेशन", "-", "₹300 से ₹800 प्रति विज़िट"],
      ],
      outro: "पहले साल का कुल खर्च आमतौर पर ₹3,000 से ₹6,000 के बीच आता है। यह इलाज के खर्च से बहुत कम है।",
    },
    dewormQ: {
      h2: "क्या हर वैक्सीन से पहले डीवॉर्म करना ज़रूरी है?",
      no: "नहीं।",
      p: "सिर्फ़ पहली वैक्सीन से 3-7 दिन पहले डीवॉर्मिंग करना अच्छा माना जाता है (अगर बच्चा स्वस्थ हो)। उसके बाद वैक्सीनेशन और डीवॉर्मिंग अपने-अपने शेड्यूल पर चलते हैं।",
    },
    rescue: {
      h2: "अगर आपने सड़क से बच्चा रेस्क्यू किया है",
      intro: "सबसे पहले:",
      list: ["वेट के पास ले जाएँ", "वज़न चेक करवाएँ", "डीवॉर्मिंग करवाएँ", "बच्चा स्वस्थ हो तो वैक्सीन शेड्यूल शुरू करवाएँ"],
      outro: "सटीक उम्र पता न हो तो भी वेट अंदाज़ा लगा सकते हैं।",
    },
    daily: {
      h2: "बिल्ली को स्वस्थ कैसे रखें?",
      intro: "हर दिन देखें:",
      list: ["खाना खा रही है?", "पानी पी रही है?", "एक्टिव है?", "पॉटी नॉर्मल है?", "उल्टी तो नहीं?", "आँखें और नाक साफ़ हैं?"],
      outro: "इनमें से कुछ भी असामान्य लगे तो नज़रअंदाज़ न करें।",
    },
    danger: {
      h2: "इन लक्षणों को कभी नज़रअंदाज़ न करें",
      list: ["बार-बार उल्टी", "खून वाले दस्त", "खाना बिल्कुल बंद", "पानी न पीना", "बहुत कमज़ोरी", "साँस लेने में दिक्कत", "लगातार सोते रहना और कम रिस्पॉन्स"],
      p: "<strong>24 घंटे से ज़्यादा इंतज़ार न करें।</strong> जल्दी वेट को दिखाना बहुत ज़रूरी है।",
    },
    foods: {
      h2: "बिल्ली को ये चीज़ें कभी न खिलाएँ",
      list: ["चॉकलेट", "प्याज़", "लहसुन", "अंगूर", "किशमिश", "शराब", "कॉफ़ी", "इंसानों की दवाइयाँ"],
    },
    indoor: {
      h2: "क्या घर के अंदर रहने वाली बिल्ली को भी वैक्सीन चाहिए?",
      p: "<strong>हाँ।</strong> वायरस सिर्फ़ बाहर घूमने से नहीं आता। वह आपके जूतों, कपड़ों या किसी संक्रमित सतह के ज़रिए भी घर तक आ सकता है। इसलिए घर के अंदर रहने वाली बिल्लियों को भी कोर वैक्सीन लगवानी चाहिए।",
    },
    formula: {
      h2: "एक आसान हेल्थ फ़ॉर्मूला",
      list: ["समय पर डीवॉर्मिंग", "समय पर वैक्सीनेशन", "अच्छा पोषण", "ताज़ा पानी", "साफ़ लिटर बॉक्स", "नियमित वेट चेक-अप"],
      outro: "बस इतना करने से आप अपनी बिल्ली को कई गंभीर और जानलेवा बीमारियों से बचा सकते हैं।",
    },
    final: {
      h2: "आख़िरी बात",
      p1: "बिल्ली सिर्फ़ एक पालतू जानवर नहीं होती, वह परिवार का हिस्सा होती है। सिर्फ़ कुछ वैक्सीन और नियमित डीवॉर्मिंग से आप उसकी ज़िंदगी सालों तक स्वस्थ बना सकते हैं।",
      p2: "अगर आपके आस-पास किसी ने नया बच्चा गोद लिया है, तो यह गाइड उनके साथ भी शेयर करें। हो सकता है इससे किसी छोटी सी जान की ज़िंदगी बच जाए।",
      cta: "अपनी बिल्ली की प्रोफ़ाइल बनाएँ, CatCare ऐप फ्री है",
      disclaimer: "यह सामान्य जानकारी है। आपके वेट की सलाह हमेशा पहले आती है।",
    },
  },

  english: {
    htmlLang: "en",
    hero: {
      h1: "If you have a cat, you must read this",
      lead: "How to make sure your cat stays healthy and does not lose her life to a preventable virus.",
      p: "Every year, thousands of kittens in India die simply because they never get their vaccines or deworming on time. The saddest part is that many of these deaths are preventable. If you have adopted or rescued a kitten, this guide is for you.",
    },
    understand: {
      h2: "First, understand this",
      p1: "<strong>A vaccine is not a cure.</strong> A vaccine protects your cat <strong>before</strong> the disease strikes.",
      p2: "Once a cat catches Parvo (Panleukopenia) or another dangerous virus, treatment is only supportive. In many cases it becomes very hard to save the cat's life.",
      callout: "Prevention is always easier, cheaper, and safer than treatment.",
    },
    diseases: {
      h2: "The most dangerous diseases",
      parvoH3: "Feline Panleukopenia (Cat Parvo)",
      parvoIntro: "This disease is highly contagious and can be fatal for small kittens. Symptoms:",
      parvoList: ["Severe vomiting", "Loose motions", "Refusing food", "Dehydration", "Extreme weakness"],
      fluH3: "Cat Flu (Herpesvirus and Calicivirus)",
      fluList: ["Sneezing", "Watery nose and eyes", "Mouth ulcers", "Fever", "Eating less"],
      rabiesH3: "Rabies",
      rabiesP: "Once symptoms begin, it is almost always fatal. That is why the rabies vaccine is absolutely essential.",
    },
    vax: {
      h2: "When should vaccines be given?",
      headers: ["Kitten's age", "What to do"],
      rows: [
        ["6-8 weeks", "Tricat, first dose"],
        ["9-12 weeks", "Tricat, second dose"],
        ["12-16 weeks", "Rabies + Tricat third dose (if your vet advises)"],
        ["1 year", "Booster"],
        ["After that", "Yearly booster every year"],
      ],
    },
    tricat: {
      h2: "What is Tricat?",
      intro: "One single injection protects against 3 dangerous viruses:",
      list: ["Cat Parvo (Panleukopenia)", "Herpesvirus", "Calicivirus"],
      outro: "It is the recommended vaccine for every pet cat.",
    },
    deworm: {
      h2: "When to start deworming?",
      headers: ["Age", "Deworming"],
      rows: [
        ["2 weeks", "First"], ["4 weeks", "Second"], ["6 weeks", "Third"], ["8 weeks", "Fourth"],
        ["3-6 months", "Every month"], ["After 6 months", "Every 3 months"],
      ],
    },
    cost: {
      h2: "How much does it cost?",
      intro: "Approximate rates in India (they vary by city and clinic):",
      headers: ["What", "Common names", "Approx cost"],
      rows: [
        ["Tricat / FVRCP", "Nobivac Feline 1-HCP, Megavac Feli, Felocell CVR, Purevax RCP", "₹800 to ₹1,500 per dose"],
        ["Anti-rabies", "Nobivac Rabies, Rabisin, Defensor, Raksharab", "₹400 to ₹800 per dose"],
        ["Deworming tablet", "Drontal Cat, Kiwof Cat, Milbemax", "₹80 to ₹250 per tablet"],
        ["Vet consultation", "-", "₹300 to ₹800 per visit"],
      ],
      outro: "The first year usually totals between ₹3,000 and ₹6,000. That is far less than the cost of treating a sick cat.",
    },
    dewormQ: {
      h2: "Is deworming needed before every vaccine?",
      no: "No.",
      p: "Deworming 3-7 days before the first vaccine is considered good practice (if the kitten is healthy). After that, vaccination and deworming follow their own schedules.",
    },
    rescue: {
      h2: "If you rescued a kitten from the road",
      intro: "First things first:",
      list: ["Take it to a vet", "Get its weight checked", "Get it dewormed", "If the kitten is healthy, start the vaccine schedule"],
      outro: "Even if you do not know the exact age, a vet can estimate it.",
    },
    daily: {
      h2: "How to keep your cat healthy",
      intro: "Check every day:",
      list: ["Is she eating?", "Is she drinking water?", "Is she active?", "Is her potty normal?", "Any vomiting?", "Are the eyes and nose clean?"],
      outro: "If anything seems unusual, do not ignore it.",
    },
    danger: {
      h2: "Never ignore these symptoms",
      list: ["Repeated vomiting", "Bloody diarrhea", "Not eating at all", "Not drinking water", "Severe weakness", "Difficulty breathing", "Sleeping continuously with little response"],
      p: "<strong>Do not wait more than 24 hours.</strong> Getting to a vet quickly is critical.",
    },
    foods: {
      h2: "Never feed these to your cat",
      list: ["Chocolate", "Onion", "Garlic", "Grapes", "Raisins", "Alcohol", "Coffee", "Human medicines"],
    },
    indoor: {
      h2: "Do indoor cats need vaccines too?",
      p: "<strong>Yes.</strong> Viruses do not only come from roaming outside. They can reach your home through your shoes, clothes, or any infected surface. So indoor cats need the core vaccines too.",
    },
    formula: {
      h2: "A simple health formula",
      list: ["Deworming on time", "Vaccination on time", "Good nutrition", "Fresh water", "Clean litter box", "Regular vet check-ups"],
      outro: "Just following this much can protect your cat from many serious and fatal diseases.",
    },
    final: {
      h2: "A final message",
      p1: "A cat is not just a pet, she is family. A few vaccines and regular deworming can keep her healthy for years.",
      p2: "If someone around you has adopted a new kitten, share this guide with them. It might just save a little life.",
      cta: "Create your cat's profile, the CatCare app is free",
      disclaimer: "This is general guidance. Your vet's advice always comes first.",
    },
  },

  gujarati: {
    htmlLang: "gu",
    hero: {
      h1: "જો તમારી પાસે બિલાડી છે, તો આ જરૂર વાંચો",
      lead: "કેવી રીતે ખાતરી કરશો કે તમારી બિલાડી સ્વસ્થ રહે અને કોઈ વાયરસના કારણે તેનો જીવ ન જાય.",
      p: "દર વર્ષે ભારતમાં હજારો બિલાડીના બચ્ચાં ફક્ત એટલા માટે મરી જાય છે કારણ કે તેમને સમયસર રસી કે ડીવોર્મિંગ મળતી નથી. સૌથી દુઃખદ વાત એ છે કે આમાંથી ઘણાં મૃત્યુ અટકાવી શકાય છે. જો તમે બિલાડીનું બચ્ચું દત્તક લીધું હોય કે રેસ્ક્યુ કર્યું હોય, તો આ ગાઇડ તમારા માટે છે.",
    },
    understand: {
      h2: "સૌથી પહેલા આ સમજો",
      p1: "<strong>રસી બીમારીનો ઇલાજ નથી.</strong> રસી બીમારી થાય તે <strong>પહેલાં</strong> રક્ષણ આપે છે.",
      p2: "જ્યારે બિલાડીને પાર્વો (પેનલ્યુકોપેનિયા) કે બીજો ખતરનાક વાયરસ થઈ જાય, ત્યારે સારવાર ફક્ત સહાયક હોય છે. ઘણા કિસ્સામાં જીવ બચાવવો મુશ્કેલ થઈ જાય છે.",
      callout: "સારવાર કરતાં બચાવ હંમેશાં સહેલો, સસ્તો અને સલામત છે.",
    },
    diseases: {
      h2: "સૌથી ખતરનાક બીમારીઓ",
      parvoH3: "ફીલાઇન પેનલ્યુકોપેનિયા (કેટ પાર્વો)",
      parvoIntro: "આ બીમારી ખૂબ ચેપી છે અને નાના બચ્ચાં માટે જીવલેણ બની શકે છે. લક્ષણો:",
      parvoList: ["ખૂબ ઊલટી", "ઝાડા", "ખાવાનું બંધ", "પાણીની કમી (ડિહાઇડ્રેશન)", "અતિશય નબળાઈ"],
      fluH3: "કેટ ફ્લૂ (હર્પીસવાયરસ અને કેલિસીવાયરસ)",
      fluList: ["છીંક", "નાક અને આંખોમાંથી પાણી", "મોઢામાં ચાંદાં", "તાવ", "ઓછું ખાવું"],
      rabiesH3: "હડકવા (રેબીઝ)",
      rabiesP: "એકવાર લક્ષણો શરૂ થાય પછી તે લગભગ હંમેશાં જીવલેણ હોય છે. એટલે જ હડકવાની રસી ખૂબ જરૂરી છે.",
    },
    vax: {
      h2: "રસી ક્યારે અપાવવી જોઈએ?",
      headers: ["બચ્ચાની ઉંમર", "શું કરવું"],
      rows: [
        ["6-8 અઠવાડિયાં", "ટ્રાઇકેટ, પહેલો ડોઝ"],
        ["9-12 અઠવાડિયાં", "ટ્રાઇકેટ, બીજો ડોઝ"],
        ["12-16 અઠવાડિયાં", "હડકવા + ટ્રાઇકેટ ત્રીજો ડોઝ (જો વેટ સલાહ આપે)"],
        ["1 વર્ષ", "બૂસ્ટર"],
        ["તે પછી", "દર વર્ષે બૂસ્ટર"],
      ],
    },
    tricat: {
      h2: "ટ્રાઇકેટ શું છે?",
      intro: "એક જ ઇન્જેક્શનમાં 3 ખતરનાક વાયરસ સામે રક્ષણ:",
      list: ["કેટ પાર્વો (પેનલ્યુકોપેનિયા)", "હર્પીસવાયરસ", "કેલિસીવાયરસ"],
      outro: "આ દરેક પાળેલી બિલાડી માટે ભલામણ કરાયેલી રસી છે.",
    },
    deworm: {
      h2: "ડીવોર્મિંગ ક્યારે શરૂ કરવી?",
      headers: ["ઉંમર", "ડીવોર્મિંગ"],
      rows: [
        ["2 અઠવાડિયાં", "પહેલી"], ["4 અઠવાડિયાં", "બીજી"], ["6 અઠવાડિયાં", "ત્રીજી"], ["8 અઠવાડિયાં", "ચોથી"],
        ["3-6 મહિના", "દર મહિને"], ["6 મહિના પછી", "દર 3 મહિને"],
      ],
    },
    cost: {
      h2: "કેટલો ખર્ચ થાય છે?",
      intro: "ભારતમાં અંદાજિત ભાવ (શહેર અને ક્લિનિક પ્રમાણે બદલાય છે):",
      headers: ["શું", "સામાન્ય નામ", "અંદાજિત ખર્ચ"],
      rows: [
        ["ટ્રાઇકેટ / FVRCP", "Nobivac Feline 1-HCP, Megavac Feli, Felocell CVR, Purevax RCP", "₹800 થી ₹1,500 પ્રતિ ડોઝ"],
        ["હડકવા", "Nobivac Rabies, Rabisin, Defensor, Raksharab", "₹400 થી ₹800 પ્રતિ ડોઝ"],
        ["ડીવોર્મિંગ ટેબ્લેટ", "Drontal Cat, Kiwof Cat, Milbemax", "₹80 થી ₹250 પ્રતિ ટેબ્લેટ"],
        ["વેટ કન્સલ્ટેશન", "-", "₹300 થી ₹800 પ્રતિ વિઝિટ"],
      ],
      outro: "પહેલા વર્ષનો કુલ ખર્ચ સામાન્ય રીતે ₹3,000 થી ₹6,000 વચ્ચે આવે છે. આ સારવારના ખર્ચ કરતાં ઘણો ઓછો છે.",
    },
    dewormQ: {
      h2: "શું દરેક રસી પહેલાં ડીવોર્મ કરવું જરૂરી છે?",
      no: "ના.",
      p: "ફક્ત પહેલી રસીના 3-7 દિવસ પહેલાં ડીવોર્મિંગ કરવી સારી માનવામાં આવે છે (જો બચ્ચું સ્વસ્થ હોય). તે પછી રસીકરણ અને ડીવોર્મિંગ પોતપોતાના શેડ્યૂલ પર ચાલે છે.",
    },
    rescue: {
      h2: "જો તમે રસ્તા પરથી બચ્ચું રેસ્ક્યુ કર્યું હોય",
      intro: "સૌથી પહેલા:",
      list: ["વેટ પાસે લઈ જાઓ", "વજન ચેક કરાવો", "ડીવોર્મિંગ કરાવો", "બચ્ચું સ્વસ્થ હોય તો રસીનું શેડ્યૂલ શરૂ કરાવો"],
      outro: "ચોક્કસ ઉંમર ખબર ન હોય તો પણ વેટ અંદાજ લગાવી શકે છે.",
    },
    daily: {
      h2: "બિલાડીને સ્વસ્થ કેવી રીતે રાખશો?",
      intro: "દરરોજ જુઓ:",
      list: ["ખાવાનું ખાય છે?", "પાણી પીવે છે?", "એક્ટિવ છે?", "પોટી નોર્મલ છે?", "ઊલટી તો નથી?", "આંખો અને નાક સાફ છે?"],
      outro: "આમાંથી કંઈ પણ અસામાન્ય લાગે તો અવગણશો નહીં.",
    },
    danger: {
      h2: "આ લક્ષણોને ક્યારેય અવગણશો નહીં",
      list: ["વારંવાર ઊલટી", "લોહીવાળા ઝાડા", "ખાવાનું સાવ બંધ", "પાણી ન પીવું", "ખૂબ નબળાઈ", "શ્વાસ લેવામાં તકલીફ", "સતત સૂતા રહેવું અને ઓછો રિસ્પોન્સ"],
      p: "<strong>24 કલાકથી વધુ રાહ ન જુઓ.</strong> ઝડપથી વેટને બતાવવું ખૂબ જરૂરી છે.",
    },
    foods: {
      h2: "બિલાડીને આ વસ્તુઓ ક્યારેય ન ખવડાવો",
      list: ["ચોકલેટ", "ડુંગળી", "લસણ", "દ્રાક્ષ", "કિસમિસ", "દારૂ", "કૉફી", "માણસોની દવાઓ"],
    },
    indoor: {
      h2: "શું ઘરની અંદર રહેતી બિલાડીને પણ રસી જોઈએ?",
      p: "<strong>હા.</strong> વાયરસ ફક્ત બહાર ફરવાથી નથી આવતો. તે તમારા જૂતાં, કપડાં કે કોઈ ચેપગ્રસ્ત સપાટી દ્વારા પણ ઘર સુધી આવી શકે છે. એટલે ઘરની અંદર રહેતી બિલાડીઓને પણ કોર રસી અપાવવી જોઈએ.",
    },
    formula: {
      h2: "એક સરળ હેલ્થ ફોર્મ્યુલા",
      list: ["સમયસર ડીવોર્મિંગ", "સમયસર રસીકરણ", "સારું પોષણ", "તાજું પાણી", "સાફ લિટર બોક્સ", "નિયમિત વેટ ચેક-અપ"],
      outro: "બસ આટલું કરવાથી તમે તમારી બિલાડીને ઘણી ગંભીર અને જીવલેણ બીમારીઓથી બચાવી શકો છો.",
    },
    final: {
      h2: "છેલ્લી વાત",
      p1: "બિલાડી ફક્ત એક પાળતુ પ્રાણી નથી, તે પરિવારનો હિસ્સો છે. ફક્ત થોડી રસીઓ અને નિયમિત ડીવોર્મિંગથી તમે તેની જિંદગી વર્ષો સુધી સ્વસ્થ બનાવી શકો છો.",
      p2: "જો તમારી આસપાસ કોઈએ નવું બચ્ચું દત્તક લીધું હોય, તો આ ગાઇડ તેમની સાથે પણ શેર કરો. કદાચ આનાથી કોઈ નાનકડા જીવની જિંદગી બચી જાય.",
      cta: "તમારી બિલાડીની પ્રોફાઇલ બનાવો, CatCare એપ ફ્રી છે",
      disclaimer: "આ સામાન્ય માર્ગદર્શન છે. તમારા વેટની સલાહ હંમેશાં પહેલા આવે છે.",
    },
  },
};

/* ---------- rendering ---------- */

function listHtml(items, cls) {
  return `<ul class="glist ${cls}">${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
}

function tableHtml(headers, rows) {
  return `<div class="table-wrap"><table class="gtable">
    <thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
    <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>
  </table></div>`;
}

function renderGuide(lang) {
  const t = GUIDE[lang] || GUIDE.hinglish;
  document.documentElement.lang = t.htmlLang;

  document.getElementById("guide-root").innerHTML = `
    <section class="ghero">
      <h1>${t.hero.h1}</h1>
      <p class="glead">${t.hero.lead}</p>
      <p>${t.hero.p}</p>
    </section>

    <section class="gcard">
      <h2>${t.understand.h2}</h2>
      <p>${t.understand.p1}</p>
      <p>${t.understand.p2}</p>
      <p class="gcallout">${t.understand.callout}</p>
    </section>

    <section class="gcard">
      <h2>${t.diseases.h2}</h2>
      <h3>${t.diseases.parvoH3}</h3>
      <p>${t.diseases.parvoIntro}</p>
      ${listHtml(t.diseases.parvoList, "danger")}
      <h3>${t.diseases.fluH3}</h3>
      ${listHtml(t.diseases.fluList, "danger")}
      <h3>${t.diseases.rabiesH3}</h3>
      <p>${t.diseases.rabiesP}</p>
    </section>

    <section class="gcard">
      <h2>${t.vax.h2}</h2>
      ${tableHtml(t.vax.headers, t.vax.rows)}
    </section>

    <section class="gcard">
      <h2>${t.tricat.h2}</h2>
      <p>${t.tricat.intro}</p>
      ${listHtml(t.tricat.list, "check")}
      <p>${t.tricat.outro}</p>
    </section>

    <section class="gcard">
      <h2>${t.deworm.h2}</h2>
      ${tableHtml(t.deworm.headers, t.deworm.rows)}
    </section>

    <section class="gcard">
      <h2>${t.cost.h2}</h2>
      <p>${t.cost.intro}</p>
      ${tableHtml(t.cost.headers, t.cost.rows)}
      <p>${t.cost.outro}</p>
    </section>

    <section class="gcard">
      <h2>${t.dewormQ.h2}</h2>
      <p><strong>${t.dewormQ.no}</strong></p>
      <p>${t.dewormQ.p}</p>
    </section>

    <section class="gcard">
      <h2>${t.rescue.h2}</h2>
      <p>${t.rescue.intro}</p>
      ${listHtml(t.rescue.list, "check")}
      <p>${t.rescue.outro}</p>
    </section>

    <section class="gcard">
      <h2>${t.daily.h2}</h2>
      <p>${t.daily.intro}</p>
      ${listHtml(t.daily.list, "check")}
      <p>${t.daily.outro}</p>
    </section>

    <section class="gcard galert">
      <h2>${t.danger.h2}</h2>
      ${listHtml(t.danger.list, "danger")}
      <p>${t.danger.p}</p>
    </section>

    <section class="gcard">
      <h2>${t.foods.h2}</h2>
      ${listHtml(t.foods.list, "cross")}
    </section>

    <section class="gcard">
      <h2>${t.indoor.h2}</h2>
      <p>${t.indoor.p}</p>
    </section>

    <section class="gcard">
      <h2>${t.formula.h2}</h2>
      ${listHtml(t.formula.list, "check")}
      <p>${t.formula.outro}</p>
    </section>

    <section class="gfinal">
      <h2>${t.final.h2}</h2>
      <p>${t.final.p1}</p>
      <p>${t.final.p2}</p>
      <a class="btn btn-primary" href="index.html">${t.final.cta}</a>
      <p class="gdisclaimer">${t.final.disclaimer}</p>
    </section>
  `;

  document.querySelectorAll(".lang-btn").forEach((b) =>
    b.classList.toggle("active", b.dataset.lang === lang)
  );
}

const savedLang = localStorage.getItem("catcare_guide_lang");
let currentLang = GUIDE[savedLang] ? savedLang : "hinglish";

document.querySelectorAll(".lang-btn").forEach((btn) =>
  btn.addEventListener("click", () => {
    currentLang = btn.dataset.lang;
    localStorage.setItem("catcare_guide_lang", currentLang);
    renderGuide(currentLang);
    window.scrollTo({ top: 0 });
  })
);

renderGuide(currentLang);
