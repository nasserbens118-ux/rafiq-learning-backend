/**
 * RAFIQ BACKEND - AUTHENTICATION ROUTER
 * Handles enrollment, authentication credentials, dynamic onboarding, 
 * and session validation.
 */

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../db');
const { authenticateToken, requireRoles, getJwtSecret } = require('../middleware/auth');

// POST /auth/login
router.post('/login', async (req, res) => {
    const { email, password_hash } = req.body;

    if (!email || !password_hash) {
        return res.status(400).json({ success: false, message: 'Email and password hash are required.' });
    }

    try {
        let user;
        if (db.isInMemory()) {
            user = db.state.user_accounts.find(u => u.email.toLowerCase() === email.toLowerCase());
        } else {
            const query = 'SELECT * FROM user_accounts WHERE LOWER(email) = $1';
            const { rows } = await db.query(query, [email.toLowerCase()]);
            user = rows[0];
        }

        if (!user) {
            return res.status(401).json({ success: false, message: 'المائل غير صحيح أو الحساب غير موجود.' });
        }

        // Validate password hash (accept text or compare directly in mock developer mode)
        const matched = await bcrypt.compare(password_hash, user.password_hash).catch(() => false);
        if (!matched) {
            return res.status(401).json({ success: false, message: 'كلمة المرور خاطئة. حاول مرة أخرى.' });
        }

        // Sign token
        const tokenPayload = {
            userId: user.user_id,
            email: user.email,
            role: user.role,
            fullName: user.full_name,
            tenantId: user.tenant_id,
            schoolId: user.school_id,
            schoolCode: user.school_code
        };
        const token = jwt.sign(tokenPayload, getJwtSecret(), { expiresIn: '7d' });

        res.json({
            success: true,
            token: token,
            user_session: {
                id: user.id,
                user_id: user.user_id,
                email: user.email,
                role: user.role,
                full_name: user.full_name,
                linked_student_name: user.linked_student_name || null,
                school_code: user.school_code || null,
                is_premium_subscriber: user.is_premium_subscriber || false,
                tenant_id: user.tenant_id,
                school_id: user.school_id
            }
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: 'Internal Server Error during authention.' });
    }
});

// POST /auth/register-parent
router.post('/register-parent', async (req, res) => {
    const { full_name, email, password_hash } = req.body;

    if (!full_name || !email || !password_hash) {
        return res.status(400).json({ success: false, message: 'Please provide full_name, email, and password.' });
    }

    try {
        // Enforce uniqueness checkers
        const mockTenantId = `tenant_parent_${Math.floor(100 + Math.random() * 900)}`;
        const generatedUserId = `parent_user_${Date.now()}`;

        const hashedPassword = await bcrypt.hash(password_hash, 12);
        const newUserAccount = {
            id: db.state.user_accounts.length + 100,
            user_id: generatedUserId,
            email: email,
            password_hash: hashedPassword,
            role: 'parent',
            full_name: full_name,
            school_code: null,
            is_premium_subscriber: false,
            tenant_id: mockTenantId,
            school_id: null
        };

        if (db.isInMemory()) {
            // Check existing
            const exists = db.state.user_accounts.some(u => u.email.toLowerCase() === email.toLowerCase());
            if (exists) {
                return res.status(400).json({ success: false, message: 'هذا البريد الإلكتروني مسجل مسبقاً.' });
            }
            db.state.user_accounts.push(newUserAccount);
            db.state.tenants.push({ tenant_id: mockTenantId, name: `Premium Family Space for ${full_name}` });
        } else {
            const checkQuery = 'SELECT * FROM user_accounts WHERE LOWER(email) = $1';
            const { rows } = await db.query(checkQuery, [email.toLowerCase()]);
            if (rows.length > 0) {
                return res.status(400).json({ success: false, message: 'هذا البريد الإلكتروني مسجل مسبقاً.' });
            }

            // Create Tenant first
            await db.query('INSERT INTO tenants (tenant_id, name) VALUES ($1, $2)', [mockTenantId, `Family ${full_name}`]);
            
            // Insert user
            const insertQuery = `
                INSERT INTO user_accounts (user_id, email, password_hash, role, full_name, tenant_id)
                VALUES ($1, $2, $3, $4, $5, $6) RETURNING id
            `;
            const result = await db.query(insertQuery, [generatedUserId, email, hashedPassword, 'parent', full_name, mockTenantId]);
            newUserAccount.id = result.rows[0].id;
        }

        const tokenPayload = {
            userId: newUserAccount.user_id,
            email: newUserAccount.email,
            role: newUserAccount.role,
            fullName: newUserAccount.full_name,
            tenantId: newUserAccount.tenant_id,
            schoolId: null
        };
        const token = jwt.sign(tokenPayload, getJwtSecret(), { expiresIn: '7d' });

        res.status(201).json({
            success: true,
            token: token,
            user_session: {
                id: newUserAccount.id,
                user_id: newUserAccount.user_id,
                email: newUserAccount.email,
                role: newUserAccount.role,
                full_name: newUserAccount.full_name,
                linked_student_name: null,
                school_code: null,
                is_premium_subscriber: newUserAccount.is_premium_subscriber,
                tenant_id: newUserAccount.tenant_id,
                school_id: null
            }
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: 'Registration failed.' });
    }
});

