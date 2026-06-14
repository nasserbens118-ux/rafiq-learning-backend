/**
 * RAFIQ BACKEND - PEDAGOGICAL AI GATEWAY
 * Intègre Gemini 2.0 Flash avec contexte curriculaire algérien (القرار الوزاري 1275).
 * Remplace le fallback hardcodé par de vraies analyses pédagogiques.
 */

const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const { analyzeError, generateAdvice, generateSheet } = require('../gemini');
const { getTaskById } = require('../curriculum');

router.use(authenticateToken);

// Fallbacks utilisés si GEMINI_API_KEY absent (dev sans clé)
const FALLBACKS = {
    analyzeError: (topic) => {
        if (topic && (topic.includes('ضرب') || topic.includes('رياضيات') || topic.includes('قسمة'))) {
            return {
                error_type: 'صعوبة الانتقال من الجمع المتكرر إلى الترميز الضربي',
                misconception: 'التلميذ لم يستوعب بعد العلاقة بين الجمع المتكرر والضرب كاختصار.',
                severity: 'متوسطة',
                teacher_tip: 'استخدم قطع النقد المحلية (10 دج، 5 دج) لتمثيل التكرار. دع التلميذ يكتشف الأنماط بشكل حسي قبل التجريد.',
                parent_tip: 'العب مع طفلك بأشياء المنزل: "لديك 3 أكياس، في كل كيس 4 حبات. كم المجموع؟" دون الضغط.',
                remediation_exercise: 'أكمل: 3 + 3 + 3 + 3 = ____ إذن 3 × 4 = ____'
            };
        }
        return {
            error_type: 'الخلط الإملائي عند السكون والوقف',
            misconception: 'التلميذ لا يطبّق قاعدة الوقف للتمييز بين التاء المربوطة والمفتوحة.',
            severity: 'متوسطة',
            teacher_tip: 'علّم قاعدة "اختبار الهاء": اطلب من التلميذ الوقف على الكلمة — إن صحّت بالهاء فهي مربوطة، وإن اختل المعنى فهي مفتوحة.',
            parent_tip: 'عند قراءة درسه بصوت عالٍ، توقّفا معاً عند كلمات التاء واسأله: "لو وقفنا هنا، كيف ننطقها؟"',
            remediation_exercise: 'صنّف الكلمات الآتية: (بنت / مدرسة / بيت / فاطمة) — تاء مربوطة أم مفتوحة؟'
        };
    }
};

// POST /ai/analyze-error
router.post('/analyze-error', async (req, res) => {
    const { student_id, task_id, incorrect_answer_text, topic } = req.body;

    if (!student_id || task_id === undefined || !incorrect_answer_text) {
        return res.status(400).json({
            success: false,
            message: 'Required: student_id, task_id, incorrect_answer_text.'
        });
    }

    try {
        // Récupérer le profil étudiant pour le LearningDNA
        let student = null;
        if (db.isInMemory()) {
            student = db.state.student_profiles.find(s => s.student_id === student_id);
        } else {
            const { rows } = await db.query('SELECT * FROM student_profiles WHERE student_id = $1', [student_id]);
            student = rows[0] || null;
        }

        // Récupérer la tâche du curriculum
        const task = getTaskById(task_id);

        const learning_dna = student ? {
            memory_score: student.memory_score,
            logic_score: student.logic_score,
            reading_speed_score: student.reading_speed_score,
            attention_score: student.attention_score,
            application_score: student.application_score
        } : {};

        let result;

        if (process.env.GEMINI_API_KEY) {
            result = await analyzeError({
                task_id,
                question_text: task?.question_text || `سؤال رقم ${task_id}`,
                correct_answer: task?.correct_option
                    ? `الخيار ${task.correct_option}: ${task[`option_${task.correct_option.toLowerCase()}`]}`
                    : 'الإجابة الصحيحة',
                student_answer: incorrect_answer_text,
                topic: topic || task?.topic || 'موضوع عام',
                subject: task?.subject || 'اللغة العربية',
                grade_level: task?.grade_level || 3,
                error_type_hint: task?.error_type_hint || '',
                cognitive_skill: task?.cognitive_skill || '',
                learning_dna
            });
        } else {
            // Fallback local si pas de clé Gemini
            result = FALLBACKS.analyzeError(topic || task?.topic);
        }

        // Mettre à jour le LearningDNA si on a le profil et un cognitive_skill identifié
        if (student && task?.cognitive_skill && result.severity) {
            const penaltyMap = { 'بسيطة': 0.01, 'متوسطة': 0.02, 'مركّبة': 0.04 };
            const penalty = penaltyMap[result.severity] || 0.02;
            const skillField = {
                memory: 'memory_score',
                logic: 'logic_score',
                reading_speed: 'reading_speed_score',
                attention: 'attention_score',
                application: 'application_score'
            }[task.cognitive_skill];

            if (skillField && db.isInMemory() && student) {
                student[skillField] = Math.max(0.1, (student[skillField] || 0.5) - penalty);
            }
        }

        res.json({
            success: true,
            task_id,
            student_id,
            ...result
        });
    } catch (e) {
        console.error('[AI] analyze-error failed:', e.message);
        // Toujours renvoyer un fallback utile même si Gemini échoue
        res.json({
            success: true,
            task_id,
            student_id,
            _fallback: true,
            ...FALLBACKS.analyzeError(topic)
        });
    }
});

