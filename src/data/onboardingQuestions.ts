import type {
  AppLanguage,
  CareerDomain,
  CareerStage,
  OnboardingAnswers,
  OnboardingQuestionId,
} from '../types/app';

export interface QuestionOption {
  id: string;
  label: Record<AppLanguage, string>;
}

export interface OnboardingQuestion {
  id: OnboardingQuestionId;
  category: Record<AppLanguage, string>;
  prompt: Record<AppLanguage, string>;
  options: QuestionOption[];
}

export const ONBOARDING_QUESTIONS: OnboardingQuestion[] = [
  {
    id: 'q1_education',
    category: {
      en: 'Education',
      hi: 'शिक्षा',
      ta: 'கல்வி',
      te: 'విద్య',
    },
    prompt: {
      en: 'What is your current education or learning stage?',
      hi: 'आपकी वर्तमान शिक्षा या सीखने का स्तर क्या है?',
      ta: 'உங்கள் தற்போதைய கல்வி அல்லது கற்றல் நிலை என்ன?',
      te: 'మీ ప్రస్తుత విద్య లేదా అభ్యాస దశ ఏమిటి?',
    },
    options: [
      {
        id: 'school',
        label: {
          en: 'High School / Pre-University (Class 11–12)',
          hi: 'हाई स्कूल / इंटरमीडिएट (कक्षा 11–12)',
          ta: 'மேல்நிலைப் பள்ளி (வகுப்பு 11–12)',
          te: 'హైస్కూల్ / ఇంటర్మీడియట్ (11–12 తరగతులు)',
        },
      },
      {
        id: 'undergrad',
        label: {
          en: 'Undergraduate / College Degree (B.Tech, B.Sc, B.Com, B.A)',
          hi: 'स्नातक / कॉलेज डिग्री (B.Tech, B.Sc, B.Com, B.A)',
          ta: 'இளங்கலைப் பட்டம் (B.Tech, B.Sc, B.Com, B.A)',
          te: 'అండర్ గ్రాడ్యుయేట్ / డిగ్రీ (B.Tech, B.Sc, B.Com, B.A)',
        },
      },
      {
        id: 'postgrad',
        label: {
          en: 'Postgraduate / Master’s / Research Scholar',
          hi: 'स्नातकोत्तर / मास्टर्स / शोध छात्र',
          ta: 'முதுகலைப் பட்டம் / ஆராய்ச்சி',
          te: 'పోస్ట్ గ్రాడ్యుయేట్ / మాస్టర్స్ / పరిశోధన',
        },
      },
      {
        id: 'exam_prep',
        label: {
          en: 'Competitive Exam / Certification Preparation',
          hi: 'प्रतियोगी परीक्षा / प्रमाणन तैयारी',
          ta: 'போட்டித் தேர்வு / சான்றிதழ் தயாரிப்பு',
          te: 'పోటీ పరీక్షలు / సర్టిఫికేషన్ సన్నద్ధత',
        },
      },
      {
        id: 'early',
        label: {
          en: 'Final Year / Job Seeker / Early Career Transition',
          hi: 'अंतिम वर्ष / नौकरी की तलाश / प्रारंभिक करियर',
          ta: 'இறுதி ஆண்டு / வேலை தேடுவோர் / தொடக்க நிலை',
          te: 'చివరి సంవత్సరం / ఉద్యోగ అన్వేషణ / ప్రారంభ కెరీర్',
        },
      },
    ],
  },
  {
    id: 'q2_careerInterest',
    category: {
      en: 'Career Interests',
      hi: 'करियर रुचि',
      ta: 'தொழில் ஆர்வம்',
      te: 'కెరీర్ ఆసక్తి',
    },
    prompt: {
      en: 'Which career area excites you most right now?',
      hi: 'अभी कौन-सा करियर क्षेत्र आपको सबसे अधिक उत्साहित करता है?',
      ta: 'தற்போது எந்தத் தொழில் துறை உங்களை அதிகம் ஈர்க்கிறது?',
      te: 'ప్రస్తుతం ఏ కెరీర్ రంగం మిమ్మల్ని ఎక్కువగా ఆకట్టుకుంటోంది?',
    },
    options: [
      {
        id: 'tech',
        label: {
          en: 'Software Engineering, Data & AI',
          hi: 'सॉफ़्टवेयर इंजीनियरिंग, डेटा और AI',
          ta: 'மென்பொருள், தரவு மற்றும் AI பொறியியல்',
          te: 'సాఫ్ట్‌వేర్ ఇంజనీరింగ్, డేటా & AI',
        },
      },
      {
        id: 'product',
        label: {
          en: 'Product Management, UI/UX & Digital Design',
          hi: 'प्रोडक्ट मैनेजमेंट, UI/UX और डिजिटल डिज़ाइन',
          ta: 'தயாரிப்பு மேலாண்மை, UI/UX வடிவமைப்பு',
          te: 'ప్రొడక్ట్ మేనేజ్‌మెంట్, UI/UX & డిజైన్',
        },
      },
      {
        id: 'business',
        label: {
          en: 'Business, Finance, Operations & Startups',
          hi: 'व्यवसाय, वित्त, संचालन और स्टार्टअप्स',
          ta: 'வணிகம், நிதி, மேலாண்மை & ஸ்டார்ட்அப்',
          te: 'బిజినెస్, ఫైనాన్స్, ఆపరేషన్స్ & స్టార్టప్స్',
        },
      },
      {
        id: 'creative',
        label: {
          en: 'Creative Media, Writing & Communication',
          hi: 'रचनात्मक मीडिया, लेखन और संचार',
          ta: 'படைப்பு ஊடகம், எழுத்து & தொடர்பியல்',
          te: 'క్రియేటివ్ మీడియా, రచన & కమ్యూనికేషన్',
        },
      },
      {
        id: 'impact',
        label: {
          en: 'Public Service, Healthcare & Teaching',
          hi: 'लोक सेवा, स्वास्थ्य सेवा और शिक्षण',
          ta: 'பொதுச் சேவை, மருத்துவம் & கற்பித்தல்',
          te: 'ప్రజా సేవ, ఆరోగ్య సంరక్షణ & బోధన',
        },
      },
      {
        id: 'research',
        label: {
          en: 'Core Science, Engineering R&D & Academia',
          hi: 'मूल विज्ञान, अनुसंधान एवं विकास (R&D)',
          ta: 'அடிப்படை அறிவியல் & ஆராய்ச்சி (R&D)',
          te: 'సైన్స్, ఇంజనీరింగ్ R&D & విద్యా రంగం',
        },
      },
    ],
  },
  {
    id: 'q3_curiosity',
    category: {
      en: 'Interests',
      hi: 'रुचियाँ',
      ta: 'ஆர்வங்கள்',
      te: 'ఆసక్తులు',
    },
    prompt: {
      en: 'What kind of activity makes you lose track of time in a good way?',
      hi: 'किस प्रकार की गतिविधि में आप समय भूलकर डूब जाते हैं?',
      ta: 'எந்தச் செயல் உங்களுக்கு ஆர்வத்துடன் நேரத்தை மறக்கச் செய்கிறது?',
      te: 'ఎలాంటి పనిలో మీరు సమయం తెలియకుండా ఆనందంగా నిమగ్నమవుతారు?',
    },
    options: [
      {
        id: 'building',
        label: {
          en: 'Building tools, apps, or fixing technical problems',
          hi: 'टूल, ऐप बनाना या तकनीकी समस्याएँ सुलझाना',
          ta: 'கருவிகள், செயலிகள் உருவாக்குதல் அல்லது தொழில்நுட்பத் தீர்வு',
          te: 'టూల్స్, యాప్‌లు నిర్మించడం లేదా టెక్నికల్ సమస్యలు పరిష్కరించడం',
        },
      },
      {
        id: 'people',
        label: {
          en: 'Mentoring, listening, and helping people solve real issues',
          hi: 'दूसरों को समझना, सलाह देना और वास्तविक मदद करना',
          ta: 'மக்களுக்கு வழிகாட்டுதல் மற்றும் உதவுதல்',
          te: 'ఇతరులకు మార్గనిర్దేశం చేయడం మరియు సహాయం చేయడం',
        },
      },
      {
        id: 'analysis',
        label: {
          en: 'Analyzing patterns, numbers, or complex puzzles',
          hi: 'पैटर्न, डेटा और जटिल पहेलियों का विश्लेषण करना',
          ta: 'தரவுகள் மற்றும் சிக்கலான புதிர்களை ஆராய்தல்',
          te: 'ప్యాటర్న్‌లు, డేటా మరియు సంక్లిష్ట సమస్యలను విశ్లేషించడం',
        },
      },
      {
        id: 'expression',
        label: {
          en: 'Designing visuals, storytelling, or explaining ideas clearly',
          hi: 'डिज़ाइन बनाना, कहानी कहना या विचारों को सरल ढंग से समझाना',
          ta: 'வடிவமைப்பு, கதைசொல்லல் அல்லது தெளிவான விளக்கம்',
          te: 'డిజైన్ చేయడం, కథ చెప్పడం లేదా ఆలోచనలను స్పష్టంగా వివరించడం',
        },
      },
      {
        id: 'leadership',
        label: {
          en: 'Organizing teams, events, or turning ideas into plans',
          hi: 'टीमों को जोड़ना, कार्यक्रम या योजनाओं को आकार देना',
          ta: 'குழுக்களை ஒருங்கிணைத்தல் மற்றும் திட்டமிடல்',
          te: 'బృందాలను సమన్వయం చేయడం మరియు ప్రణాళికలు వేయడం',
        },
      },
    ],
  },
  {
    id: 'q4_learningStyle',
    category: {
      en: 'Mindset',
      hi: 'सीखने की शैली',
      ta: 'கற்றல் மனநிலை',
      te: 'నేర్చుకునే విధానం',
    },
    prompt: {
      en: 'How do you learn a new topic or skill best?',
      hi: 'आप कोई नया विषय या कौशल सबसे अच्छी तरह कैसे सीखते हैं?',
      ta: 'புதிய திறன் அல்லது பாடத்தை நீங்கள் எவ்வாறு சிறப்பாகக் கற்கிறீர்கள்?',
      te: 'మీరు కొత్త అంశం లేదా నైపుణ్యాన్ని ఎలా బాగా నేర్చుకుంటారు?',
    },
    options: [
      {
        id: 'structured',
        label: {
          en: 'Clear step-by-step roadmaps and checklists',
          hi: 'स्पष्ट चरणबद्ध रोडमैप और चेकलिस्ट से',
          ta: 'தெளிவான படிப்படியான திட்டங்கள் மூலம்',
          te: 'స్పష్టమైన దశలవారీ రోడ్‌మ్యాప్ మరియు చెక్‌లిస్ట్‌లతో',
        },
      },
      {
        id: 'hands_on',
        label: {
          en: 'Hands-on mini-projects and learning by doing',
          hi: 'छोटे प्रोजेक्ट बनाकर और अभ्यास से',
          ta: 'சிறு திட்டங்கள் செய்து கற்றல் மூலம்',
          te: 'ప్రాజెక్టులు చేస్తూ ప్రాక్టికల్‌గా నేర్చుకోవడం ద్వారా',
        },
      },
      {
        id: 'visual',
        label: {
          en: 'Video lectures, visual walkthroughs, and diagrams',
          hi: 'वीडियो लेक्चर और विज़ुअल उदाहरणों से',
          ta: 'வீடியோ பாடங்கள் மற்றும் காட்சி விளக்கங்கள் மூலம்',
          te: 'వీడియో పాఠాలు మరియు విజువల్ ఉదాహరణల ద్వారా',
        },
      },
      {
        id: 'reading',
        label: {
          en: 'Official documentation, books, and quiet note-taking',
          hi: 'आधिकारिक दस्तावेज़, किताबें और शांत नोट्स बनाकर',
          ta: 'அதிகாரப்பூர்வ ஆவணங்கள் மற்றும் குறிப்புகள் மூலம்',
          te: 'అధికారిక డాక్యుమెంటేషన్, పుస్తకాలు మరియు నోట్స్ ద్వారా',
        },
      },
    ],
  },
  {
    id: 'q5_lifeGoal',
    category: {
      en: 'Personal Goals',
      hi: 'व्यक्तिगत लक्ष्य',
      ta: 'தனிப்பட்ட இலக்கு',
      te: 'వ్యక్తిగత లక్ష్యం',
    },
    prompt: {
      en: 'What is your top personal growth goal for the next 6 months?',
      hi: 'अगले 6 महीनों के लिए आपका सबसे बड़ा व्यक्तिगत लक्ष्य क्या है?',
      ta: 'அடுத்த 6 மாதங்களில் உங்கள் முக்கிய தனிப்பட்ட இலக்கு என்ன?',
      te: 'రాబోయే 6 నెలల్లో మీ ప్రధాన వ్యక్తిగత వృద్ధి లక్ష్యం ఏమిటి?',
    },
    options: [
      {
        id: 'calm_consistency',
        label: {
          en: 'Build calm daily consistency and reduce stress',
          hi: 'शांत दैनिक नियमितता बनाना और तनाव कम करना',
          ta: 'அமைதியான தினசரி ஒழுங்கை உருவாக்கி மன அழுத்தத்தைக் குறைத்தல்',
          te: 'ప్రశాంతమైన రోజువారీ క్రమశిక్షణను పెంచుకొని ఒత్తిడిని తగ్గించుకోవడం',
        },
      },
      {
        id: 'skill_mastery',
        label: {
          en: 'Strengthen academic or practical skill foundations',
          hi: 'अकादमिक या व्यावहारिक कौशल की नींव मजबूत करना',
          ta: 'கல்வி மற்றும் நடைமுறைத் திறன்களை வலுப்படுத்துதல்',
          te: 'విద్యా మరియు ప్రాక్టికల్ నైపుణ్యాలను బలోపేతం చేయడం',
        },
      },
      {
        id: 'clarity_purpose',
        label: {
          en: 'Gain clear direction instead of feeling pulled in many ways',
          hi: 'भटकाव छोड़कर एक स्पष्ट दिशा तय करना',
          ta: 'குழப்பமின்றி தெளிவான வாழ்க்கை திசையைப் பெறுதல்',
          te: 'అనేక దారులలో కాకుండా స్పష్టమైన దిశను పొందడం',
        },
      },
      {
        id: 'health_balance',
        label: {
          en: 'Improve sleep, energy, and study-life balance',
          hi: 'नींद, ऊर्जा और अध्ययन-जीवन संतुलन सुधारना',
          ta: 'தூக்கம், ஆரோக்கியம் மற்றும் வாழ்க்கை சமநிலையை மேம்படுத்துதல்',
          te: 'నిద్ర, ఆరోగ్యం మరియు చదువు-జీవిత సమతుల్యతను మెరుగుపరచడం',
        },
      },
      {
        id: 'confidence',
        label: {
          en: 'Build communication confidence and self-belief',
          hi: 'संवाद कौशल और आत्मविश्वास बढ़ाना',
          ta: 'தொடர்புத் திறன் மற்றும் தன்னம்பிக்கையை வளர்த்தல்',
          te: 'కమ్యూనికేషన్ నైపుణ్యాలు మరియు ఆత్మవిశ్వాసాన్ని పెంచుకోవడం',
        },
      },
    ],
  },
  {
    id: 'q6_ambition',
    category: {
      en: 'Ambitions',
      hi: 'महत्वाकांक्षा',
      ta: 'லட்சியம்',
      te: 'ఆశయం',
    },
    prompt: {
      en: 'Which medium-term ambition feels most meaningful to you?',
      hi: 'आपके लिए कौन-सी मध्यम-अवधि की महत्वाकांक्षा सबसे सार्थक है?',
      ta: 'உங்களுக்கு மிகவும் அர்த்தமுள்ள நடுத்தர கால லட்சியம் எது?',
      te: 'మీకు అత్యంత అర్థవంతమైన లక్ష్యం ఏది?',
    },
    options: [
      {
        id: 'internship_role',
        label: {
          en: 'Prepare for internships or an entry-level industry role',
          hi: 'इंटर्नशिप या शुरुआती इंडस्ट्री रोल की तैयारी करना',
          ta: 'பயிற்சி (Internship) அல்லது ஆரம்ப நிலைப் பணிக்குத் தயாராகுதல்',
          te: 'ఇంటర్న్‌షిప్ లేదా ఎంట్రీ-లెవల్ ఉద్యోగానికి సిద్ధమవడం',
        },
      },
      {
        id: 'higher_study_exam',
        label: {
          en: 'Prepare steadily for higher studies or competitive exams',
          hi: 'उच्च अध्ययन या प्रतियोगी परीक्षाओं की व्यवस्थित तैयारी',
          ta: 'உயர்கல்வி அல்லது போட்டித் தேர்வுகளுக்குத் தயாராகுதல்',
          te: 'ఉన్నత చదువులు లేదా పోటీ పరీక్షలకు సిద్ధమవడం',
        },
      },
      {
        id: 'build_venture',
        label: {
          en: 'Create independent projects, freelance work, or a startup idea',
          hi: 'स्वतंत्र प्रोजेक्ट, फ़्रीलांस या स्टार्टअप आइडिया पर काम करना',
          ta: 'சுயாதீன திட்டங்கள் அல்லது ஸ்டார்ட்அப் முயற்சி உருவாக்குதல்',
          te: 'స్వతంత్ర ప్రాజెక్టులు లేదా స్టార్టప్ ఆలోచనను నిర్మించడం',
        },
      },
      {
        id: 'social_impact',
        label: {
          en: 'Contribute to community impact, education, or public service',
          hi: 'समाज सेवा, शिक्षा या लोक प्रशासन में योगदान देना',
          ta: 'சமூக நலன், கல்வி அல்லது பொதுச் சேவையில் பங்களித்தல்',
          te: 'సామాజిక ప్రభావం, విద్య లేదా ప్రజా సేవలో పాలుపంచుకోవడం',
        },
      },
    ],
  },
  {
    id: 'q7_challenge',
    category: {
      en: 'Mindset',
      hi: 'वर्तमान चुनौती',
      ta: 'தற்போதைய சவால்',
      te: 'ప్రస్తుత సవాలు',
    },
    prompt: {
      en: 'What is the biggest obstacle slowing your momentum right now?',
      hi: 'अभी आपकी गति को धीमा करने वाली सबसे बड़ी बाधा क्या है?',
      ta: 'தற்போது உங்கள் முன்னேற்றத்தைத் தடுக்கும் பெரிய சவால் எது?',
      te: 'ప్రస్తుతం మీ పురోగతిని నెమ్మదిస్తున్న ప్రధాన అడ్డంకి ఏమిటి?',
    },
    options: [
      {
        id: 'direction',
        label: {
          en: 'Too many options and uncertainty about what to prioritize',
          hi: 'बहुत सारे विकल्प और प्राथमिकता तय करने में उलझन',
          ta: 'பல விருப்பங்கள் இருப்பதால் எதைத் தேர்ந்தெடுப்பது என்ற குழப்பம்',
          te: 'ఎక్కువ ఎంపికలు ఉండటం వల్ల ఏది ఎంచుకోవాలో స్పష్టత లేకపోవడం',
        },
      },
      {
        id: 'distractions',
        label: {
          en: 'Procrastination, phone distractions, or inconsistent routine',
          hi: 'टालमटोल, फ़ोन का ध्यान भटकाना या अनियमित दिनचर्या',
          ta: 'தள்ளிப்போடுதல், மொபைல் கவனச்சிதறல் அல்லது ஒழுங்கின்மை',
          te: 'వాయిదా వేయడం, ఫోన్ వల్ల ఏకాగ్రత లోపం లేదా క్రమం లేకపోవడం',
        },
      },
      {
        id: 'exam_stress',
        label: {
          en: 'Overwhelm, exam pressure, or comparing myself with others',
          hi: 'परीक्षा का दबाव, तनाव या दूसरों से तुलना करना',
          ta: 'தேர்வு மன அழுத்தம் அல்லது மற்றவர்களுடன் ஒப்பிடுதல்',
          te: 'పరీక్షల ఒత్తిడి లేదా ఇతరులతో పోల్చుకోవడం',
        },
      },
      {
        id: 'practical_skills',
        label: {
          en: 'Turning theory into real-world skills and portfolio proof',
          hi: 'किताबी ज्ञान को वास्तविक कौशल और प्रोजेक्ट में बदलना',
          ta: 'புத்தக அறிவை நடைமுறைத் திறனாக மாற்றுவதில் சிரமம்',
          te: 'చదివిన సిద్ధాంతాన్ని ప్రాక్టికల్ నైపుణ్యాలు, ప్రాజెక్టులుగా మార్చడం',
        },
      },
    ],
  },
  {
    id: 'q8_rhythm',
    category: {
      en: 'Personal Goals',
      hi: 'अध्ययन लय',
      ta: 'கற்றல் நேரம்',
      te: 'అభ్యాస సమయం',
    },
    prompt: {
      en: 'Which weekly learning schedule feels realistic for you?',
      hi: 'आपके लिए कौन-सी साप्ताहिक सीखने की समय-सारणी व्यावहारिक है?',
      ta: 'உங்களுக்கு எது நடைமுறைக்கு ஏற்ற வாராந்திர கற்றல் அட்டவணை?',
      te: 'మీకు ఏ వారపు అభ్యాస సమయపట్టిక ఆచరణాత్మకంగా అనిపిస్తుంది?',
    },
    options: [
      {
        id: 'short_daily',
        label: {
          en: '30–45 minutes of focused study every day',
          hi: 'रोज़ाना 30–45 मिनट का केंद्रित अध्ययन',
          ta: 'தினமும் 30–45 நிமிடங்கள் ஆழ்ந்த கற்றல்',
          te: 'రోజూ 30–45 నిమిషాల ఏకాగ్రతతో కూడిన అభ్యాసం',
        },
      },
      {
        id: 'deep_blocks',
        label: {
          en: '90-minute deep focus blocks on most days',
          hi: 'अधिकांश दिनों में 90 मिनट के गहरे फ़ोकस ब्लॉक',
          ta: 'பெரும்பாலான நாட்களில் 90 நிமிட ஆழ்ந்த கவனம்',
          te: 'చాలా రోజులలో 90 నిమిషాల లోతైన ఫోకస్ బ్లాక్‌లు',
        },
      },
      {
        id: 'weekend_projects',
        label: {
          en: 'Light weekday review + longer weekend project sessions',
          hi: 'सप्ताहांत में बड़े प्रोजेक्ट + सप्ताह में हल्का अभ्यास',
          ta: 'வார நாட்களில் சுருக்கமான பயிற்சி + வார இறுதியில் திட்டப் பணி',
          te: 'వారంలో స్వల్ప సమీక్ష + వారాంతంలో ప్రాజెక్ట్ సెషన్లు',
        },
      },
      {
        id: 'flexible',
        label: {
          en: 'Flexible pace while balancing classes or responsibilities',
          hi: 'कक्षाओं या जिम्मेदारियों के साथ लचीली गति',
          ta: 'வகுப்புகள் மற்றும் பொறுப்புகளுக்கு ஏற்ப நெகிழ்வான வேகம்',
          te: 'తరగతులు లేదా బాధ్యతలతో పాటు సౌకర్యవంతమైన వేగం',
        },
      },
    ],
  },
  {
    id: 'q9_focus',
    category: {
      en: 'Guidance Focus',
      hi: 'मार्गदर्शन प्राथमिकता',
      ta: 'வழிகாட்டுதல் விருப்பம்',
      te: 'మార్గదర్శక ప్రాధాన్యత',
    },
    prompt: {
      en: 'How would you like Yuktimarg to prioritize your dashboard?',
      hi: 'आप युक्तिमार्ग के डैशबोर्ड में किसे प्राथमिकता देना चाहेंगे?',
      ta: 'உங்கள் டாஷ்போர்டில் யுக்திமார்க் எதற்கு முன்னுரிமை அளிக்க வேண்டும்?',
      te: 'మీ డ్యాష్‌బోర్డ్‌లో యుక్తిమార్గ్ దేనికి ప్రాధాన్యత ఇవ్వాలని కోరుకుంటున్నారు?',
    },
    options: [
      {
        id: 'balanced',
        label: {
          en: 'Balanced blend of Life Guidance and Career Guidance',
          hi: 'जीवन मार्गदर्शन और करियर मार्गदर्शन का संतुलित मिश्रण',
          ta: 'வாழ்க்கை மற்றும் தொழில் வழிகாட்டுதலின் சமநிலை',
          te: 'జీవిత మరియు కెరీర్ మార్గదర్శకాల సమతుల్య కలయిక',
        },
      },
      {
        id: 'career_first',
        label: {
          en: 'Career skills, learning plans, and project resources first',
          hi: 'करियर कौशल, सीखने की योजना और संसाधन पहले',
          ta: 'தொழில் திறன்கள் மற்றும் கற்றல் ஆதாரங்கள் முதலில்',
          te: 'కెరీర్ నైపుణ్యాలు, ప్రణాళికలు మరియు వనరులు ముందుగా',
        },
      },
      {
        id: 'life_first',
        label: {
          en: 'Daily habits, stress calm, and life clarity first',
          hi: 'दैनिक आदतें, मानसिक शांति और जीवन स्पष्टता पहले',
          ta: 'தினசரி பழக்கங்கள் மற்றும் மன அமைதி முதலில்',
          te: 'రోజువారీ అలవాట్లు, ప్రశాంతత మరియు జీవిత స్పష్టత ముందుగా',
        },
      },
      {
        id: 'ai_coaching',
        label: {
          en: 'Interactive AI Q&A and step-by-step accountability',
          hi: 'इंटरैक्टिव AI सहायता और चरणबद्ध मार्गदर्शन',
          ta: 'உரையாடல் AI வழிகாட்டுதல் மற்றும் தொடர் ஊக்கம்',
          te: 'ఇంటరాక్టివ్ AI సహాయం మరియు దశలవారీ మార్గనిర్దేశం',
        },
      },
    ],
  },
];

