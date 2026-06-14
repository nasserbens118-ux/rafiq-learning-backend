# 🇩🇿 Rafiq Learning - SaaS Production Backend

Welcome to the backend engine of **Rafiq Learning**. This is a highly robust, clean, and production-ready Express.js SaaS backend configured for multi-tenancy, strict role-based access control (RBAC), and deep pedagogical AI workflows.

It is structured to run with a direct **PostgreSQL** database connection, or effortlessly fallback to a self-contained, high-fidelity **InMemory State Engine** during early-stage local prototyping and developer testing.

---

## 📁 Folder Structure

The code is compartmentalized into clean, focused domains:

```text
/backend
├── .env.example          # Environment configuration blueprint (database parameters, keys)
├── package.json          # Dependencies (Express, JWT, BcryptJS, Dotenv)
├── schema.sql            # COMPLETE PostgreSQL schema with strict multi-tenant isolate keys
├── README.md             # Setup and engineering manual
└── src
    ├── db.js             # PostgreSQL connection pool & rich bicultural seed data state
    ├── index.js          # Main Express server bootstrapper & diagnostic dashboard
    ├── middleware
    │   └── auth.js       # JWT claim parser, role-validator, and cross-tenant isolation guard
    └── routes
        ├── admin.js      # Platform-wide analytics, metrics (MRR), and institutional lists
        ├── auth.js       # Dynamic parent/teacher registrations and JWT sessions
        ├── ai.js         # Generative AI gateway (error analyzer, parent advice in Algerian Darja)
        ├── billing.js    # DZD currency checkout session, webhook handler, and invoice lists
        └── learning.js   # Kid statistics dashboards, correct/incorrect answer logging, and DNA updates
```

---

## 🗄️ Database Table Schemas

Our database is designed with robust referential integrity, performance indices, and explicit multi-tenant segmentation:

1. **`tenants`**: Dynamic workgroups isolating different customer circles (B2B School groups or Private B2C families).
2. **`schools`**: Educational campuses within a specific tenant space.
3. **`user_accounts`**: Universal credentials table. Supported roles: `super_admin`, `school_admin`, `teacher`, `parent`, `student`. Matches a user to a specific `tenant_id` and `school_id`.
4. **`class_groups`**: Class sections (e.g. 3rd Grade, Section A) assigned to a teacher.
5. **`student_profiles`**: The central pedagogical record representing learning metrics, score sums, daily streaks, levels, parent linkages, and relative **Cognitive Learning DNA** indexes (memory, logic, speed, attention, application).
6. **`teacher_profiles`**: Associate file tracking teacher statuses and class allocations.
7. **`student_answers`**: Analytical telemetry logging of answers (correctness, response times, item IDs) for misinterpretation parsing.
8. **`learning_reports`**: Weekly diagnostic summaries capturing AI-generated learning metrics.
9. **`subject_breakdowns`**: Granular progress scores tracked across distinct weekly reports.
10. **`remediation_plans`**: Remedial directives pushed from teachers to groups needing intervention support.
11. **`subscription_plans`**: SaaS pricing tiers (e.g., Parent Premium at 800.00 DZD).
12. **`subscriptions`**: Record tracking active licenses (activation starts and expiration thresholds).
13. **`invoices`**: Financial invoices record for billing history auditing.

---

## 📡 Mapped API Routes & Contracts