// POST /auth/create-child
router.post('/create-child', authenticateToken, requireRoles('parent'), async (req, res) => {
    const { name, level, parent_id } = req.body;

    if (!name || !level || !parent_id) {
        return res.status(400).json({ success: false, message: 'Missing child parameter information.' });
    }

    try {
        if (parent_id !== req.user.userId) {
            return res.status(403).json({ success: false, message: 'A parent can only create a child in their own account.' });
        }
        const generatedStudentId = `student_${Math.floor(1000 + Math.random() * 9000)}`;
        const childTenantId = req.user.tenantId; // Adopt parent's tenantId for security
        const childPasswordHash = await bcrypt.hash(`Rafiq-${generatedStudentId}`, 12);

        const studentProfileDto = {
            id: db.state.student_profiles.length + 500,
            student_id: generatedStudentId,
            name: name,
            score: 0,
            level: parseInt(level),
            streak: 0,
            avatar_url: 'ic_student',
            active_subject: 'اللغة العربية',
            parent_id: parent_id,
            school_id: req.user.schoolId || 'school_a', // Default school partition
            class_id: null,
            tenant_id: childTenantId,
            memory_score: 0.5,
            logic_score: 0.5,
            reading_speed_score: 0.5,
            attention_score: 0.5,
            application_score: 0.5
        };

        // Create secondary credentials for standard child login if wanted
        const childUserObj = {
            id: db.state.user_accounts.length + 600,
            user_id: generatedStudentId,
            email: `${generatedStudentId}@rafiq-kids.dz`,
            password_hash: childPasswordHash,
            role: 'student',
            full_name: name,
            school_code: 'school_a',
            is_premium_subscriber: true,
            tenant_id: childTenantId,
            school_id: 'school_a'
        };

        if (db.isInMemory()) {
            db.state.student_profiles.push(studentProfileDto);
            db.state.user_accounts.push(childUserObj);
        } else {
            // First create standard kids account
            await db.query(
                `INSERT INTO user_accounts (user_id, email, password_hash, role, full_name, tenant_id, school_id)
                 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
                [generatedStudentId, childUserObj.email, childPasswordHash, 'student', name, childTenantId, 'school_a']
            );

            // Add student profiles references
            const insertStudentQuery = `
                INSERT INTO student_profiles (student_id, name, level, parent_id, school_id, tenant_id)
                VALUES ($1, $2, $3, $4, $5, $6) RETURNING id
            `;
            const result = await db.query(insertStudentQuery, [
                generatedStudentId,
                name,
                level,
                parent_id,
                'school_a',
                childTenantId
            ]);
            studentProfileDto.id = result.rows[0].id;
        }

        res.status(201).json({
            success: true,
            student_profile: studentProfileDto
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: 'Child registration failed.' });
    }
});

// POST /auth/register-teacher
router.post('/register-teacher', async (req, res) => {
    const { full_name, email, password_hash, school_code } = req.body;

    if (!full_name || !email || !password_hash || !school_code) {
        return res.status(400).json({ success: false, message: 'Missing parameters. Ensure full name, email, password, and code are defined.' });
    }

    try {
        const generatedTeacherId = `teacher_${Date.now()}`;
        
        // Find tenant and school linked to this code
        let school;
        if (db.isInMemory()) {
            school = db.state.schools.find(s => s.school_id === school_code);
        } else {
            const { rows } = await db.query('SELECT * FROM schools WHERE school_id = $1', [school_code]);
            school = rows[0];
        }

        if (!school) {
            return res.status(400).json({ success: false, message: 'معذرة! رمز المدرسة هذا غير صحيح أو غير مسجل في الكبائن.' });
        }

        const tenantId = school.tenant_id;

        const hashedPassword = await bcrypt.hash(password_hash, 12);
        const newTeacherUser = {
            id: db.state.user_accounts.length + 300,
            user_id: generatedTeacherId,
            email: email,
            password_hash: hashedPassword,
            role: 'teacher',
            full_name: full_name,
            school_code: school_code,
            is_premium_subscriber: true,
            tenant_id: tenantId,
            school_id: school_code
        };

        const teacherProfileDto = {
            teacher_id: generatedTeacherId,
            user_id: email,
            full_name: full_name,
            school_id: school_code,
            class_count: 0,
            tenant_id: tenantId
        };

        if (db.isInMemory()) {
            db.state.user_accounts.push(newTeacherUser);
            db.state.teacher_profiles.push(teacherProfileDto);
        } else {
            await db.query(
                `INSERT INTO user_accounts (user_id, email, password_hash, role, full_name, school_code, is_premium_subscriber, tenant_id, school_id)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
                [generatedTeacherId, email, hashedPassword, 'teacher', full_name, school_code, true, tenantId, school_code]
            );

            await db.query(
                `INSERT INTO teacher_profiles (teacher_id, full_name, school_id, tenant_id)
                 VALUES ($1, $2, $3, $4)`,
                [generatedTeacherId, full_name, school_code, tenantId]
            );
        }

        const tokenPayload = {
            userId: generatedTeacherId,
            email: email,
            role: 'teacher',
            fullName: full_name,
            tenantId: tenantId,
            schoolId: school_code
        };
        const token = jwt.sign(tokenPayload, getJwtSecret(), { expiresIn: '7d' });

        res.status(201).json({
            success: true,
            token: token,
            teacher_profile: teacherProfileDto
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: 'Teacher registration failed.' });
    }
});