// POST /ai/parent-advice
router.post('/parent-advice', async (req, res) => {
    const { student_id, language_style = 'arabic_standard' } = req.body;

    if (!student_id) {
        return res.status(400).json({ success: false, message: 'student_id is required.' });
    }

    try {
        let student = null;
        let recentErrors = [];

        if (db.isInMemory()) {
            student = db.state.student_profiles.find(s => s.student_id === student_id);
            // Construire des erreurs récentes à partir des réponses incorrectes
            const wrongAnswers = db.state.student_answers
                .filter(a => a.student_id === student_id && !a.is_correct)
                .slice(-5);
            recentErrors = wrongAnswers.map(a => ({
                topic: `سؤال رقم ${a.task_id}`,
                error_type: 'خطأ مسجّل'
            }));
        } else {
            const { rows: sRows } = await db.query('SELECT * FROM student_profiles WHERE student_id = $1', [student_id]);
            student = sRows[0] || null;
            const { rows: aRows } = await db.query(
                'SELECT * FROM student_answers WHERE student_id = $1 AND is_correct = false ORDER BY created_at DESC LIMIT 5',
                [student_id]
            );
            recentErrors = aRows.map(a => ({ topic: `سؤال رقم ${a.task_id}`, error_type: 'خطأ مسجّل' }));
        }

        let result;
        if (process.env.GEMINI_API_KEY) {
            result = await generateAdvice({
                student_profile: student,
                learning_dna: student || {},
                language_style,
                recent_errors: recentErrors
            });
        } else {
            result = {
                advice_text: language_style === 'algerian_darja'
                    ? 'ربي يبارك في ولدك! راه يتحسن مزيان. ساعده بالتكرار اللطيف وما تضغطش عليه.'
                    : 'يُلاحَظ تحسّن ملحوظ لدى طفلك. نقترح ممارسة 10 دقائق قراءة يومياً بصوت عالٍ.',
                takeaways: [
                    'التكرار اللطيف يومياً لمدة 10 دقائق',
                    'التشجيع المعنوي عند كل نجاح صغير',
                    'ربط الدرس بأمثلة من الحياة اليومية'
                ],
                encouragement: 'أنت بطل! كل خطأ هو خطوة نحو النجاح.'
            };
        }

        res.json({ success: true, student_id, ...result });
    } catch (e) {
        console.error('[AI] parent-advice failed:', e.message);
        res.status(500).json({ success: false, message: 'Failed to generate parent advice.' });
    }
});

