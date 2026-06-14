/**
 * RAFIQ BACKEND - PEDAGOGICAL LEARNING ROUTER
 * Coordinates kid dashboard statistics, dynamic answer evaluations,
 * cognitive Learning DNA updates, and weekly AI generated diagnostic metrics.
 */

const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, enforceTenantIsolation } = require('../middleware/auth');
const { getTasks, getTaskById, getDailyTasks } = require('../curriculum');

function authorizeStudentResource(paramName) {
    return async (req, res, next) => {
        const studentId = paramName ? req.params[paramName] : req.body.student_id;
        if (!studentId) return next();

        try {
            let student;
            if (db.isInMemory()) {
                student = db.state.student_profiles.find(s => s.student_id === studentId);
            } else {
                const result = await db.query('SELECT * FROM student_profiles WHERE student_id = $1', [studentId]);
                student = result.rows[0];
            }

            if (!student) {
                return res.status(404).json({ success: false, message: 'Student profile not found.' });
            }

            const user = req.user;
            const allowed =
                user.role === 'super_admin' ||
                (user.role === 'student' && user.userId === student.student_id) ||
                (user.role === 'parent' && user.userId === student.parent_id) ||
                (['teacher', 'school_admin', 'admin'].includes(user.role) &&
                    user.schoolId === student.school_id &&
                    user.tenantId === student.tenant_id);

            if (!allowed) {
                return res.status(403).json({ success: false, message: 'Access to this student is forbidden.' });
            }

            req.authorizedStudent = student;
            return next();
        } catch (error) {
            return next(error);
        }
    };
}

// GET /students/:id/dashboard
router.get('/students/:id/dashboard', authenticateToken, enforceTenantIsolation, authorizeStudentResource('id'), async (req, res) => {
    const studentId = req.params.id;

    try {
        let student;
        if (db.isInMemory()) {
            student = db.state.student_profiles.find(s => s.student_id === studentId);
        } else {
            const query = 'SELECT * FROM student_profiles WHERE student_id = $1';
            const { rows } = await db.query(query, [studentId]);
            student = rows[0];
        }

        if (!student) {
            return res.status(404).json({ success: false, message: 'معذرة! لم نتمكن من العثور على ملف التلميذ هذا.' });
        }

        // Return student statistics and cognitive weights
        res.json({
            student_id: student.student_id,
            score: student.score,
            level: student.level,
            streak: student.streak,
            memory_score: student.memory_score,
            logic_score: student.logic_score,
            reading_speed_score: student.reading_speed_score,
            attention_score: student.attention_score,
            application_score: student.application_score,
            active_subject: student.active_subject || 'اللغة العربية'
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: 'Failed to access student stats.' });
    }
});