export function getQuestionLabel(
  questionId: OnboardingQuestionId,
  optionId: string | undefined,
  lang: AppLanguage
): string {
  const q = ONBOARDING_QUESTIONS.find((item) => item.id === questionId);
  if (!q || !optionId) return '—';
  const opt = q.options.find((o) => o.id === optionId);
  if (!opt) return optionId;
  return opt.label[lang] ?? opt.label.en;
}

export function deriveProfileFromAnswers(answers: OnboardingAnswers): {
  careerStage: CareerStage;
  careerDomain: CareerDomain;
  dailyFocusMinutes: number;
  targetHoursPerWeek: number;
} {
  const validStages: CareerStage[] = ['school', 'undergrad', 'postgrad', 'exam_prep', 'early'];
  const validDomains: CareerDomain[] = ['tech', 'product', 'business', 'creative', 'impact', 'research'];

  const careerStage: CareerStage = validStages.includes(answers.q1_education as CareerStage)
    ? (answers.q1_education as CareerStage)
    : 'undergrad';

  const careerDomain: CareerDomain = validDomains.includes(answers.q2_careerInterest as CareerDomain)
    ? (answers.q2_careerInterest as CareerDomain)
    : 'tech';

  let dailyFocusMinutes = 60;
  let targetHoursPerWeek = 10;
  if (answers.q8_rhythm === 'short_daily') {
    dailyFocusMinutes = 40;
    targetHoursPerWeek = 5;
  } else if (answers.q8_rhythm === 'deep_blocks') {
    dailyFocusMinutes = 90;
    targetHoursPerWeek = 14;
  } else if (answers.q8_rhythm === 'weekend_projects') {
    dailyFocusMinutes = 45;
    targetHoursPerWeek = 9;
  } else if (answers.q8_rhythm === 'flexible') {
    dailyFocusMinutes = 50;
    targetHoursPerWeek = 7;
  }

  return { careerStage, careerDomain, dailyFocusMinutes, targetHoursPerWeek };
}

