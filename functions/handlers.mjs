const ALLOWED_LANGUAGES = new Set(['en', 'hi', 'ta', 'te']);
const LANGUAGE_NAMES = {
  en: 'English',
  hi: 'Hindi',
  ta: 'Tamil',
  te: 'Telugu',
};

const SAFETY_PATTERNS = [
  /\b(suicide|suicidal|kill myself|end my life|self[- ]harm|hurt myself|want to die)\b/i,
];

function getSafetyResponse(lang) {
  switch (lang) {
    case 'hi':
      return 'आप जो महसूस कर रहे हैं वह महत्वपूर्ण है। युक्तिमार्ग कोई चिकित्सीय या आपातकालीन सेवा नहीं है। कृपया Tele-MANAS (24/7 निःशुल्क हेल्पलाइन: 14416 / https://telemanas.mohfw.gov.in/) या किसी योग्य विशेषज्ञ से तुरंत संपर्क करें।';
    case 'ta':
      return 'நீங்கள் உணர்வது முக்கியமானது. யுக்திமார்க் மருத்துவ அல்லது அவசரச் சேவை அல்ல. தயவுசெய்து Tele-MANAS (24/7 இலவச எண்: 14416 / https://telemanas.mohfw.gov.in/) அல்லது தகுதியான நிபுணரைத் தொடர்பு கொள்ளவும்.';
    case 'te':
      return 'మీరు అనుభవిస్తున్న భావాలు ముఖ్యమైనవి. యుక్తిమార్గ్ వైద్య లేదా అత్యవసర సేవ కాదు. దయచేసి Tele-MANAS (24/7 ఉచిత హెల్ప్‌లైన్: 14416 / https://telemanas.mohfw.gov.in/) లేదా అర్హతగల నిపుణులను సంప్రదించండి.';
    default:
      return 'Your wellbeing matters, and you do not have to carry severe distress alone. Yuktimarg is not a clinical or crisis service. Please reach out to a qualified professional or Tele-MANAS (24/7 free support in India: 14416 / https://telemanas.mohfw.gov.in/), or your local emergency number.';
  }
}

export async function handleAiSupportRequest({
  body,
  authUser,
  apiKey = process.env.GEMINI_API_KEY,
  fetchImpl = fetch,
}) {
  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  const language = ALLOWED_LANGUAGES.has(body?.language) ? body.language : 'en';
  const topic = typeof body?.topic === 'string' ? body.topic.slice(0, 40) : 'general';

  if (!message || message.length > 1000) {
    return {
      status: 400,
      payload: { error: 'Message must be between 1 and 1000 characters.' },
    };
  }

  if (SAFETY_PATTERNS.some((re) => re.test(message))) {
    return {
      status: 200,
      payload: {
        reply: getSafetyResponse(language),
        safetyNotice: true,
      },
    };
  }

  if (!apiKey) {
    return {
      status: 503,
      payload: {
        error: 'Server-side GEMINI_API_KEY is not configured.',
      },
    };
  }

  const contextSummary = body?.context
    ? JSON.stringify({
        careerStage: body.context.careerStage,
        careerDomain: body.context.careerDomain,
        studyHabits: body.context.studyHabits,
        onboardingAnswers: body.context.onboardingAnswers,
      })
    : 'Not shared';

  const systemInstruction = [
    'You are Yuktimarg AI Support, a helpful, respectful guidance assistant.',
    `Respond in ${LANGUAGE_NAMES[language]} using clear, encouraging language.`,
    'Focus strictly on life guidance, career paths, education, skills, learning resources, and personal development.',
    'Politely redirect unrelated requests back to these focus areas.',
    'Never promise guaranteed jobs, salaries, admissions, or exam outcomes, and never give medical or psychological diagnoses.',
    `Topic: ${topic}. Authenticated: ${Boolean(authUser)}. User-approved context: ${contextSummary}`,
  ].join(' ');

  const model = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: 'user', parts: [{ text: message }] }],
      generationConfig: {
        temperature: 0.6,
        maxOutputTokens: 500,
      },
    }),
  });

  if (!response.ok) {
    return {
      status: 502,
      payload: { error: 'Upstream AI provider returned an error.' },
    };
  }

  const json = await response.json();
  const replyText =
    json?.candidates?.[0]?.content?.parts
      ?.map((p) => p?.text || '')
      .join('')
      .trim() || '';

  if (!replyText) {
    return {
      status: 502,
      payload: { error: 'Empty response from AI provider.' },
    };
  }

  return {
    status: 200,
    payload: { reply: replyText, safetyNotice: false },
  };
}

export async function handleContactRequest({ body, authUser, db }) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const subject = typeof body?.subject === 'string' ? body.subject.trim() : '';
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  if (name.length < 2 || name.length > 100) {
    return { status: 400, payload: { error: 'Name must be 2–100 characters.' } };
  }
  if (subject.length < 3 || subject.length > 140) {
    return { status: 400, payload: { error: 'Subject must be 3–140 characters.' } };
  }
  if (message.length < 10 || message.length > 2000) {
    return { status: 400, payload: { error: 'Message must be 10–2000 characters.' } };
  }

  const id = `contact_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  await db.collection('contactSubmissions').doc(id).set({
    id,
    userId: authUser?.uid || 'guest',
    senderName: name,
    subject,
    message,
    createdAt: new Date().toISOString(),
  });

  return { status: 201, payload: { ok: true, id } };
}
