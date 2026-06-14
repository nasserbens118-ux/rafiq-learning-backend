-- =========================================================================
-- RAFIQ LEARNING ENTERPRISE SAAS - DATABASE SCHEMA (POSTGRESQL)
-- Clean relational architecture with strict multi-tenant isolate keys.
-- =========================================================================

-- Enable UUID generation if desired for robust globally unique keys
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. TENANTS TABLE (Workspace & Billing isolation partition)
CREATE TABLE tenants (
    tenant_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. SCHOOLS TABLE (B2B educational campuses)
CREATE TABLE schools (
    school_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    branch_name VARCHAR(100),
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. USER ACCOUNTS TABLE (The central dynamic authentication record)
CREATE TABLE user_accounts (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL CHECK (role IN ('super_admin', 'school_admin', 'teacher', 'parent', 'student')),
    full_name VARCHAR(150) NOT NULL,
    school_code VARCHAR(50) REFERENCES schools(school_id) ON DELETE SET NULL,
    is_premium_subscriber BOOLEAN DEFAULT FALSE,
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id) ON DELETE CASCADE,
    school_id VARCHAR(50) REFERENCES schools(school_id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. CLASS GROUPS TABLE (Grade levels & student sets assigned to instructors)
CREATE TABLE class_groups (
    class_id VARCHAR(50) PRIMARY KEY,
    school_id VARCHAR(50) NOT NULL REFERENCES schools(school_id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    grade_level INT NOT NULL,
    teacher_id VARCHAR(50) REFERENCES user_accounts(user_id) ON DELETE SET NULL,
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id) ON DELETE CASCADE
);

-- 5. STUDENT PROFILES TABLE (Core pedagogical record representing learning metrics)
CREATE TABLE student_profiles (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(50) UNIQUE NOT NULL REFERENCES user_accounts(user_id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    score INT DEFAULT 0,
    level INT DEFAULT 1,
    streak INT DEFAULT 0,
    avatar_url VARCHAR(255) DEFAULT 'ic_student',
    active_subject VARCHAR(100) DEFAULT 'اللغة العربية',
    parent_id VARCHAR(50) REFERENCES user_accounts(user_id) ON DELETE SET NULL,
    school_id VARCHAR(50) REFERENCES schools(school_id) ON DELETE SET NULL,
    class_id VARCHAR(50) REFERENCES class_groups(class_id) ON DELETE SET NULL,
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id) ON DELETE CASCADE,
    -- Pedagogical Learning DNA cognitive skill indices [0.0 to 1.0]
    memory_score REAL DEFAULT 0.5,
    logic_score REAL DEFAULT 0.5,
    reading_speed_score REAL DEFAULT 0.5,
    attention_score REAL DEFAULT 0.5,
    application_score REAL DEFAULT 0.5,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. TEACHER PROFILES TABLE (Associated with school administration and counts)
CREATE TABLE teacher_profiles (
    teacher_id VARCHAR(50) PRIMARY KEY REFERENCES user_accounts(user_id) ON DELETE CASCADE,
    full_name VARCHAR(150) NOT NULL,
    school_id VARCHAR(50) NOT NULL REFERENCES schools(school_id) ON DELETE CASCADE,
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id) ON DELETE CASCADE,
    class_count INT DEFAULT 0
);

-- 7. STUDENT ANSWERS TABLE (Granular answer logging for error diagnostic)
CREATE TABLE student_answers (
    answer_id SERIAL PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL REFERENCES student_profiles(student_id) ON DELETE CASCADE,
    task_id INT NOT NULL,
    is_correct BOOLEAN NOT NULL,
    time_spent_seconds INT NOT NULL,
    user_selection TEXT NOT NULL,
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. WEEKLY REPORTS TABLE (Aggregated multi-module analytical summaries)
CREATE TABLE learning_reports (
    id SERIAL PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL REFERENCES student_profiles(student_id) ON DELETE CASCADE,
    week_start_date VARCHAR(30) NOT NULL,
    overall_performance INT DEFAULT 0,
    ai_evaluation_feedback TEXT,
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id) ON DELETE CASCADE,
    school_id VARCHAR(50) REFERENCES schools(school_id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. SUBJECT BREAKDOWNS TABLE (Specific marks logged inside weekly reports)
CREATE TABLE subject_breakdowns (
    id SERIAL PRIMARY KEY,
    report_id INT NOT NULL REFERENCES learning_reports(id) ON DELETE CASCADE,
    subject_name VARCHAR(100) NOT NULL,
    lessons_completed INT DEFAULT 0,
    academic_score INT DEFAULT 0
);

-- 10. REMEDIATION PLANS TABLE (Instructors' active intervention resources)
CREATE TABLE remediation_plans (
    remediation_plan_id VARCHAR(50) PRIMARY KEY,
    class_id VARCHAR(50) NOT NULL REFERENCES class_groups(class_id) ON DELETE CASCADE,
    topic VARCHAR(150) NOT NULL,
    severity_level VARCHAR(30) NOT NULL,
    title VARCHAR(200) NOT NULL,
    ai_instructions TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. REMEDIATION QUESTIONS TABLE (Exercises within an intervention plan)
CREATE TABLE remediation_questions (
    id SERIAL PRIMARY KEY,
    remediation_plan_id VARCHAR(50) NOT NULL REFERENCES remediation_plans(remediation_plan_id) ON DELETE CASCADE,
    exercise_text TEXT NOT NULL
);

-- 12. SUBSCRIPTION PLANS TABLE (Available system packages)
CREATE TABLE subscription_plans (
    plan_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price_dzd DOUBLE PRECISION NOT NULL,
    max_students INT NOT NULL,
    billing_period_days INT NOT NULL,
    is_enterprise BOOLEAN DEFAULT FALSE
);

-- 13. ACTIVE SUBSCRIPTIONS TABLE (Active operational licenses)
CREATE TABLE subscriptions (
    subscription_id VARCHAR(50) PRIMARY KEY,
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id) ON DELETE CASCADE,
    school_id VARCHAR(50) REFERENCES schools(school_id) ON DELETE SET NULL,
    plan_id VARCHAR(50) NOT NULL REFERENCES subscription_plans(plan_id),
    status VARCHAR(30) NOT NULL DEFAULT 'active',
    starts_at TIMESTAMP WITH TIME ZONE NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 14. INVOICES TABLE (Billing logs for historical invoice lookups)
CREATE TABLE invoices (
    invoice_id VARCHAR(50) PRIMARY KEY,
    tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id) ON DELETE CASCADE,
    plan_id VARCHAR(50) NOT NULL REFERENCES subscription_plans(plan_id),
    amount_dzd DOUBLE PRECISION NOT NULL,
    issued_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(30) NOT NULL DEFAULT 'paid'
);

-- =========================================================================
-- OPTIMIZATION INDEXES FOR PERFORMANCE & SAFE MULTI-TENANT QUERYING
-- =========================================================================
CREATE INDEX idx_user_tenant ON user_accounts(tenant_id);
CREATE INDEX idx_student_tenant ON student_profiles(tenant_id);
CREATE INDEX idx_answers_student ON student_answers(student_id);
CREATE INDEX idx_reports_student ON learning_reports(student_id);
CREATE INDEX idx_subscriptions_tenant ON subscriptions(tenant_id);
