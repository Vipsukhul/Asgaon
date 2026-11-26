export interface LocalServiceGuide {
  slug: string;
  titleMr: string;
  titleEn: string;
  shortTitleMr: string;
  shortTitleEn: string;
  descriptionMr: string;
  descriptionEn: string;
  keywords: string;
  categoryMr: string;
  categoryEn: string;
  icon: string;
  officeMr: string;
  officeEn: string;
  feesMr: string;
  feesEn: string;
  timelineMr: string;
  timelineEn: string;
  officialUrl?: string;
  officialLabelMr?: string;
  officialLabelEn?: string;
  documentsMr: string[];
  documentsEn: string[];
  stepsMr: string[];
  stepsEn: string[];
  faqs: Array<{
    qMr: string;
    qEn: string;
    aMr: string;
    aEn: string;
  }>;
}

export const LOCAL_SERVICE_GUIDES: LocalServiceGuide[] = [
  {
    slug: '7-12-satbara-utara-asgaon',
    titleMr: 'आसगाव डिजिटल ७/१२ सातबारा व ८अ उतारा ऑनलाइन डाउनलोड कसा करावा?',
    titleEn: 'How to Download Digital 7/12 Satbara & 8A Utara for Asgaon, Pauni',
    shortTitleMr: 'डिजिटल ७/१२ व ८अ उतारा',
    shortTitleEn: 'Digital 7/12 & 8A Utara',
    descriptionMr:
      'आसगाव (ता. पवनी, जि. भंडारा) येथील जमिनीचा डिजिटल स्वाक्षरीत ७/१२ सातबारा, ८अ उतारा व फेरफार महाभूलेख पोर्टलवरून कसा डाउनलोड करावा याची संपूर्ण माहिती.',
    descriptionEn:
      'Step-by-step guide to download digitally signed 7/12 Satbara, 8A Utara, and Ferfar land records for Asgaon village (Pauni Taluka, Bhandara) via Mahabhulekh.',
    keywords: 'Asgaon 7/12 Satbara, आसगाव सातबारा उतारा, Pauni 7/12 online, Digital Satbara Bhandara, Mahabhulekh Asgaon',
    categoryMr: 'महसूल व जमीन नोंदी',
    categoryEn: 'Land & Revenue Records',
    icon: 'description',
    officeMr: 'तलाठी कार्यालय आसगाव / महा-ई-सेवा केंद्र, आसगाव',
    officeEn: 'Talathi Office Asgaon / Maha-e-Seva Kendra, Asgaon',
    feesMr: '₹१५ (डिजिटल स्वाक्षरीत प्रत)',
    feesEn: '₹15 (Digitally Signed Copy)',
    timelineMr: 'त्वरित (ऑनलाइन २ मिनिटांत)',
    timelineEn: 'Instant (2 minutes online)',
    officialUrl: 'https://bhulekh.mahabhumi.gov.in/',
    officialLabelMr: 'महाभूलेख अधिकृत पोर्टल उघडा',
    officialLabelEn: 'Open Official Mahabhulekh Portal',
    documentsMr: [
      'जमिनीचा गट क्रमांक (Survey / Gat Number)',
      'जिल्हा: भंडारा, तालुका: पवनी, गाव: आसगाव',
      'मोबाईल नंबर (OTP व डाउनलोडसाठी)'
    ],
    documentsEn: [
      'Land Survey / Gat Number',
      'District: Bhandara, Taluka: Pauni, Village: Asgaon',
      'Mobile number for OTP & download'
    ],
    stepsMr: [
      'महाभूलेख (bhulekh.mahabhumi.gov.in) किंवा aaplesarkar पोर्टलवर जा.',
      'विभाग "नागपूर" निवडा आणि जिल्हा "भंडारा", तालुका "पवनी", गाव "आसगाव" निवडा.',
      'तुमचा गट क्रमांक किंवा खातेदाराचे नाव टाकून "शोध" वर क्लिक करा.',
      'मोफत पाहण्यासाठी "७/१२ पहा" निवडा; शासकीय कामासाठी डिजिटल स्वाक्षरीत प्रत हवी असल्यास लॉगिन करून ₹१५ शुल्क भरा.'
    ],
    stepsEn: [
      'Visit Mahabhulekh (bhulekh.mahabhumi.gov.in) or Digital Satbara portal.',
      'Select Division "Nagpur", District "Bhandara", Taluka "Pauni", and Village "Asgaon".',
      'Enter your Survey/Gat number or Khatedar name and search.',
      'View the free preview, or log in and pay ₹15 to download the legally valid digitally signed 7/12 PDF.'
    ],
    faqs: [
      {
        qMr: 'ऑनलाइन डिजिटल ७/१२ बँक कर्ज व शासकीय योजनांसाठी वैध असतो का?',
        qEn: 'Is the online digitally signed 7/12 valid for bank loans and government schemes?',
        aMr: 'होय, महाभूलेख पोर्टलवरून ₹१५ शुल्कासह डाउनलोड केलेला QR कोड व डिजिटल स्वाक्षरी असलेला ७/१२ उतारा सर्व बँका व शासकीय कामांसाठी पूर्णपणे कायदेशीर व वैध आहे.',
        aEn: 'Yes, the QR-coded digitally signed 7/12 downloaded from Mahabhulekh with the ₹15 fee is legally valid for bank loans, PM-Kisan, and government schemes.'
      }
    ]
  },
  {
    slug: 'gram-panchayat-certificates-asgaon',
    titleMr: 'आसगाव ग्रामपंचायत जन्म, मृत्यू, विवाह व रहिवासी दाखला अर्ज प्रक्रिया',
    titleEn: 'Birth, Death, Marriage & Residence Certificate Process in Asgaon Gram Panchayat',
    shortTitleMr: 'जन्म, मृत्यू व रहिवासी दाखला',
    shortTitleEn: 'Birth, Death & Residence Certificates',
    descriptionMr:
      'आसगाव ग्राम सचिवालय व आपले सरकार केंद्रातून जन्म नोंदणी, मृत्यू दाखला, विवाह प्रमाणपत्र व रहिवासी दाखला मिळवण्यासाठी आवश्यक कागदपत्रे आणि वेळा.',
    descriptionEn:
      'Complete checklist of documents, fees, and office timings to obtain Birth, Death, Marriage, and Residence certificates from Asgaon Gram Sachivalaya.',
    keywords: 'Asgaon Gram Panchayat certificate, birth certificate Asgaon, residence certificate Pauni, आसगाव रहिवासी दाखला, जन्म दाखला आसगाव',
    categoryMr: 'ग्रामपंचायत दाखले',
    categoryEn: 'Gram Panchayat Certificates',
    icon: 'verified',
    officeMr: 'ग्राम सचिवालय, आसगाव मुख्य रस्ता (सोम–शनि सकाळी १० ते ५)',
    officeEn: 'Gram Sachivalaya, Asgaon Main Road (Mon–Sat 10 AM – 5 PM)',
    feesMr: '₹२० ते ₹५० (प्रकारानुसार)',
    feesEn: '₹20 – ₹50 (as per certificate type)',
    timelineMr: '३ ते ७ कामकाजाचे दिवस',
    timelineEn: '3 to 7 working days',
    officialUrl: 'https://aaplesarkar.mahaonline.gov.in/',
    officialLabelMr: 'आपले सरकार पोर्टलवर अर्ज करा',
    officialLabelEn: 'Apply via Aaple Sarkar Portal',
    documentsMr: [
      'अर्जदाराचे आधार कार्ड व रेशन कार्ड झेरॉक्स',
      'जन्म/मृत्यू दाखल्यासाठी रुग्णालयाचा डिस्चार्ज किंवा नोंदणी फॉर्म',
      'विवाह प्रमाणपत्रासाठी वधू-वर आधार, लग्नपत्रिका व २ साक्षीदारांचे ओळखपत्र',
      'रहिवासी दाखल्यासाठी घरपट्टी/वीज बिल पावती'
    ],
    documentsEn: [
      'Applicant Aadhaar Card and Ration Card copy',
      'Hospital discharge / registration slip (for Birth or Death certificate)',
      'Bride & Groom Aadhaar, wedding card, and 2 witness IDs (for Marriage certificate)',
      'House tax receipt or electricity bill (for Residence certificate)'
    ],
    stepsMr: [
      'वर दिलेली मूळ कागदपत्रे आणि झेरॉक्स प्रत तयार ठेवा.',
      'आसगाव ग्राम सचिवालय किंवा स्थानिक महा-ई-सेवा / CSC केंद्रात फॉर्म भरा.',
      'ग्रामसेवक पडताळणीनंतर ऑनलाइन QR कोड असलेला डिजिटल दाखला दिला जातो.'
    ],
    stepsEn: [
      'Prepare original documents along with self-attested photocopies.',
      'Submit the application at Asgaon Gram Sachivalaya or the local Maha-e-Seva / CSC center.',
      'After Gram Sevak verification, collect the QR-verified digital certificate.'
    ],
    faqs: [
      {
        qMr: 'जन्म किंवा मृत्यूची नोंद किती दिवसांत करणे आवश्यक असते?',
        qEn: 'Within how many days must a birth or death be registered?',
        aMr: 'घटना घडल्यापासून २१ दिवसांच्या आत आसगाव ग्रामपंचायतीत नोंदणी करणे कायदेशीरदृष्ट्या अनिवार्य व निशुल्क असते.',
        aEn: 'Registration within 21 days of the event at Asgaon Gram Panchayat is mandatory and free of late fees.'
      }
    ]
  },
  {
    slug: 'gram-panchayat-tax-gharpatti-panipatti',
    titleMr: 'आसगाव ग्रामपंचायत घरपट्टी व पाणीपट्टी कर भरणा व पावती मार्गदर्शक',
    titleEn: 'Asgaon Gram Panchayat House Tax (Gharpatti) & Water Tax Payment Guide',
    shortTitleMr: 'घरपट्टी व पाणीपट्टी कर भरणा',
    shortTitleEn: 'Gharpatti & Panipatti Tax',
    descriptionMr:
      'आसगाव ग्रामपंचायतीची घरपट्टी आणि पाणीपट्टी ऑनलाइन किंवा ग्रामपंचायत कार्यालयात कशी भरावी व कर पावती कशी मिळवावी.',
    descriptionEn:
      'How to pay Asgaon Gram Panchayat property tax (Gharpatti) and water tax (Panipatti), check pending dues, and get official receipts.',
    keywords: 'Asgaon gharpatti tax, panipatti Asgaon, ग्रामपंचायत कर आसगाव, Pauni gram panchayat tax',
    categoryMr: 'ग्रामपंचायत कर व सेवा',
    categoryEn: 'Panchayat Tax & Utilities',
    icon: 'receipt_long',
    officeMr: 'आसगाव ग्रामपंचायत कर संकलन कक्ष (वॉर्ड २, गावठाण)',
    officeEn: 'Asgaon Gram Panchayat Tax Desk (Ward 2, Gaothan)',
    feesMr: 'वार्षिक कर आकारणीनुसार',
    feesEn: 'As per annual assessment',
    timelineMr: 'त्वरित पावती',
    timelineEn: 'Instant receipt',
    documentsMr: [
      'मागील वर्षाची घरपट्टी / पाणीपट्टी पावती किंवा मालमत्ता क्रमांक',
      'घरमालकाचे आधार कार्ड',
      'मोबाईल नंबर (SMS व डिजिटल पावतीसाठी)'
    ],
    documentsEn: [
      'Previous year Gharpatti / Panipatti receipt or Property ID',
      'Property owner Aadhaar Card',
      'Mobile number for digital receipt'
    ],
    stepsMr: [
      'तुमचा मालमत्ता क्रमांक (Property Number) किंवा वॉर्ड निवडा.',
      'आसगाव ग्राम सचिवालयातील कर संकलन कक्षात थकबाकी तपासा.',
      'रोख किंवा UPI द्वारे कर भरून अधिकृत ग्रामपंचायत पावती जतन करा (रहिवासी व इतर दाखल्यांसाठी ती आवश्यक असते).'
    ],
    stepsEn: [
      'Locate your Property ID or Ward number from your previous receipt.',
      'Verify pending annual dues at the Asgaon Gram Sachivalaya tax desk.',
      'Pay via Cash or UPI and keep the official receipt safely—it is required for Residence and Gharkul applications.'
    ],
    faqs: [
      {
        qMr: 'घरकुल योजना किंवा रहिवासी दाखल्यासाठी घरपट्टी पावती लागते का?',
        qEn: 'Is the Gharpatti receipt required for Gharkul or Residence certificates?',
        aMr: 'होय, ग्रामपंचायत कर थकबाकी नसल्याची पावती (No Dues) बहुतेक शासकीय योजना व दाखल्यांसाठी आवश्यक असते.',
        aEn: 'Yes, an updated tax receipt (No Dues) is commonly required for Gharkul housing and Residence certificates.'
      }
    ]
  },
  {
    slug: 'ration-card-ekyc-mahafood-asgaon',
    titleMr: 'आसगाव रेशन कार्ड e-KYC, नवीन नाव नोंदणी व स्वस्त धान्य दुकान माहिती',
    titleEn: 'Ration Card e-KYC, Member Addition & Fair Price Shop Guide in Asgaon',
    shortTitleMr: 'रेशन कार्ड e-KYC व नाव नोंदणी',
    shortTitleEn: 'Ration Card e-KYC & Updates',
    descriptionMr:
      'आसगाव येथील रेशन कार्डधारकांसाठी आधार e-KYC कसे पूर्ण करावे, नवीन सदस्याचे नाव कसे जोडावे व महाफूड पोर्टलची माहिती.',
    descriptionEn:
      'Guide for Asgaon ration card holders on completing mandatory Aadhaar e-KYC, adding family members, and checking Fair Price Shop details.',
    keywords: 'Asgaon ration card eKYC, Pauni ration card, आसगाव रेशन कार्ड, Mahafood eKYC Bhandara',
    categoryMr: 'अन्न व नागरी पुरवठा',
    categoryEn: 'Food & Civil Supplies',
    icon: 'shopping_basket',
    officeMr: 'आसगाव स्वस्त धान्य दुकान / तहसील पुरवठा कार्यालय, पवनी',
    officeEn: 'Asgaon Fair Price Shop / Tehsil Supply Office, Pauni',
    feesMr: 'e-KYC पूर्णपणे निशुल्क',
    feesEn: 'e-KYC is completely free',
    timelineMr: 'e-KYC त्वरित; नाव दुरुस्ती १५ दिवस',
    timelineEn: 'e-KYC instant; member update ~15 days',
    officialUrl: 'https://mahafood.gov.in/',
    officialLabelMr: 'महाफूड (Mahafood) पोर्टल पहा',
    officialLabelEn: 'Visit Mahafood Portal',
    documentsMr: [
      'मूळ रेशन कार्ड',
      'कुटुंबातील सर्व सदस्यांचे आधार कार्ड',
      'आधारशी लिंक असलेला मोबाईल नंबर'
    ],
    documentsEn: [
      'Original Ration Card',
      'Aadhaar Cards of all family members',
      'Aadhaar-linked mobile number'
    ],
    stepsMr: [
      'कुटुंबातील सर्व सदस्यांनी आपले आधार कार्ड घेऊन आसगाव स्वस्त धान्य दुकानातील e-POS मशीनवर अंगठा (Biometric) स्कॅन करावा.',
      'किंवा "Mera KYC" अ‍ॅपद्वारे फेस ऑथेंटिकेशन वापरून ऑनलाइन e-KYC पूर्ण करा.',
      'नवीन बाळाचे किंवा सुनेचे नाव जोडण्यासाठी आपले सरकार / तहसील पुरवठा केंद्रात अर्ज करा.'
    ],
    stepsEn: [
      'All family members should visit the Asgaon Fair Price Shop with Aadhaar for biometric e-POS verification.',
      'Alternatively, complete face-authentication e-KYC using the official Mera KYC mobile app.',
      'For adding a newborn or new family member, submit Form-8/9 at the Pauni Tehsil Supply Office or CSC center.'
    ],
    faqs: [
      {
        qMr: 'रेशन कार्ड e-KYC न केल्यास काय होते?',
        qEn: 'What happens if Ration Card e-KYC is not completed?',
        aMr: 'e-KYC पूर्ण न केलेल्या सदस्यांचे नाव रेशन कार्डमधून तात्पुरते बंद होऊ शकते आणि धान्य वाटप थांबू शकते.',
        aEn: 'Members who do not complete e-KYC risk temporary suspension of their ration quota.'
      }
    ]
  },
  {
    slug: 'aaple-sarkar-csc-maha-eseva-asgaon',
    titleMr: 'आसगाव महा-ई-सेवा / CSC केंद्र: जात, उत्पन्न व नॉन-क्रिमीलेअर दाखला यादी',
    titleEn: 'Asgaon Maha-e-Seva & CSC Center: Caste, Income & Non-Creamy Layer Checklist',
    shortTitleMr: 'महा-ई-सेवा व दाखले यादी',
    shortTitleEn: 'Maha-e-Seva & CSC Services',
    descriptionMr:
      'आसगाव व पवनी परिसरातील विद्यार्थ्यांसाठी आणि नागरिकांसाठी उत्पन्न, जात, अधिवास (Domicile) व नॉन-क्रिमीलेअर प्रमाणपत्रांची संपूर्ण यादी.',
    descriptionEn:
      'Complete checklist for Income, Caste, Domicile, and Non-Creamy Layer certificates for students and citizens at Asgaon Maha-e-Seva / CSC centers.',
    keywords: 'Asgaon Maha e Seva, CSC center Asgaon, caste certificate Pauni, income certificate Asgaon, आसगाव महा ई सेवा',
    categoryMr: 'विद्यार्थी व नागरिक सेवा',
    categoryEn: 'Student & Citizen Services',
    icon: 'badge',
    officeMr: 'साई समर्थ महा-ई-सेवा केंद्र, आसगाव / तहसील कार्यालय पवनी',
    officeEn: 'Sai Samarth Maha-e-Seva Kendra, Asgaon / Tehsil Office Pauni',
    feesMr: '₹३३.६० शासकीय शुल्क + सेवा शुल्क',
    feesEn: '₹33.60 Govt fee + CSC service charge',
    timelineMr: '७ ते १५ कामकाजाचे दिवस',
    timelineEn: '7 to 15 working days',
    officialUrl: 'https://aaplesarkar.mahaonline.gov.in/',
    officialLabelMr: 'आपले सरकार ऑनलाइन अर्ज',
    officialLabelEn: 'Apply on Aaple Sarkar',
    documentsMr: [
      'आधार कार्ड व पासपोर्ट फोटो',
      'तलाठी उत्पन्न अहवाल (उत्पन्न दाखल्यासाठी)',
      'शाळा सोडल्याचा दाखला (TC) व वंशावळ प्रतिज्ञापत्र (जात दाखल्यासाठी)',
      'रेशन कार्ड व ग्रामपंचायत रहिवासी दाखला'
    ],
    documentsEn: [
      'Aadhaar Card and passport-size photograph',
      'Talathi income report (for Income certificate)',
      'School Leaving Certificate (TC) & genealogy affidavit (for Caste certificate)',
      'Ration Card and Gram Panchayat Residence certificate'
    ],
    stepsMr: [
      'सर्व मूळ कागदपत्रे स्कॅन करण्यासाठी आसगाव महा-ई-सेवा केंद्रात घेऊन जा.',
      'स्व-घोषणापत्र (Self-Declaration) वर सही करून ऑनलाइन अर्ज सबमिट करा.',
      'मिळालेल्या अर्जाच्या पावती क्रमांकावरून आपले सरकार पोर्टलवर स्थिती तपासा.'
    ],
    stepsEn: [
      'Carry all original documents to the Asgaon Maha-e-Seva / CSC center for scanning.',
      'Sign the Self-Declaration form and submit the online application.',
      'Track your application status on Aaple Sarkar using the acknowledgment number.'
    ],
    faqs: [
      {
        qMr: 'महाडीबीटी (MahaDBT) शिष्यवृत्तीसाठी कोणते दाखले लागतात?',
        qEn: 'Which certificates are mandatory for MahaDBT scholarships?',
        aMr: 'विद्यार्थ्याकडे वैध उत्पन्न दाखला (तहसीलदार स्वाक्षरीत), जात प्रमाणपत्र, नॉन-क्रिमीलेअर (लागू असल्यास) आणि आधार-लिंक बँक खाते असणे आवश्यक आहे.',
        aEn: 'Students need a valid Tehsildar Income Certificate, Caste Certificate, Non-Creamy Layer (if applicable), and an Aadhaar-seeded bank account.'
      }
    ]
  }
];

