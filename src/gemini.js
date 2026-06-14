/**
 * RAFIQ LEARNING - CLIENT GEMINI PÉDAGOGIQUE
 * Appels à l'API Gemini avec prompts contextualisés au curriculum algérien.
 * Trois fonctions principales :
 *   analyzeError()     — analyse d'erreur + conseil enseignant + conseil parent
 *   generateAdvice()   — conseil parent personnalisé (arabe standard ou darja)
 *   generateSheet()    — fiche de remédiation HTML
 */

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

async function callGemini(prompt) {
    if (!GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is not configured.');
    }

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
        // If Gemini wraps in markdown code blocks, strip them
        const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleaned);
    }
}

/**
 * Analyzes a student's error in the context of the Algerian curriculum.
 *
 * @param {Object} params
 * @param {number}  params.task_id
 * @param {string}  params.question_text
 * @param {string}  params.correct_answer
 * @param {string}  params.student_answer
 * @param {string}  params.topic
 * @param {string}  params.subject
 * @param {number}  params.grade_level
 * @param {string}  params.error_type_hint  — from curriculum.js
 * @param {string}  params.cognitive_skill  — from curriculum.js
 * @param {Object}  params.learning_dna     — { memory_score, logic_score, reading_speed_score, attention_score, application_score }
 * @returns {Object} { error_type, misconception, severity, teacher_tip, parent_tip, remediation_exercise }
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
- نوع الخطأ المحتمل (تلميح من المنهج): ${error_type_hint || 'غير محدد'}
- المهارة المعرفية المختبرة: ${cognitive_skill || 'غير محدد'}

## مهمتك
قدّم تحليلاً بيداغوجياً دقيقاً في صيغة JSON فقط، بدون أي نص خارج JSON.

يجب أن يحتوي الـ JSON على الحقول التالية بالعربية:
{
  "error_type": "نوع الخطأ المختصر (مثال: تسرع في القراءة / ضعف مفاهيمي / نسيان / قلة انتباه / خلط بين مفهومين)",
  "misconception": "وصف دقيق للفهم الخاطئ لدى التلميذ في جملة واحدة أو جملتين",
  "severity": "بسيطة أو متوسطة أو مركّبة",
  "teacher_tip": "نصيحة عملية للمعلم: كيف يعالج هذا الخطأ داخل القسم؟ (3-4 جمل مباشرة وقابلة للتطبيق)",
  "parent_tip": "نصيحة دافئة وبسيطة للوالدين: كيف يدعمون طفلهم في البيت؟ (2-3 جمل بدون مصطلحات تقنية)",
  "remediation_exercise": "تمرين استدراك مقترح محدد ومرتبط بالموضوع (جملة أو جملتان)"
}

تأكّد أن النصائح:
1. مناسبة لعمر التلميذ ومستواه الدراسي
2. مرتبطة بالسياق الجزائري (لغة، مثال، مرجع محلي)
3. إيجابية ومشجّعة — الخطأ فرصة للتعلم
4. قابلة للتطبيق فوراً
`;

    return await callGemini(prompt);
}

/**
 * Generates personalized parent advice based on the student's weekly profile.
 *
 * @param {Object} params
 * @param {Object}  params.student_profile  — { name, level, streak, active_subject, ... }
 * @param {Object}  params.learning_dna
 * @param {string}  params.language_style   — 'arabic_standard' | 'algerian_darja'
 * @param {Array}   params.recent_errors    — list of recent { topic, error_type } objects
 * @returns {Object} { advice_text, takeaways, encouragement }
 */
async function generateAdvice(params) {
    const { student_profile, learning_dna = {}, language_style = 'arabic_standard', recent_errors = [] } = params;

    const errorsStr = recent_errors.length > 0
        ? recent_errors.map(e => `- ${e.topic}: ${e.error_type}`).join('\n')
        : '- لا توجد أخطاء حديثة مسجّلة';

    const langInstruction = language_style === 'algerian_darja'
        ? 'اكتب بالدارجة الجزائرية الدافئة والمحببة، مع الحفاظ على الوضوح.'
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
- أضعف مهارة معرفية الآن: ${skillNames[weakestSkill]}

## الأخطاء الأخيرة
${errorsStr}

## مهمتك
قدّم رسالة دعم للوالدين في صيغة JSON فقط:
{
  "advice_text": "رسالة شخصية دافئة للوالدين (4-5 جمل) تشرح وضع الطفل وتقترح دعماً عملياً",
  "takeaways": ["نصيحة عملية 1", "نصيحة عملية 2", "نصيحة عملية 3"],
  "encouragement": "جملة تشجيعية قصيرة وجميلة موجهة للطفل يمكن للوالد قراءتها له"
}
`;

    return await callGemini(prompt);
}

/**
 * Generates an HTML remediation worksheet for a teacher.
 *
 * @param {Object} params
 * @param {string}  params.active_subject
 * @param {number}  params.grade_level
 * @param {Array}   params.topics_to_remediate  — list of topic strings
 * @param {Array}   params.students             — list of { name, error_type } objects
 * @returns {Object} { sheet_id, title, worksheet_html, questions }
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
- المواضيع المطلوبة: ${topicsStr}
- التلاميذ المستهدفون: ${studentsStr}

## مهمتك
أنشئ ورقة استدراك بيداغوجية في صيغة JSON فقط:
{
  "title": "عنوان الورقة",
  "pedagogical_note": "ملاحظة بيداغوجية للمعلم (2-3 جمل توضح الهدف من الورقة)",
  "questions": [
    {
      "number": 1,
      "instruction": "التعليمة",
      "exercise_text": "نص التمرين الكامل مع فراغات أو أسئلة",
      "expected_answer": "الإجابة النموذجية"
    }
  ],
  "encouragement_for_students": "جملة تشجيعية لكتابتها أعلى الورقة"
}

يجب أن تحتوي الورقة على 4 تمارين متدرّجة الصعوبة.
تأكّد أن التمارين مرتبطة مباشرة بالأخطاء الشائعة في المواضيع المذكورة.
استخدم أمثلة من الحياة اليومية الجزائرية.
`;

    return await callGemini(prompt);
}

module.exports = { analyzeError, generateAdvice, generateSheet };