// POST /ai/remediation-sheet
router.post('/remediation-sheet', async (req, res) => {
    const { student_id, active_subject, grade_level, topics } = req.body;

    if (!student_id || !active_subject || !grade_level) {
        return res.status(400).json({
            success: false,
            message: 'Required: student_id, active_subject, grade_level.'
        });
    }

    try {
        let students = [];
        const topicsToRemediate = topics || [];

        if (db.isInMemory()) {
            const student = db.state.student_profiles.find(s => s.student_id === student_id);
            if (student) {
                students = [{ name: student.name, error_type: 'أخطاء متنوعة' }];
            }
        }

        let result;
        if (process.env.GEMINI_API_KEY) {
            result = await generateSheet({
                active_subject,
                grade_level: parseInt(grade_level),
                topics_to_remediate: topicsToRemediate,
                students
            });
        } else {
            result = {
                title: `ورقة استدراك — ${active_subject} — السنة ${grade_level} ابتدائي`,
                pedagogical_note: 'هذه الورقة مصمّمة لمعالجة الأخطاء الشائعة في المواضيع المحددة.',
                questions: [
                    {
                        number: 1,
                        instruction: 'صنّف الكلمات الآتية',
                        exercise_text: 'ضع كلّ كلمة في الخانة المناسبة: (مدرسة / بنت / فاطمة / بيت)',
                        expected_answer: 'تاء مربوطة: مدرسة، فاطمة — تاء مفتوحة: بنت، بيت'
                    },
                    {
                        number: 2,
                        instruction: 'أكمل الجملة',
                        exercise_text: 'الجوّ _______ (جميل / جميلة / جميلاً)',
                        expected_answer: 'جميلٌ'
                    }
                ],
                encouragement_for_students: 'أنت قادر! كل تمرين هو خطوة نحو التميّز.'
            };
        }

        // Générer HTML formaté à partir du résultat
        const questionsHtml = (result.questions || []).map(q => `
            <div class="exercise">
                <p class="exercise-num">التمرين ${q.number}: <em>${q.instruction}</em></p>
                <div class="exercise-body">${q.exercise_text}</div>
                <div class="answer-space">_______________________________________________</div>
            </div>
        `).join('');

        const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <title>${result.title || 'ورقة استدراك رفيق'}</title>
    <style>
        body { font-family: 'Cairo', sans-serif; padding: 30px; background: #fafafa; color: #2D1006; direction: rtl; }
        .header { border-bottom: 3px solid #F4511E; padding-bottom: 12px; margin-bottom: 20px; }
        .header h1 { color: #F4511E; margin: 0; font-size: 1.4rem; }
        .meta { font-size: 0.8rem; color: #888; margin-top: 4px; }
        .encouragement { background: #FFF3E0; border-right: 4px solid #F4511E; padding: 10px 15px; border-radius: 6px; font-weight: bold; margin-bottom: 20px; }
        .pedagogical-note { background: #E8F5E9; border-right: 4px solid #388E3C; padding: 10px 15px; border-radius: 6px; font-size: 0.85rem; margin-bottom: 20px; }
        .exercise { background: white; border: 1px solid #eee; border-radius: 8px; padding: 15px 20px; margin-bottom: 15px; }
        .exercise-num { font-weight: bold; color: #F4511E; margin: 0 0 8px 0; }
        .exercise-body { font-size: 1rem; line-height: 1.8; }
        .answer-space { margin-top: 12px; color: #aaa; font-size: 0.85rem; }
        .footer { margin-top: 30px; text-align: center; font-size: 0.75rem; color: #bbb; }
    </style>
</head>
<body>
    <div class="header">
        <h1>📋 ${result.title || 'ورقة استدراك بيداغوجية'}</h1>
        <div class="meta">رفيق التعلّم الذكي — ${active_subject} — السنة ${grade_level} ابتدائي</div>
    </div>
    ${result.encouragement_for_students ? `<div class="encouragement">✨ ${result.encouragement_for_students}</div>` : ''}
    ${result.pedagogical_note ? `<div class="pedagogical-note">📌 ملاحظة للمعلم: ${result.pedagogical_note}</div>` : ''}
    ${questionsHtml}
    <div class="footer">منصة رفيق التعلّم الذكي — تعليم مُفرَد بالذكاء الاصطناعي 🇩🇿</div>
</body>
</html>`;

        res.json({
            success: true,
            sheet_id: `rem_sheet_${Date.now()}`,
            title: result.title,
            worksheet_html: html.replace(/\s+/g, ' ').trim(),
            questions: result.questions || []
        });
    } catch (e) {
        console.error('[AI] remediation-sheet failed:', e.message);
        res.status(500).json({ success: false, message: 'Remediation generator failed.' });
    }
});

module.exports = router;
