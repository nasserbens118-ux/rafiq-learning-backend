/**
 * RAFIQ LEARNING - CLIENT IA PÉDAGOGIQUE
 * Utilise Pollinations AI (gratuit, sans clé API) avec fallback Gemini si clé disponible.
 * Trois fonctions principales :
 *   analyzeError()     — analyse d'erreur + conseil enseignant + conseil parent
 *   generateAdvice()   — conseil parent personnalisé (arabe standard ou darja)
 *   generateSheet()    — fiche de remédiation HTML
 */

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
const POLLINATIONS_URL = 'https://text.pollinations.ai/openai';

async function callAI(prompt) {
    // Prefer Gemini if key is configured
    if (GEMINI_API_KEY) {
        return await callGemini(prompt);
    }
    return await callPollinations(prompt);
}

async function callPollinations(prompt) {
    const response = await fetch(POLLINATIONS_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: 'openai',
            messages: [
                {
                    role: 'system',
                    content: 'أنت مساعد تربوي متخصص في المنهج الجزائري. أجب دائماً بصيغة JSON صالحة فقط بدون أي نص خارج JSON.'
                },
                { role: 'user', content: prompt }
            ],
            temperature: 0.4,
            max_tokens: 800,
            response_format: { type: 'json_object' }
        })
    });

    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Pollinations AI error ${response.status}: ${err}`);
    }

    const data = await response.json();
    const raw = data?.choices?.[0]?.message?.content;
    if (!raw) throw new Error('Pollinations returned empty content.');

    try {
        return JSON.parse(raw);
    } catch {
        const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
    }
}

async function callGemini(prompt) {
    const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
                temperature: 0.4,
                maxOutputTokens: 800,
                responseMimeType: 'application/json'
            }
        })
    });

    if (!response.ok) {
        const err = await response.text();
        throw new Error(`Gemini API error ${response.status}: ${err}`);
    }

    const data = await response.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) throw new Error('Gemini returned empty content.');

    try {
        return JSON.parse(raw);
    } catch {
        const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
    }
}

/**
 * Analyzes a student's error in the context of the Algerian curriculum.
 */
async function analyzeError(params) {
    const {
        question_text, correct_answer, student_answer,
        topic, subject, grade_level, error_type_hint, cognitive_skill,
        learning_dna = {}
    } = params;

    const dnaStr = `
- الذاكرة: ${Math.round((learning_dna.memory_score || 0.5) * 100)}%
- المنطق: ${Math.round((learning_dna.logic_score || 0.5) * 100)}%
- سرعة القراءة: ${Math.round((learning_dna.reading_speed_score || 0.5) * 100)}%
- الانتباه: ${Math.round((learning_dna.attention_score || 0.5) * 100)}%
- التطبيق: ${Math.round((learning_dna.application_score || 0.5) * 100)}%
`.trim();

    const prompt = `
أنت خبير تربوي متخصص في المنهج الجزائري للتعليم الابتدائي (القرار الوزاري 1275).
تحلّل خطأ تلميذ وتقدّم توجيهاً بيداغوجياً دقيقاً ودافئاً.

## معلومات التلميذ
- الصف الدراسي: السنة ${grade_level} ابتدائي
- المادة: ${subject}
- الموضوع: ${topic}
- بصمة التعلّم (LearningDNA):
${dnaStr}

## السؤال والإجابات
- نص السؤال: ${question_text}
- الإجابة الصحيحة: ${correct_answer}
- إجابة التلميذ الخاطئة: ${student_answer}
- نوع الخطأ المحتمل: ${error_type_hint || 'غير محدد'}
- المهارة المعرفية المختبرة: ${cognitive_skill || 'غير محدد'}