// POST /answers
router.post('/answers', authenticateToken, authorizeStudentResource(), async (req, res) => {
    const { student_id, task_id, is_correct, time_spent_seconds, user_selection } = req.body;

    if (!student_id || task_id === undefined || is_correct === undefined) {
        return res.status(400).json({ success: false, message: 'Required fields: student_id, task_id, and is_correct.' });
    }

    try {
        let student;
        if (db.isInMemory()) {
            student = db.state.student_profiles.find(s => s.student_id === student_id);
        } else {
            const { rows } = await db.query('SELECT * FROM student_profiles WHERE student_id = $1', [student_id]);
            student = rows[0];
        }

        if (!student) {
            return res.status(404).json({ success: false, message: 'Student profile not found.' });
        }

        // Perform score and streak calculation increments
        let scoreIncrement = is_correct ? 15 : 2;
        let streakDelta = is_correct ? 1 : -student.streak; // Retain streak or zero out
        let updatedScore = student.score + scoreIncrement;
        let updatedStreak = student.streak + streakDelta;
        if (updatedStreak < 0) updatedStreak = 0;

        let levelUp = false;
        let updatedLevel = student.level;
        // Basic 200pt per level progression logic
        if (updatedScore >= updatedLevel * 200) {
            updatedLevel += 1;
            levelUp = true;
        }

        // Micro adjustments inside Learning DNA based on response correctness
        let memoryScore = student.memory_score;
        let logicScore = student.logic_score;
        if (is_correct) {
            memoryScore = Math.min(1.0, memoryScore + 0.005);
            logicScore = Math.min(1.0, logicScore + 0.004);
        } else {
            memoryScore = Math.max(0.1, memoryScore - 0.002);
            logicScore = Math.max(0.1, logicScore - 0.003);
        }

        // Direct DB mutations
        if (db.isInMemory()) {
            student.score = updatedScore;
            student.streak = updatedStreak;
            student.level = updatedLevel;
            student.memory_score = memoryScore;
            student.logic_score = logicScore;

            db.state.student_answers.push({
                answer_id: db.state.student_answers.length + 1,
                student_id: student_id,
                task_id: task_id,
                is_correct: is_correct,
                time_spent_seconds: time_spent_seconds || 15,
                user_selection: user_selection || 'غير محدد',
                tenant_id: student.tenant_id,
                created_at: new Date()
            });
        } else {
            await db.query(
                `UPDATE student_profiles 
                 SET score = $1, streak = $2, level = $3, memory_score = $4, logic_score = $5 
                 WHERE student_id = $6`,
                [updatedScore, updatedStreak, updatedLevel, memoryScore, logicScore, student_id]
            );

            await db.query(
                `INSERT INTO student_answers (student_id, task_id, is_correct, time_spent_seconds, user_selection, tenant_id)
                 VALUES ($1, $2, $3, $4, $5, $6)`,
                [student_id, task_id, is_correct, time_spent_seconds || 15, user_selection || 'غير محدد', student.tenant_id]
            );
        }

        const standardFeedbackAr = is_correct 
            ? "رائع! إجابتك صحيحة، رفيق فخور بمستواك الفريد!" 
            : "محاولة عظيمة! تذكر مراجعتنا البسيطة، التعلم يأتي من التكرار ذي اللمعان!";

        res.json({
            updated_score: updatedScore,
            streak: updatedStreak,
            level_up: levelUp,
            feedback: standardFeedbackAr
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: 'Database failure registering child answer.' });
    }
});

// POST /learning-dna/update
router.post('/learning-dna/update', authenticateToken, enforceTenantIsolation, authorizeStudentResource(), async (req, res) => {
    const { student_id, memory_score, logic_score, reading_speed_score, attention_score, application_score } = req.body;

    if (!student_id) {
        return res.status(400).json({ success: false, message: 'student_id is required.' });
    }

    try {
        let student;
        if (db.isInMemory()) {
            student = db.state.student_profiles.find(s => s.student_id === student_id);
            if (student) {
                student.memory_score = parseFloat(memory_score ?? student.memory_score);
                student.logic_score = parseFloat(logic_score ?? student.logic_score);
                student.reading_speed_score = parseFloat(reading_speed_score ?? student.reading_speed_score);
                student.attention_score = parseFloat(attention_score ?? student.attention_score);
                student.application_score = parseFloat(application_score ?? student.application_score);
            }
        } else {
            const fetchRes = await db.query('SELECT * FROM student_profiles WHERE student_id = $1', [student_id]);
            student = fetchRes.rows[0];
            if (student) {
                await db.query(
                    `UPDATE student_profiles 
                     SET memory_score = COALESCE($1, memory_score), 
                         logic_score = COALESCE($2, logic_score), 
                         reading_speed_score = COALESCE($3, reading_speed_score), 
                         attention_score = COALESCE($4, attention_score), 
                         application_score = COALESCE($5, application_score)
                     WHERE student_id = $6`,
                    [memory_score, logic_score, reading_speed_score, attention_score, application_score, student_id]
                );
            }
        }

        if (!student) {
            return res.status(404).json({ success: false, message: 'Trainee student not found.' });
        }

        res.json({
            success: true,
            message: "تم تحديث مخطط الذكاء البيداغوجي (Rafiq Learning DNA) بنجاح فائق.",
            updated_dna: {
                memory_score: parseFloat(memory_score ?? student.memory_score),
                logic_score: parseFloat(logic_score ?? student.logic_score),
                reading_speed_score: parseFloat(reading_speed_score ?? student.reading_speed_score),
                attention_score: parseFloat(attention_score ?? student.attention_score),
                application_score: parseFloat(application_score ?? student.application_score)
            }
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: 'FAILED: Unable to overwrite student learning indices.' });
    }
});