// POST /auth/logout
router.post('/logout', authenticateToken, (req, res) => {
    res.json({
        success: true,
        message: 'تم تسجيل الخروج من منصة رفيق بنجاح.'
    });
});

// GET /auth/session
router.get('/session', authenticateToken, async (req, res) => {
    try {
        let user;
        if (db.isInMemory()) {
            user = db.state.user_accounts.find(u => u.user_id === req.user.userId);
        } else {
            const { rows } = await db.query('SELECT * FROM user_accounts WHERE user_id = $1', [req.user.userId]);
            user = rows[0];
        }

        if (!user) {
            return res.status(404).json({ success: false, message: 'Session user not found.' });
        }

        // Resolve linked student name for parents
        let linkedStudentName = null;
        if (user.role === 'parent') {
            if (db.isInMemory()) {
                const child = db.state.student_profiles.find(s => s.parent_id === user.user_id);
                linkedStudentName = child?.name || null;
            } else {
                const { rows: childRows } = await db.query(
                    'SELECT name FROM student_profiles WHERE parent_id = $1 LIMIT 1',
                    [user.user_id]
                );
                linkedStudentName = childRows[0]?.name || null;
            }
        }

        res.json({
            user_account: {
                id: user.id,
                user_id: user.user_id,
                email: user.email,
                role: user.role,
                full_name: user.full_name,
                linked_student_name: linkedStudentName,
                school_code: user.school_code || null,
                is_premium_subscriber: user.is_premium_subscriber || false,
                tenant_id: user.tenant_id,
                school_id: user.school_id
            },
            token: req.headers.authorization.substring('Bearer '.length),
            role: user.role
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ success: false, message: 'Failed to fetch session.' });
    }
});

module.exports = router;