## مهمتك
قدّم تحليلاً بيداغوجياً في صيغة JSON فقط:
{
  "error_type": "نوع الخطأ المختصر",
  "misconception": "وصف دقيق للفهم الخاطئ في جملة واحدة",
  "severity": "بسيطة أو متوسطة أو مركّبة",
  "teacher_tip": "نصيحة عملية للمعلم (3-4 جمل)",
  "parent_tip": "نصيحة دافئة للوالدين (2-3 جمل)",
  "remediation_exercise": "تمرين استدراك مقترح محدد"
}`;

    return await callAI(prompt);
}

/**
 * Generates personalized parent advice based on the student's weekly profile.
 */
async function generateAdvice(params) {
    const { student_profile, learning_dna = {}, language_style = 'arabic_standard', recent_errors = [] } = params;

    const errorsStr = recent_errors.length > 0
        ? recent_errors.map(e => `- ${e.topic}: ${e.error_type}`).join('\n')
        : '- لا توجد أخطاء حديثة مسجّلة';

    const langInstruction = language_style === 'algerian_darja'
        ? 'اكتب بالدارجة الجزائرية الدافئة والمحببة.'
        : 'اكتب بالعربية الفصحى الميسّرة.';

    const weakestSkill = Object.entries({
        memory: learning_dna.memory_score || 0.5,
        logic: learning_dna.logic_score || 0.5,
        reading_speed: learning_dna.reading_speed_score || 0.5,
        attention: learning_dna.attention_score || 0.5,
        application: learning_dna.application_score || 0.5
    }).sort((a, b) => a[1] - b[1])[0][0];

    const skillNames = { memory: 'الذاكرة', logic: 'المنطق', reading_speed: 'القراءة', attention: 'الانتباه', application: 'التطبيق' };

    const prompt = `
أنت مستشار تربوي لطيف يتحدث مع والد/والدة تلميذ في المرحلة الابتدائية الجزائرية.
${langInstruction}

## معلومات التلميذ
- الاسم: ${student_profile?.name || 'التلميذ'}
- المادة الأساسية: ${student_profile?.active_subject || 'اللغة العربية'}
- السلسلة الحالية: ${student_profile?.streak || 0} أيام متتالية
- أضعف مهارة معرفية: ${skillNames[weakestSkill]}

## الأخطاء الأخيرة
${errorsStr}

قدّم رسالة دعم للوالدين في صيغة JSON فقط:
{
  "advice_text": "رسالة شخصية دافئة للوالدين (4-5 جمل)",
  "takeaways": ["نصيحة عملية 1", "نصيحة عملية 2", "نصيحة عملية 3"],
  "encouragement": "جملة تشجيعية قصيرة موجهة للطفل"
}`;

    return await callAI(prompt);
}

/**
 * Generates a remediation worksheet for a teacher.
 */
async function generateSheet(params) {
    const { active_subject, grade_level, topics_to_remediate = [], students = [] } = params;

    const topicsStr = topics_to_remediate.join('، ') || 'مواضيع متنوعة';
    const studentsStr = students.length > 0
        ? students.map(s => `${s.name} (${s.error_type})`).join('، ')
        : 'مجموعة التلاميذ';

    const prompt = `
أنت خبير مناهج جزائري تصمم أوراق استدراك بيداغوجية للتعليم الابتدائي.

## الطلب
- المادة: ${active_subject}
- الصف: السنة ${grade_level} ابتدائي
- المواضيع: ${topicsStr}
- التلاميذ المستهدفون: ${studentsStr}

أنشئ ورقة استدراك في صيغة JSON فقط:
{
  "title": "عنوان الورقة",
  "pedagogical_note": "ملاحظة بيداغوجية للمعلم (2-3 جمل)",
  "questions": [
    {
      "number": 1,
      "instruction": "التعليمة",
      "exercise_text": "نص التمرين الكامل",
      "expected_answer": "الإجابة النموذجية"
    }
  ],
  "encouragement_for_students": "جملة تشجيعية للطلاب"
}

يجب أن تحتوي الورقة على 4 تمارين متدرّجة الصعوبة بأمثلة من الحياة الجزائرية.`;

    return await callAI(prompt);
}

module.exports = { analyzeError, generateAdvice, generateSheet };