// GET /reports/weekly/:studentId
router.get('/reports/weekly/:studentId', authenticateToken, enforceTenantIsolation, authorizeStudentResource('studentId'), async (req, res) => {
    const studentId = req.params.studentId;

    try {
        let report;
        if (db.isInMemory()) {
            report = db.state.learning_reports.find(r => r.student_id === studentId);
        } else {
            const query = 'SELECT * FROM learning_reports WHERE student_id = $1 ORDER BY id DESC LIMIT 1';
            const { rows } = await db.query(query, [studentId]);
            report = rows[0];

            if (report) {
                const subQuery = 'SELECT * FROM subject_breakdowns WHERE report_id = $1';
                const subRows = await db.query(subQuery, [report.id]);
                report.subject_breakdown = subRows.rows.map(s => ({
                    subject_name: s.subject_name,
                    lessons_completed: s.lessons_completed,
                    academic_score: s.academic_score
                }));
            }
        }

        if (!report) {
            // Lazy build standard report if mock doesn't exist
            return res.json({
                student_id: studentId,
                week_start_date: '2026-05-24',
                overall_performance: 82,
                ai_evaluation_feedback: 'تظهر اللوحات البيانية استيعاباً قوياً للمفردات الأساسية. يرجى التركيز على دروس النحو والصيانة الإملائية في الإجازة القادمة.',
                subject_breakdown: [
                    { subject_name: 'اللغة العربية', lessons_completed: 3, academic_score: 85 },
                    { subject_name: 'الرياضيات', lessons_completed: 2, academic_score: 80 }
                ]
            });
        }

        res.json({
            student_id: report.student_id,
            week_start_date: report.week_start_date,
            overall_performance: report.overall_performance,
            ai_evaluation_feedback: report.ai_evaluation_feedback,
            subject_breakdown: report.subject_breakdown
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: 'Unable to access weekly digests.' });
    }
});

// =========================================================
// GET /tasks — Banque de questions curriculaires
// =========================================================

// GET /tasks?subject=اللغة العربية&grade_level=3&topic=التاء
router.get('/tasks', authenticateToken, (req, res) => {
    const { subject, grade_level, topic, cognitive_skill } = req.query;
    const tasks = getTasks({ subject, grade_level, topic, cognitive_skill });
    res.json({ success: true, count: tasks.length, tasks });
});

// GET /tasks/:id
router.get('/tasks/:id', authenticateToken, (req, res) => {
    const task = getTaskById(req.params.id);
    if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
    res.json({ success: true, task });
});

// GET /tasks/daily/:studentId — tâches du jour adaptées au profil LearningDNA
router.get('/tasks/daily/:studentId', authenticateToken, authorizeStudentResource('studentId'), async (req, res) => {
    const studentId = req.params.studentId;
    const { count = 5 } = req.query;

    try {
        let student;
        if (db.isInMemory()) {
            student = db.state.student_profiles.find(s => s.student_id === studentId);
        } else {
            const { rows } = await db.query('SELECT * FROM student_profiles WHERE student_id = $1', [studentId]);
            student = rows[0];
        }

        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found.' });
        }

        const learningDna = {
            memory_score: student.memory_score || 0.5,
            logic_score: student.logic_score || 0.5,
            reading_speed_score: student.reading_speed_score || 0.5,
            attention_score: student.attention_score || 0.5,
            application_score: student.application_score || 0.5
        };

        const subject = student.active_subject || 'اللغة العربية';
        const gradeLevel = student.level || 3;

        // Map student level (1-10) to grade (1-5)
        const grade = Math.min(5, Math.max(1, Math.ceil(gradeLevel / 2)));
        const tasks = getDailyTasks(grade, subject, learningDna, parseInt(count));

        // Identify weakest skill for transparency
        const skillNames = {
            memory: 'الذاكرة', logic: 'المنطق',
            reading_speed: 'القراءة', attention: 'الانتباه', application: 'التطبيق'
        };
        const weakestSkill = Object.entries(learningDna).sort((a, b) => a[1] - b[1])[0][0]
            .replace('_score', '');

        res.json({
            success: true,
            student_id: studentId,
            grade_applied: grade,
            subject,
            focus_skill: skillNames[weakestSkill] || weakestSkill,
            count: tasks.length,
            tasks
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: 'Failed to generate daily tasks.' });
    }
});

module.exports = router;