export const ASGAON_VILLAGE_PROFILE = {
  nameMr: 'आसगाव (Asgaon)',
  nameEn: 'Asgaon Village',
  talukaMr: 'पवनी (Pauni)',
  talukaEn: 'Pauni',
  districtMr: 'भंडारा (Bhandara)',
  districtEn: 'Bhandara',
  stateMr: 'महाराष्ट्र',
  stateEn: 'Maharashtra',
  pincode: '441910',
  latitude: 20.8084579,
  longitude: 79.7242461,
  nearbyTowns: [
    { nameMr: 'पवनी (तालुका मुख्यालय)', nameEn: 'Pauni (Taluka HQ)', distanceKm: '7 km' },
    { nameMr: 'अड्याळ', nameEn: 'Adyal', distanceKm: '12 km' },
    { nameMr: 'भंडारा (जिल्हा मुख्यालय)', nameEn: 'Bhandara (District HQ)', distanceKm: '44 km' },
    { nameMr: 'उमरेड', nameEn: 'Umred', distanceKm: '38 km' },
    { nameMr: 'नागपूर', nameEn: 'Nagpur', distanceKm: '88 km' }
  ],
  overviewMr:
    'आसगाव हे महाराष्ट्र राज्यातील भंडारा जिल्ह्यातील पवनी तालुक्यात वसलेले एक प्रगत व कृषिप्रधान गाव आहे. वैनगंगा नदीच्या खोऱ्यातील सुपीक जमिनीमुळे येथे धान (भात), सोयाबीन, तूर व भाजीपाला यांचे मोठ्या प्रमाणावर उत्पादन घेतले जाते. गावाचा पिनकोड ४४१९१० असून ग्रामपंचायत, जिल्हा परिषद हायस्कूल, प्राथमिक आरोग्य उपकेंद्र व महा-ई-सेवा केंद्र अशा सर्व मूलभूत नागरी सुविधा गावात उपलब्ध आहेत.',
  overviewEn:
    'Asgaon is a vibrant agrarian village situated in Pauni Taluka of Bhandara District, Maharashtra (PIN 441910). Located in the fertile Wainganga river basin, its economy is anchored by paddy (dhan), soybean, pigeon pea (tur), and dairy farming. The village is equipped with a Gram Sachivalaya, Zilla Parishad High School & Jr. College, Primary Health Sub-Centre, and digital Maha-e-Seva centers.',
  faqs: [
    {
      qMr: 'आसगाव गावाचा पिनकोड (PIN Code) काय आहे?',
      qEn: 'What is the PIN Code of Asgaon village?',
      aMr: 'आसगाव (ता. पवनी, जि. भंडारा) गावाचा अधिकृत पोस्टल पिनकोड ४४१९१० (441910) आहे.',
      aEn: 'The official postal PIN Code of Asgaon (Pauni Taluka, Bhandara District) is 441910.'
    },
    {
      qMr: 'आसगावपासून पवनी आणि भंडारा किती अंतरावर आहे?',
      qEn: 'How far are Pauni and Bhandara from Asgaon?',
      aMr: 'आसगावपासून पवनी तालुका मुख्यालय सुमारे ७ किमी आणि भंडारा जिल्हा मुख्यालय सुमारे ४४ किमी अंतरावर आहे.',
      aEn: 'Pauni Taluka HQ is approximately 7 km away, and Bhandara District HQ is around 44 km from Asgaon.'
    },
    {
      qMr: 'आसगाव ग्रामपंचायतीशी संपर्क कसा साधावा?',
      qEn: 'How can citizens contact Asgaon Gram Panchayat?',
      aMr: 'नागरिक सोमवार ते शनिवार सकाळी १० ते सायंकाळी ५ या वेळेत आसगाव ग्राम सचिवालयात (वॉर्ड २, गावठाण) किंवा +९१-९८२२१०४५०० या क्रमांकावर संपर्क साधू शकतात.',
      aEn: 'Citizens can visit Asgaon Gram Sachivalaya (Ward 2, Gaothan) Monday to Saturday, 10:00 AM to 5:00 PM, or call +91-9822104500.'
    }
  ]
};
