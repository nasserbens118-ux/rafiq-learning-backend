/**
 * RAFIQ LEARNING DATABASE SERVICE GATEWAY
 * Integrates directly with PostgreSQL or operates via a rich, full-fidelity
 * in-memory state engine designed for offline-first, dependency-free local development.
 */

const dotenv = require('dotenv');
dotenv.config();

const useInMemory = process.env.USE_IN_MEMORY_FALLBACK !== 'false';

// Real PostgreSQL connection reference placeholder
let pool = null;
if (!useInMemory) {
    try {
        const { Pool } = require('pg');
        pool = new Pool({
            connectionString: process.env.DATABASE_URL
        });
        console.log('🔌 [DATABASE] Connected to live PostgreSQL server.');
    } catch (e) {
        console.warn('⚠️ [DATABASE] Failed to load pg client. Auto-forcing in-memory telemetry state.');
    }
} else {
    console.log('🛡️ [DATABASE] Active in local developer mode with isolated high-fidelity in-memory state.');
}

// IN-MEMORY HIGH FIDELITY STATE CONSOLE
const state = {
    tenants: [
        { tenant_id: 'tenant_a', name: 'Algiers Educational Group' },
        { tenant_id: 'tenant_b', name: 'Oran Modern Schools Co' },
        { tenant_id: 'tenant_parent_111', name: 'Private Parent Sandbox A' },
        { tenant_id: 'tenant_parent_99', name: 'Private Parent Sandbox B' }
    ],
    schools: [
        { school_id: 'school_a', name: 'مدرسة النخبة الخاصة', branch_name: 'الجزائر العاصمة', tenant_id: 'tenant_a' },
        { school_id: 'school_b', name: 'مدرسة النور', branch_name: 'وهران', tenant_id: 'tenant_b' }
    ],
    user_accounts: [
        // Super Admin
        {
            id: 1,
            user_id: 'super_admin_00',
            email: 'admin@rafiq.com',
            password_hash: '$2a$12$I94DCY4FwDBCQTb1wQaY0e6v16DXqKg9uJgbLIdl8KHMpCpT0mPg6', // 'password'
            role: 'super_admin',
            full_name: 'جمال الصقر',
            school_code: null,
            is_premium_subscriber: true,
            tenant_id: 'tenant_a',
            school_id: null
        },
        // School A Admin
        {
            id: 2,
            user_id: 'school_admin_a',
            email: 'direc_a@rafiq.com',
            password_hash: '$2a$12$I94DCY4FwDBCQTb1wQaY0e6v16DXqKg9uJgbLIdl8KHMpCpT0mPg6',
            role: 'school_admin',
            full_name: 'أحمد بن شيحة',
            school_code: 'school_a',
            is_premium_subscriber: true,
            tenant_id: 'tenant_a',
            school_id: 'school_a'
        },
        // Teacher A
        {
            id: 3,
            user_id: 'teach_a',
            email: 'teacher_a@rafiq.com',
            password_hash: '$2a$12$I94DCY4FwDBCQTb1wQaY0e6v16DXqKg9uJgbLIdl8KHMpCpT0mPg6',
            role: 'teacher',
            full_name: 'الأستاذة عائشة',
            school_code: 'school_a',
            is_premium_subscriber: true,
            tenant_id: 'tenant_a',
            school_id: 'school_a'
        },
        // Parent A
        {
            id: 4,
            user_id: 'parent_001',
            email: 'parent@rafiq.com',
            password_hash: '$2a$12$I94DCY4FwDBCQTb1wQaY0e6v16DXqKg9uJgbLIdl8KHMpCpT0mPg6',
            role: 'parent',
            full_name: 'ولي الأمر ياسين',
            school_code: null,
            is_premium_subscriber: true,
            tenant_id: 'tenant_parent_111',
            school_id: null
        },
        // Student A
        {
            id: 5,
            user_id: 'student_a',
            email: 'sheima@rafiq.com',
            password_hash: '$2a$12$I94DCY4FwDBCQTb1wQaY0e6v16DXqKg9uJgbLIdl8KHMpCpT0mPg6',
            role: 'student',
            full_name: 'شيماء بوبكر',
            school_code: 'school_a',
            is_premium_subscriber: true,
            tenant_id: 'tenant_a',
            school_id: 'school_a'
        },

        // Tenant B Cross Isolations
        {
            id: 10,
            user_id: 'school_admin_b',
            email: 'direc_b@rafiq.com',
            password_hash: '$2a$12$I94DCY4FwDBCQTb1wQaY0e6v16DXqKg9uJgbLIdl8KHMpCpT0mPg6',
            role: 'school_admin',
            full_name: 'الحاج بلقاسم',
            school_code: 'school_b',
            is_premium_subscriber: true,
            tenant_id: 'tenant_b',
            school_id: 'school_b'
        }
    ],
    class_groups: [
        { class_id: 'class_a1', school_id: 'school_a', name: 'الصف الثالث ابتدائي - فوج أ', grade_level: 3, teacher_id: 'teach_a', tenant_id: 'tenant_a' },
        { class_id: 'class_a2', school_id: 'school_a', name: 'الصف الرابع ابتدائي - فوج ب', grade_level: 4, teacher_id: 'teach_a', tenant_id: 'tenant_a' },
        { class_id: 'class_b1', school_id: 'school_b', name: 'الصف الثالث ابتدائي - ب ز', grade_level: 3, teacher_id: 'teach_b', tenant_id: 'tenant_b' }
    ],
    student_profiles: [
        {
            id: 1,
            student_id: 'student_a',
            name: 'شيماء بوبكر',
            score: 480,
            level: 4,
            streak: 7,
            avatar_url: 'ic_student',
            active_subject: 'اللغة العربية',
            parent_id: 'parent_001',
            school_id: 'school_a',
            class_id: 'class_a1',
            tenant_id: 'tenant_a',
            memory_score: 0.85,
            logic_score: 0.72,
            reading_speed_score: 0.68,
            attention_score: 0.9,
            application_score: 0.81
        },
        {
            id: 2,
            student_id: 'student_b',
            name: 'عمر القواسمي',
            score: 290,
            level: 2,
            streak: 3,
            avatar_url: 'ic_student',
            active_subject: 'الرياضيات',
            parent_id: 'parent_002',
            school_id: 'school_b',
            class_id: 'class_b1',
            tenant_id: 'tenant_b',
            memory_score: 0.52,
            logic_score: 0.88,
            reading_speed_score: 0.44,
            attention_score: 0.65,
            application_score: 0.7
        }
    ],
    teacher_profiles: [
        { teacher_id: 'teach_a', full_name: 'الأستاذة عائشة', school_id: 'school_a', class_count: 2, tenant_id: 'tenant_a' }
    ],
    student_answers: [],
    learning_reports: [
        {
            id: 1,
            student_id: 'student_a',
            week_start_date: '2026-05-24',
            overall_performance: 88,
            ai_evaluation_feedback: 'شيماء متفوقة جداً في القواعد والجمل الاسمية، يوصي رفيق بزيادة التركيز على الإملاء وحرف المد التمكيني.',
            tenant_id: 'tenant_a',
            school_id: 'school_a',
            subject_breakdown: [
                { subject_name: 'اللغة العربية', lessons_completed: 6, academic_score: 92 },
                { subject_name: 'الرياضيات', lessons_completed: 4, academic_score: 84 }
            ]
        }
    ],
    remediation_plans: [],
    subscription_plans: [
        { plan_id: 'plan_parent_premium', name: 'حزمة الولي الجزائري المتميز', price_dzd: 800.0, max_students: 3, billing_period_days: 30, is_enterprise: false },
        { plan_id: 'plan_school_enterprise', name: 'مؤسسة تعليمية - رخصة ذكية متكاملة', price_dzd: 9500.0, max_students: 150, billing_period_days: 365, is_enterprise: true }
    ],
    subscriptions: [
        { subscription_id: 'sub_a', tenant_id: 'tenant_a', school_id: 'school_a', plan_id: 'plan_school_enterprise', status: 'active', starts_at: Date.now() - 518400000, expires_at: Date.now() + 31536000000 },
        { subscription_id: 'sub_b', tenant_id: 'tenant_b', school_id: 'school_b', plan_id: 'plan_school_enterprise', status: 'active', starts_at: Date.now() - 172800000, expires_at: Date.now() + 31536000000 }
    ],
    invoices: [
        { invoice_id: 'inv_101', tenant_id: 'tenant_a', plan_id: 'plan_school_enterprise', amount_dzd: 9500.0, issued_at: Date.now() - 518400000, status: 'paid' }
    ]
};

// HELPER FOR DIRECT OR MOCK DATA ACCESS INTERFACES
const db = {
    // Check mode
    isInMemory: () => useInMemory,

    // Query wrapper
    query: async (text, params) => {
        if (!useInMemory && pool) {
            return await pool.query(text, params);
        }
        throw new Error('❌ Attempted database raw query while running in fallback memory-mode configuration.');
    },

    // In-memory state direct accesses for fast responsive prototyping
    state: state
};

module.exports = db;