export interface TailoredGuidanceSummary {
  lifeSuggestions: { title: string; detail: string; reason: string }[];
  careerSuggestions: { title: string; detail: string; reason: string }[];
}

export function buildTailoredGuidance(
  answers: OnboardingAnswers,
  lang: AppLanguage
): TailoredGuidanceSummary {
  const goalText = getQuestionLabel('q5_lifeGoal', answers.q5_lifeGoal, lang);
  const challengeText = getQuestionLabel('q7_challenge', answers.q7_challenge, lang);
  const rhythmText = getQuestionLabel('q8_rhythm', answers.q8_rhythm, lang);
  const eduText = getQuestionLabel('q1_education', answers.q1_education, lang);
  const domainText = getQuestionLabel('q2_careerInterest', answers.q2_careerInterest, lang);
  const ambitionText = getQuestionLabel('q6_ambition', answers.q6_ambition, lang);
  const styleText = getQuestionLabel('q4_learningStyle', answers.q4_learningStyle, lang);

  const lifeByGoal: Record<string, { title: string; detail: string }> = {
    calm_consistency: {
      title: 'Anchor a calm 25-minute daily start',
      detail: 'Begin one small priority task before checking social feeds, then log a brief note in your reflection journal.',
    },
    skill_mastery: {
      title: 'Pair concept study with daily recall',
      detail: 'Spend the last 10 minutes of each study session writing 3 takeaways in your own words to lock in understanding.',
    },
    clarity_purpose: {
      title: 'Run a weekly 2-option decision filter',
      detail: 'Use the Clarity Playbooks in Life Guidance to narrow down choices to 1 experiment for the next 14 days.',
    },
    health_balance: {
      title: 'Protect sleep and screen wind-down',
      detail: 'Keep a steady bedtime window and schedule a 20-minute outdoor walk between heavy study blocks.',
    },
    confidence: {
      title: 'Track small weekly wins',
      detail: 'Record completed steps and reflections each week so confidence grows from visible evidence, not guesswork.',
    },
  };

  const lifeByChallenge: Record<string, { title: string; detail: string }> = {
    direction: {
      title: 'Focus on one 30-day learning theme',
      detail: 'Pause extra side tutorials for 30 days and evaluate progress on one primary path before switching.',
    },
    distractions: {
      title: 'Physical phone boundary during study blocks',
      detail: 'Place your phone in another room or Do Not Disturb mode during your scheduled focus window.',
    },
    exam_stress: {
      title: 'Separate controllable actions from outcomes',
      detail: 'Use the Exam & Stress Control Matrix to list today’s controllable chapters and step away from peer comparison.',
    },
    practical_skills: {
      title: 'Reserve 40% of study time for building',
      detail: 'After learning a concept, build a small real example or mini-case study rather than watching another lecture.',
    },
  };

  const life1 = lifeByGoal[answers.q5_lifeGoal ?? 'calm_consistency'] ?? lifeByGoal.calm_consistency;
  const life2 = lifeByChallenge[answers.q7_challenge ?? 'direction'] ?? lifeByChallenge.direction;

  const careerByAmbition: Record<string, { title: string; detail: string }> = {
    internship_role: {
      title: 'Portfolio proof + structured outreach',
      detail: 'Build 1–2 tangible projects aligned with your chosen field, document what you solved, and prepare concise STAR stories.',
    },
    higher_study_exam: {
      title: 'Syllabus milestones + mock review notebook',
      detail: 'Break your syllabus into 30/60/90-day checkpoints and review recurring errors every weekend.',
    },
    build_venture: {
      title: 'Rapid prototype & user feedback loop',
      detail: 'Ship a small working solution to a real campus or local problem and test it with 5 real users.',
    },
    social_impact: {
      title: 'Field observation + structured policy/community writing',
      detail: 'Combine foundational coursework with volunteering or documented case notes on local community challenges.',
    },
  };

  const career1 = careerByAmbition[answers.q6_ambition ?? 'internship_role'] ?? careerByAmbition.internship_role;

  const styleAdviceMap: Record<string, string> = {
    structured: 'Follow the step-by-step Roadmap & official documentation first, checking off milestones in order.',
    hands_on: 'Jump straight into starter projects and practice platforms after a short concept overview.',
    visual: 'Start with curated YouTube walkthroughs and video courses in your preferred language, then practice.',
    reading: 'Use official documentation and structured study guides alongside quiet reflection notes.',
  };

  return {
    lifeSuggestions: [
      {
        title: life1.title,
        detail: life1.detail,
        reason: `${goalText} · ${rhythmText}`,
      },
      {
        title: life2.title,
        detail: life2.detail,
        reason: `${challengeText}`,
      },
    ],
    careerSuggestions: [
      {
        title: career1.title,
        detail: career1.detail,
        reason: `${eduText} · ${domainText} · ${ambitionText}`,
      },
      {
        title: 'Learning Plan Tailored to Your Style',
        detail: styleAdviceMap[answers.q4_learningStyle ?? 'structured'] ?? styleAdviceMap.structured,
        reason: `${styleText}`,
      },
    ],
  };
}