| Module | HTTP Method & Path | Controller / Claims Required | Purpose |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST /auth/login` | Public | Logs to workspace, signs JWT token |
| | `POST /auth/register-parent` | Public | Enrolls new parenthood tenant |
| | `POST /auth/create-child` | `parent` claim | Places a child profile under parent's tenant |
| | `POST /auth/register-teacher` | Public (Requires school-code) | Enrolls teacher under school tenant |
| | `POST /auth/logout` | Any authenticated user | Handshakes session termination |
| | `GET /auth/session` | Any authenticated user | Extracts fresh session properties |
| **Learning** | `GET /students/:id/dashboard` | `parent` / `student` (Tenant isolated) | Obtains learning stats and skill DNA |
| | `POST /answers` | `student` / any | Updates score, streak, level and answers log |
| | `POST /learning-dna/update` | `parent` / `student` (Tenant isolated) | Updates diagnostic radar weights |
| | `GET /reports/weekly/:studentId` | `parent` (Tenant isolated) | Fetches generative week-long feedback |
| **Teacher** | `GET /schools/:schoolId/classes` | `teacher` / `school_admin` | Fetches institutional classrooms |
| | `GET /classes/:classId/students` | `teacher` / `school_admin` | Lists kids within classroom limits |
| | `GET /classes/:classId/risk-alerts` | `teacher` / `school_admin` | Lists kids struggling based on skill indexes |
| | `POST /remediation/generate` | `teacher` / `school_admin` | Builds remedial directives for topics |
| **AI Gateway** | `POST /ai/analyze-error` | Authenticated session | Diagnoses incorrect syntax and logic |
| | `POST /ai/parent-advice` | `parent` session | Generates advice in Arabic Fusha or Algerian Darja |
| | `POST /ai/remediation-sheet`| Authenticated session | Returns dynamic worksheet HTML grids |
| **Billing** | `GET /plans` | Public | Lists active commercial purchase options |
| | `POST /subscriptions/start` | Authenticated session | Dynamically initiates a licensing term |
| | `POST /payments/create-checkout`| Authenticated session | Prepares DZD payment link callbacks |
| | `POST /billing/webhook` | External gateway webhook signal | Extends or activates premium licenses |
| | `GET /invoices` | Authenticated user | Fetches pricing audit invoices |
| **Admin** | `GET /admin/saas-metrics` | `super_admin` role | Displays system indicators & MRR numbers |
| | `GET /admin/schools` | `super_admin` role | Lists all B2B institutional records |
| | `GET /admin/subscriptions` | `super_admin` role | Lists global system licensing records |

---

## 🔒 Enterprise Security & Isolation Controls

Every domain query strictly runs through the following modular security chain:

1. **`authenticateToken`**: Decrypts and deserializes JWT payload, appending authenticated parameters (`userId`, `role`, `tenantId`, `schoolId`) to the request thread context.
2. **`requireRoles(...allowedRoles)`**: Bounces any request where the user claims do not map to the allowed administrative, educator, or parent tiers.
3. **`enforceTenantIsolation`**: Checks requests against `req.user.tenantId`. If a client attempts to query or alter resources (scores, reports, classes) belonging to another tenant or school workspace, they are flagged and immediately blocked with `403 Forbidden`.

---

## 🚀 Speed-Run Local Boot Steps

You can run this server on any computer with **Node.js** v18+ in minutes:

### 1. File Configuration

Copy `.env.example` into a local `.env` configuration file:

```bash
cd backend
cp .env.example .env
```

To run with **zero external dependencies** using the high-fidelity mock data structures, keep `USE_IN_MEMORY_FALLBACK=true` in the `.env` settings. To connect to PostgreSQL, change that value to `false` and enter your connection credentials under `DATABASE_URL`.

### 2. Dependency Sourcing

Install Express and security modules:

```bash
npm install
```

### 3. Server Startup

To launch the direct development live-reload server:

```bash
npm run dev
```

The terminal will print:
`🚀 [RAFIQ BACKEND] Listening at http://localhost:5000`

Opening `http://localhost:5000` in any web browser will present **Rafiq's Diagnostic Dashboard** showcasing real-time metric indicators, active connection status checks, and diagnostic log streams.

---

## 📱 Connecting the Android Client

Our Android system coordinates with this REST backend through the Retrofit API structures mapped inside the Android codebase (refer to `RafiqApiContract.kt`):

### 1. Ingesting Token Authorization

The client retrieves a token through `POST /auth/login` or `POST /auth/register-parent`, saves it locally in Android `SharedPreferences` or Encrypted SharedPreferences, and injects it dynamic into subsequent calls using interceptors or header arguments:

```kotlin
// Example OkHttpClient Injector setup in Android
val client = OkHttpClient.Builder()
    .addInterceptor { chain ->
        val original = chain.request()
        val builder = original.newBuilder()
        val token = loadSavedJwtToken() // Retrieve local JWT
        if (token != null) {
            builder.header("Authorization", "Bearer $token")
        }
        chain.proceed(builder.build())
    }
    .build()
```

### 2. Base URL Alignment

In your Android dependency injector (Dagger/Hilt or constructor configurer), mount the Retrofit instance targeting your active backend deployment URL:

```kotlin
val retrofit = Retrofit.Builder()
    .baseUrl("https://api.rafiq-learning.dz/") // Point to server url
    .addConverterFactory(MoshiConverterFactory.create())
    .client(client)
    .build()
```
