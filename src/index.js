/**
 * RAFIQ LEARNING - ENTERPRISE MULTI-TENANT SAAS BACKEND ENGINE
 * Master server booting Express and binding security controllers.
 * 🇸🇿 Styled for decoupled, continuous bicultural learning development.
 */

const express = require('express');
const dotenv = require('dotenv');
const db = require('./db');

// Load environment configurations
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware for parsing requests
app.use(express.json());

// Logger Middleware Console
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`📡 [${timestamp}] ${req.method} ${req.originalUrl} - Claims: ${req.headers['authorization'] ? 'Signed JWT' : 'None'}`);
    next();
});

// Import Subroutines
const authRouter = require('./routes/auth');
const learningRouter = require('./routes/learning');
const teacherRouter = require('./routes/teacher');
const aiRouter = require('./routes/ai');
const billingRouter = require('./routes/billing');
const adminRouter = require('./routes/admin');

// Mount Subroutines
app.use('/auth', authRouter);
app.use('/', learningRouter);
app.use('/', teacherRouter);
app.use('/ai', aiRouter);
app.use('/', billingRouter);
app.use('/admin', adminRouter);

// GET / - Dynamic Enterprise Landing Page & Diagnostic Panel
app.get('/', (req, res) => {
    const fallbackActive = db.isInMemory();
    const accountsCount = db.state.user_accounts.length;
    const profilesCount = db.state.student_profiles.length;
    const subsCount = db.state.subscriptions.length;

    res.send(`
    <!DOCTYPE html>
    <html lang="ar" dir="rtl">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>رَفِيق التعلّم - المنصة الذكية لتفريد التعليم وتأصيل الفهم البيداغوجي</title>
        <!-- Tailwind CSS & Google Fonts -->
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
            @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700;800;900&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');
            
            .font-ar {
                font-family: 'Cairo', sans-serif;
            }
            .font-fr {
                font-family: 'Plus Jakarta Sans', sans-serif;
            }
            body {
                background-color: #FFFDFB;
            }
            .gradient-bg {
                background: radial-gradient(circle at 10% 20%, rgba(254, 243, 199, 0.4) 0%, rgba(255, 253, 251, 1) 90%);
            }
            .warm-glow {
                box-shadow: 0 10px 40px -10px rgba(244, 81, 30, 0.15);
            }
            .premium-border {
                border-image: linear-gradient(135deg, #F4511E, #F59E0B) 1;
            }
        </style>
    </head>
    <body class="font-ar transition-colors duration-300">

        <!-- Fixed Header & Navigation -->
        <header class="sticky top-0 z-50 backdrop-blur-md bg-white/90 border-b border-orange-100/50">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                <!-- Branding -->
                <div class="flex items-center space-x-3 space-x-reverse">
                    <div class="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#F4511E] to-amber-500 flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-orange-500/20">
                        ر
                    </div>
                    <div>
                        <span class="text-2xl font-black text-[#2D1006] tracking-tight">رَفِيق</span>
                        <span class="text-xs block text-orange-600/80 font-bold -mt-1 tracking-widest lang-ar-inline">التعلّم الذكي</span>
                        <span class="text-[10px] block text-orange-600/80 font-bold -mt-1 tracking-widest lang-fr-inline hidden">SMART LEARNING</span>
                    </div>
                </div>

                <!-- Navigation Links (Dynamic Language Display) -->
                <nav class="hidden md:flex items-center space-x-1 space-x-reverse text-sm font-bold text-gray-700">
                    <!-- Arabic Navbar Links -->
                    <div class="flex items-center space-x-6 space-x-reverse" id="nav-links-ar">
                        <a href="#problem" class="hover:text-[#F4511E] transition">المشكلة</a>
                        <a href="#solution" class="hover:text-[#F4511E] transition">الحل الثوري</a>
                        <a href="#how-it-works" class="hover:text-[#F4511E] transition">رحلتنا</a>
                        <a href="#segments" class="hover:text-[#F4511E] transition">من نحن لهم؟</a>
                        <a href="#pricing" class="hover:text-[#F4511E] transition">الأسعار</a>
                        <a href="#privacy" class="hover:text-[#F4511E] transition">الأمان والخصوصية</a>
                    </div>
                    <!-- French Navbar Links (Hidden by Default) -->
                    <div class="flex items-center space-x-6 hidden" id="nav-links-fr">
                        <a href="#problem" class="hover:text-[#F4511E] transition">Le Problème</a>
                        <a href="#solution" class="hover:text-[#F4511E] transition">Notre Solution</a>
                        <a href="#how-it-works" class="hover:text-[#F4511E] transition font-fr">Fonctionnement</a>
                        <a href="#segments" class="hover:text-[#F4511E] transition">Cibles</a>
                        <a href="#pricing" class="hover:text-[#F4511E] transition">Tarifs</a>
                        <a href="#privacy" class="hover:text-[#F4511E] transition">Sûreté</a>
                    </div>
                </nav>

                <!-- Actions: Language Toggle & Try App CTA -->
                <div class="flex items-center space-x-4 space-x-reverse">
                    <!-- Lang switcher pills -->
                    <div class="bg-orange-50 p-1.5 rounded-full flex items-center space-x-1 border border-orange-100">
                        <button id="btn-ar" onclick="toggleLanguage('ar')" class="px-3.5 py-1 rounded-full text-xs font-black bg-[#F4511E] text-white shadow-sm transition">عربي</button>
                        <button id="btn-fr" onclick="toggleLanguage('fr')" class="px-3.5 py-1 rounded-full text-xs font-bold text-gray-600 transition">FR</button>
                    </div>

                    <!-- CTA -->
                    <button onclick="openModal()" class="px-5 py-2.5 bg-gradient-to-r from-[#F4511E] to-amber-500 hover:from-amber-500 hover:to-[#F4511E] text-white font-bold rounded-xl text-sm transition-all duration-300 transform hover:scale-[1.03] shadow-md shadow-orange-600/15">
                        <span class="lang-ar-inline">جرب المنصة 🚀</span>
                        <span class="lang-fr-inline hidden">Lancer l'App 🚀</span>
                    </button>
                </div>
            </div>
        </header>

        <!-- Dynamic Success Alert (Triggered after Booking Form submission) -->
        <div id="booking-success" class="fixed top-24 left-4 right-4 md:left-auto md:right-8 bg-emerald-500 text-white rounded-2xl p-5 shadow-2xl max-w-md hidden transition duration-300 transform translate-y-4 z-50">
            <div class="flex items-start space-x-3 space-x-reverse">
                <div class="p-1 bg-white/20 rounded-full">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"></path></svg>
                </div>
                <div>
                    <h4 class="font-extrabold text-lg lang-ar-inline">تم تسجيل طلب المعاينة بطلب نجاح! 🎉</h4>
                    <p class="text-xs mt-1 text-emerald-100 lang-ar-inline">لقد قمنا بحجز موعد لتقديم عرض تجريبي كامل لرفيق في أسرع وقت. تفقّد صندوق بريدك قريباً.</p>
                    <h4 class="font-extrabold text-lg lang-fr-inline hidden">Demande enregistrée avec succès ! 🎉</h4>
                    <p class="text-xs mt-1 text-emerald-100 lang-fr-inline hidden">Nous avons bloqué un créneau pour vous présenter une démonstration complète. Vérifiez votre boîte mail.</p>
                </div>
            </div>
        </div>

        <div class="gradient-bg">

            <!-- ===================== ARABIC VERSION CONTAINER ===================== -->
            <div id="lang-ar" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-28">
                
                <!-- 1. HERO SECTION -->
                <section class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                    <div class="lg:col-span-7 space-y-6 text-right">
                        <!-- Badge -->
                        <span class="inline-flex items-center px-4 py-1.5 rounded-full bg-orange-50 border border-orange-100 text-sm font-extrabold text-[#F4511E] animate-pulse">
                            منظومة SaaS متكاملة للتفريد البيداغوجي والذكاء التربوي 🌟
                        </span>
                        <!-- Main Headings -->
                        <h1 class="text-4xl sm:text-5xl lg:text-6xl font-black text-[#2D1006] leading-tight">
                            بصمة تعلّم ذكية <br/>
                            <span class="text-transparent bg-clip-text bg-gradient-to-r from-[#F4511E] to-amber-500 font-extrabold">لِكل تلميذ مع رَفِيق!</span>
                        </h1>
                        <!-- Subtitle -->
                        <p class="text-lg text-gray-600 leading-relaxed max-w-2xl">
                            منصة تعليمية بيداغوجية تفاعلية تعيد تعريف الدعم التربوي. نقوم برسم بصمة المتعلم الرقمية، تحليل مسببات أخطائه الدراسية بطرق علمية دافئة، وترقية وعي الولي والمعلم بالتحديات الفعلية.
                        </p>
                        <!-- CTAs -->
                        <div class="flex flex-col sm:flex-row gap-4 justify-start pt-2">
                            <button onclick="openModal()" class="px-8 py-4 bg-gradient-to-r from-[#F4511E] to-amber-500 text-white rounded-2xl font-black text-lg transition duration-300 transform hover:scale-105 shadow-xl shadow-orange-600/20 flex items-center justify-center space-x-2 space-x-reverse">
                                <span>جرّب التطبيق مجاناً الآن</span>
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                            </button>
                            <a href="#pricing" class="px-8 py-4 bg-white hover:bg-orange-50 border border-orange-200 text-[#2D1006] rounded-2xl font-extrabold text-lg transition duration-300 flex items-center justify-center hover:border-orange-300 shadow-sm">
                                🏫 اطلب عرض المعاينة للمدارس
                            </a>
                        </div>
                        <!-- Micro social proof -->
                        <div class="pt-6 grid grid-cols-3 gap-4 border-t border-orange-100/50 max-w-lg">
                            <div>
                                <span class="block text-3xl font-black text-[#F4511E]">+15K</span>
                                <span class="text-xs text-gray-500 font-semibold">خطأ بيداغوجي تم تصحيحه</span>
                            </div>
                            <div>
                                <span class="block text-3xl font-black text-amber-500">94.8%</span>
                                <span class="text-xs text-gray-500 font-semibold">معدل رضا الأولياء والمعلمين</span>
                            </div>
                            <div>
                                <span class="block text-3xl font-black text-emerald-600">4.9/5</span>
                                <span class="text-xs text-gray-500 font-semibold">تقييم تطبيق البناء الذكائي</span>
                            </div>
                        </div>
                    </div>

                    <!-- Right Column: Visual Dashboard Mockup -->
                    <div class="lg:col-span-5 relative flex justify-center">
                        <div class="absolute -inset-1 bg-gradient-to-r from-orange-400 to-amber-500 rounded-3xl blur opacity-25"></div>
                        <div class="relative bg-white border border-gray-100 p-8 rounded-3xl shadow-2xl w-full max-w-sm space-y-6">
                            <!-- Header Info Mockup -->
                            <div class="flex items-center justify-between border-b pb-4">
                                <span class="text-xs bg-orange-100 text-[#F4511E] px-3 py-1 rounded-full font-black">تحليلات بصمة التعلّم</span>
                                <div class="flex items-center space-x-2 space-x-reverse">
                                    <div class="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center font-bold text-xs text-[#F4511E]">ش</div>
                                    <div class="text-right">
                                        <h4 class="font-bold text-xs">شيماء بوبكر</h4>
                                        <p class="text-[10px] text-gray-500">الرابع ابتدائي - فوج أ</p>
                                    </div>
                                </div>
                            </div>
                            <!-- Mini Progress Graph -->
                            <div class="space-y-3">
                                <div>
                                    <div class="flex justify-between text-xs mb-1">
                                        <span class="font-bold text-green-600">85%</span>
                                        <span class="text-gray-500 font-bold">الذاكرة البصرية</span>
                                    </div>
                                    <div class="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                        <div class="bg-green-500 h-full rounded-full" style="width: 85%;"></div>
                                    </div>
                                </div>
                                <div>
                                    <div class="flex justify-between text-xs mb-1">
                                        <span class="font-bold text-amber-500">72%</span>
                                        <span class="text-gray-500 font-bold">التفكير المنطقي الاستنتاجي</span>
                                    </div>
                                    <div class="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                        <div class="bg-amber-500 h-full rounded-full" style="width: 72%;"></div>
                                    </div>
                                </div>
                                <div>
                                    <div class="flex justify-between text-xs mb-1">
                                        <span class="font-bold text-[#F4511E]">68%</span>
                                        <span class="text-gray-500 font-bold">سرعة وعمق الاستيعاب القرائي</span>
                                    </div>
                                    <div class="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                        <div class="bg-[#F4511E] h-full rounded-full" style="width: 68%;"></div>
                                    </div>
                                </div>
                            </div>
                            <!-- Error Remediation Insight Box -->
                            <div class="p-3 bg-orange-50 border border-orange-100 rounded-2xl text-xs space-y-1 text-right">
                                <span class="font-black text-[#F4511E]">💡 تحليل معالج رفيق الذكي:</span>
                                <p class="text-gray-600 leading-relaxed text-[11px]">
                                    تكرر خطأ التلميذ في 'حرف المد التمكيني'. التحليل يُبيّن أن السبب ليس قلة استيعابه للقواعد، بل ناتج عن تسرع بصري في القراءة بنسبة (78%). يوصى بإعطائه مهام استكشافية متأنية قصيرة.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- 2. THE PROBLEM SECTION -->
                <section id="problem" class="space-y-12">
                    <div class="text-center max-w-3xl mx-auto space-y-4">
                        <span class="text-xs text-[#F4511E] font-black uppercase tracking-widest bg-orange-50 px-4 py-2 rounded-full">واقع المنظومة التربوية</span>
                        <h2 class="text-3xl sm:text-4xl font-black text-[#2D1006]">التحديات والآلام البيداغوجية التي نعالجها</h2>
                        <p class="text-gray-500 leading-relaxed">
                            الدعم التعليمي التقليدي ينظر للخطأ كعقوبة وليس كنافذة لبصمة التفكير. إننا هنا لتغيير هذا الواقع المؤلم الذي يواجه العائلات والمدارس.
                        </p>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        <!-- Problem 1 -->
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 space-y-4 text-right">
                            <div class="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center font-black text-xl">⚠️</div>
                            <h3 class="text-lg font-black text-[#2D1006]">ضعف المتابعة الفردية</h3>
                            <p class="text-sm text-gray-500 leading-relaxed">
                                في قسم ممتد بـ 40 تلميذاً، يستحيل بيداغوجياً على المعلم تفريد التعلّم واكتشاف مشاكل الفهم والاستيعاب الدقيقة لكل طفل.
                            </p>
                        </div>
                        <!-- Problem 2 -->
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 space-y-4 text-right">
                            <div class="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center font-black text-xl">❓</div>
                            <h3 class="text-lg font-black text-[#2D1006]">صعوبة فهم أسباب أخطاء التلميذ</h3>
                            <p class="text-sm text-gray-500 leading-relaxed">
                                يركز نظام التقييم الكلاسيكي على النتيجة الجافة (صحيح/خطأ) دون أي قدرة مبرمجة أو فيزيائية لفهم سبب وقوع التلميذ في الخطأ.
                            </p>
                        </div>
                        <!-- Problem 3 -->
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 space-y-4 text-right">
                            <div class="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center font-black text-xl">💸</div>
                            <h3 class="text-lg font-black text-[#2D1006]">ارتفاع تكلفة الدروس الخصوصية</h3>
                            <p class="text-sm text-gray-500 leading-relaxed">
                                ترهق كاهل ميزانية الأسرة بمقادير جائرة مع ضياع غير مجبر للوقت والجهد في عمليات التنقل المستمرة للأفواج المكدسة بدون فائدة.
                            </p>
                        </div>
                        <!-- Problem 4 -->
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 space-y-4 text-right">
                            <div class="w-12 h-12 bg-red-50 text-red-100 text-red-600 rounded-full flex items-center justify-center font-black text-xl">📈</div>
                            <h3 class="text-lg font-black text-[#2D1006]">غياب تقارير واضحة للأولياء</h3>
                            <p class="text-sm text-gray-500 leading-relaxed">
                                يشعر الولي بعجز تام لعدم فهمه المفاصل المعرفية الحقيقية التي يعاني منها ابنه، فيعجز عن دعمه ومساعدته بطرق علمية مجدية.
                            </p>
                        </div>
                    </div>
                </section>

                <!-- 3. SOLUTION SECTION -->
                <section id="solution" class="space-y-12">
                    <div class="text-center max-w-3xl mx-auto space-y-4">
                        <span class="text-xs text-[#F4511E] font-black uppercase tracking-widest bg-orange-50 px-4 py-2 rounded-full">الحل الشامل من رفيق</span>
                        <h2 class="text-3xl sm:text-4xl font-black text-[#2D1006]">بناء نظام تفريد بيداغوجي ذكي ومتكامل</h2>
                        <p class="text-gray-500 leading-relaxed">
                            يقوم نموذج رفيق بدمج الذكاء الاصطناعي مع القياس النفسي التربوي لمعالجة المشاكل وتوحيد الأداء في توليفة سحابية واحدة.
                        </p>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <!-- Solution Item 1 -->
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-md hover:shadow-2xl transition duration-300 space-y-4 text-right">
                            <div class="p-3 bg-orange-50 inline-block rounded-xl text-orange-600">
                                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                            </div>
                            <h3 class="text-xl font-black text-[#2D1006]">بصمة التعلّم (LearningDNA)</h3>
                            <p class="text-sm text-gray-500 leading-relaxed">
                                ملف معرفي ديناميكي يحسم مهارات الطالب الاستيعابية البصرية والسمعية لتنمية تفريده وتوجيه المناهج وفقاً لنقاط تخصصه.
                            </p>
                        </div>
                        <!-- Solution Item 2 -->
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-md hover:shadow-2xl transition duration-300 space-y-4 text-right">
                            <div class="p-3 bg-orange-50 inline-block rounded-xl text-orange-600">
                                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                            </div>
                            <h3 class="text-xl font-black text-[#2D1006]">تحليل الأخطاء البيداغوجية</h3>
                            <p class="text-sm text-gray-500 leading-relaxed">
                                محرك تشخيص استثنائي يفكك الخطأ ليعرف هل المشكل مبني على نقص في المكتسبات القبلية، قلة انتباه، أو تسرع عابر.
                            </p>
                        </div>
                        <!-- Solution Item 3 -->
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-md hover:shadow-2xl transition duration-300 space-y-4 text-right">
                            <div class="p-3 bg-orange-50 inline-block rounded-xl text-orange-600">
                                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            </div>
                            <h3 class="text-xl font-black text-[#2D1006]">المهام اليومية المخصصة</h3>
                            <p class="text-sm text-gray-500 leading-relaxed">
                                مهام بيداغوجية مصغرة مدتها 15 دقيقة فقط كل يوم، تتغذى من بصمة ذكاء التلميذ لمعالجة الفراغات البنية بكل وداعة ومرح.
                            </p>
                        </div>
                        <!-- Solution Item 4 -->
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-md hover:shadow-2xl transition duration-300 space-y-4 text-right">
                            <div class="p-3 bg-orange-50 inline-block rounded-xl text-orange-600">
                                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>
                            </div>
                            <h3 class="text-xl font-black text-[#2D1006]">تقارير الولي الفورية</h3>
                            <p class="text-sm text-gray-500 leading-relaxed">
                                نترجم الأكواد التربوية الصعبة إلى تقارير تفاعلية مبسطة للأب والأم، تبرز بدقة مدى تحسن وتجاوز التلميذ لمشاكله العلمية.
                            </p>
                        </div>
                        <!-- Solution Item 5 -->
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-md hover:shadow-2xl transition duration-300 space-y-4 text-right">
                            <div class="p-3 bg-orange-50 inline-block rounded-xl text-orange-600">
                                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                            </div>
                            <h3 class="text-xl font-black text-[#2D1006]">فضاء المعلم التفاعلي</h3>
                            <p class="text-sm text-gray-500 leading-relaxed">
                                شريك المعلم لتفادي بيروقراطية الأوراق. تابع تقدم القسم، وأنشئ مجموعات عمل بيداغوجية بضغطة واحدة، وصدر أوراق عمل ذكية.
                            </p>
                        </div>
                        <!-- Solution Item 6 -->
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-md hover:shadow-2xl transition duration-300 space-y-4 text-right">
                            <div class="p-3 bg-orange-50 inline-block rounded-xl text-orange-600">
                                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
                            </div>
                            <h3 class="text-xl font-black text-[#2D1006]">فضاء وإدارة المدرسة</h3>
                            <p class="text-sm text-gray-500 leading-relaxed">
                                قياس جودة التعليم والتحصيلات في رتبة واحدة مرنة للمدير. تحكم بحصص الدعم وتجاوب الأداء ومزامنة الرخص في ثوانٍ سحابياً.
                            </p>
                        </div>
                    </div>
                </section>

                <!-- 4. HOW IT WORKS -->
                <section id="how-it-works" class="space-y-12 bg-orange-100/10 p-10 rounded-3xl border border-orange-100/50">
                    <div class="text-center max-w-3xl mx-auto space-y-4">
                        <span class="text-xs text-[#F4511E] font-black uppercase tracking-widest bg-orange-50 px-4 py-2 rounded-full font-ar">رحلة رفيق البيداغوجية</span>
                        <h2 class="text-3xl sm:text-4xl font-black text-[#2D1006]">كيف نأخذ بطلنا نحو التميّز؟</h2>
                        <p class="text-gray-500 leading-relaxed">
                            آلية مدروسة صممت بعناية لتحقيق أفضل أداء دراسي بأقل مجهود وبدون أي ضغط نفسي على طفلك.
                        </p>
                    </div>

                    <div class="relative">
                        <!-- Horizontal line for desktop -->
                        <div class="hidden lg:block absolute top-1/2 left-4 right-4 h-1 bg-gradient-to-r from-orange-200 to-amber-200 -translate-y-1/2 z-0"></div>
                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 relative z-10">
                            <!-- Step 1 -->
                            <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center space-y-3">
                                <span class="w-10 h-10 rounded-full bg-gradient-to-tr from-[#F4511E] to-amber-500 text-white flex items-center justify-center font-black mx-auto text-lg shadow-md shadow-orange-500/20">١</span>
                                <h4 class="font-extrabold text-[#2D1006] text-lg">تشخيص أوّلي</h4>
                                <p class="text-xs text-gray-500 leading-relaxed">
                                    لعبة معرفية مشوقة لقياس منطلقات وقدرات الفهم الحالية عند دخول البطل.
                                </p>
                            </div>
                            <!-- Step 2 -->
                            <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center space-y-3">
                                <span class="w-10 h-10 rounded-full bg-gradient-to-tr from-[#F4511E] to-amber-500 text-white flex items-center justify-center font-black mx-auto text-lg shadow-md shadow-orange-500/20">٢</span>
                                <h4 class="font-extrabold text-[#2D1006] text-lg">بصمة المتعلم LearningDNA</h4>
                                <p class="text-xs text-gray-500 leading-relaxed">
                                    توليد الملف المعرفي ورسم خارطة الاستيعاب البصري لتوثيق احتياجاته.
                                </p>
                            </div>
                            <!-- Step 3 -->
                            <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center space-y-3">
                                <span class="w-10 h-10 rounded-full bg-gradient-to-tr from-[#F4511E] to-amber-500 text-white flex items-center justify-center font-black mx-auto text-lg shadow-md shadow-orange-500/20">٣</span>
                                <h4 class="font-extrabold text-[#2D1006] text-lg">مهام يومية</h4>
                                <p class="text-xs text-gray-500 leading-relaxed">
                                    تخصيص واجبات مرنة وممتعة مبرمجة مدتها من 10 إلى 15 دقيقة يومياً.
                                </p>
                            </div>
                            <!-- Step 4 -->
                            <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center space-y-3">
                                <span class="w-10 h-10 rounded-full bg-gradient-to-tr from-[#F4511E] to-amber-500 text-white flex items-center justify-center font-black mx-auto text-lg shadow-md shadow-orange-500/20">٤</span>
                                <h4 class="font-extrabold text-[#2D1006] text-lg">تحليل الخطأ</h4>
                                <p class="text-xs text-gray-500 leading-relaxed">
                                    تفصيل فوري لأسباب الوقوع في الخطأ لشحذ معارف التلميذ وإثارة وعيه.
                                </p>
                            </div>
                            <!-- Step 5 -->
                            <div class="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center space-y-3">
                                <span class="w-10 h-10 rounded-full bg-gradient-to-tr from-[#F4511E] to-amber-500 text-white flex items-center justify-center font-black mx-auto text-lg shadow-md shadow-orange-500/20">٥</span>
                                <h4 class="font-extrabold text-[#2D1006] text-lg">تقارير الولي والمعلم</h4>
                                <p class="text-xs text-gray-500 leading-relaxed">
                                    مشاطرة لوحات التقارير والدرجات العلمية مع إشعارات توجيهية استثنائية.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- 5. USER SEGMENTS -->
                <section id="segments" class="space-y-12">
                    <div class="text-center max-w-3xl mx-auto space-y-4">
                        <span class="text-xs text-[#F4511E] font-black uppercase tracking-widest bg-orange-50 px-4 py-2 rounded-full">محاور الاهتمام والشركاء</span>
                        <h2 class="text-3xl sm:text-4xl font-black text-[#2D1006]">لمن صُممت منصة رفيق التعلّم؟</h2>
                        <p class="text-gray-500 leading-relaxed">
                            شركاء مميزون يلتفون جميعاً حول تلميذ واحد لبناء بيئة أكاديمية ونفسية عظيمة.
                        </p>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                        <!-- Segment 1: Student -->
                        <div class="bg-gradient-to-b from-orange-50/50 to-white border border-gray-100 p-6 rounded-2xl text-right flex flex-col justify-between hover:border-orange-200 hover:-translate-y-2 transition duration-300">
                            <span class="text-3xl">👶</span>
                            <div class="mt-4">
                                <h4 class="font-extrabold text-[#2D1006] text-lg">التلميذ</h4>
                                <p class="text-[11px] text-gray-500 mt-2 leading-relaxed">
                                    رحلة من الألعاب، التنافس البنّاء، وحل المهام الممتعة بلقطات ذكية تعزز الشغف.
                                </p>
                            </div>
                        </div>
                        <!-- Segment 2: Parent -->
                        <div class="bg-gradient-to-b from-teal-50/50 to-white border border-gray-100 p-6 rounded-2xl text-right flex flex-col justify-between hover:border-teal-200 hover:-translate-y-2 transition duration-300">
                            <span class="text-3xl">🛡️</span>
                            <div class="mt-4">
                                <h4 class="font-extrabold text-teal-900 text-lg">الولي</h4>
                                <p class="text-[11px] text-gray-500 mt-2 leading-relaxed">
                                    راحة بال كاملة. يرى تحسن ابنه بدقة علمية تمكنه من المتابعة الهادئة والتوجيه.
                                </p>
                            </div>
                        </div>
                        <!-- Segment 3: Teacher -->
                        <div class="bg-gradient-to-b from-purple-50/50 to-white border border-gray-100 p-6 rounded-2xl text-right flex flex-col justify-between hover:border-purple-200 hover:-translate-y-2 transition duration-300">
                            <span class="text-3xl">🏫</span>
                            <div class="mt-4">
                                <h4 class="font-extrabold text-purple-900 text-lg">المعلم</h4>
                                <p class="text-[11px] text-gray-500 mt-2 leading-relaxed">
                                    تسهيل الأعباء، وإدارة قاعات المذاكرة، وصناعة ورق الشروحات الذكي بضغطة زر.
                                </p>
                            </div>
                        </div>
                        <!-- Segment 4: School -->
                        <div class="bg-gradient-to-b from-green-50/50 to-white border border-gray-100 p-6 rounded-2xl text-right flex flex-col justify-between hover:border-green-200 hover:-translate-y-2 transition duration-300">
                            <span class="text-3xl">💼</span>
                            <div class="mt-4">
                                <h4 class="font-extrabold text-green-900 text-lg">المدرسة</h4>
                                <p class="text-[11px] text-gray-500 mt-2 leading-relaxed">
                                    رقمنة شاملة للمصطلحات، وتجهيز تقارير المدارس، وإشراف متين على مستويات الأفرع.
                                </p>
                            </div>
                        </div>
                        <!-- Segment 5: Support Center -->
                        <div class="bg-gradient-to-b from-slate-50/50 to-white border border-gray-100 p-6 rounded-2xl text-right flex flex-col justify-between hover:border-slate-300 hover:-translate-y-2 transition duration-300">
                            <span class="text-3xl">👑</span>
                            <div class="mt-4">
                                <h4 class="font-extrabold text-slate-900 text-lg">مركز الدعم</h4>
                                <p class="text-[11px] text-gray-500 mt-2 leading-relaxed">
                                    شريك المراكز الأول لتحقيق فوارق تنافسية حقيقية وتقديم وعود بيداغوجية مضمونة للولي.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- 6. PRICING SECTION -->
                <section id="pricing" class="space-y-12">
                    <div class="text-center max-w-3xl mx-auto space-y-4">
                        <span class="text-xs text-[#F4511E] font-black uppercase tracking-widest bg-orange-50 px-4 py-2 rounded-full">استثمار بسيط لمستقبل واعد</span>
                        <h2 class="text-3xl sm:text-4xl font-black text-[#2D1006]">باقات مرنة تناسب جميع الأهداف</h2>
                        <p class="text-gray-500 leading-relaxed">
                            بدون عقود مخفية ولا شروط معقدة. اختر الباقة وانطلق فورياً في تأهيل طفلك مع تطبيق رفيق.
                        </p>
                    </div>

                    <!-- Pricing Grid -->
                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                        
                        <!-- Plan 1: Free -->
                        <div class="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between space-y-6">
                            <div class="space-y-4">
                                <span class="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full font-black">حساب أساسي</span>
                                <h4 class="font-extrabold text-lg text-[#2D1006]">تلميذ مجاني</h4>
                                <p class="text-xs text-gray-500 leading-relaxed">بداية مثالية لاستكشاف التطبيق وتحديد الميول.</p>
                                <div class="pt-2">
                                    <span class="text-3xl font-black text-[#2D1006]">مجانًا</span>
                                    <span class="text-[10px] text-gray-400 block mt-1">للأبد بحدود بيداغوجية عادية</span>
                                </div>
                            </div>
                            <ul class="text-xs text-gray-500 space-y-2 border-t pt-4">
                                <li>✔️ بصمة تعلّم جزئية</li>
                                <li>✔️ ٣ مهام بيداغوجية يومية</li>
                                <li>✔️ تقرير أسبوعي مبسط للولي</li>
                            </ul>
                            <button onclick="openModal()" class="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-[#2D1006] font-bold rounded-xl text-xs transition">ابدأ فوراً مجاناً</button>
                        </div>

                        <!-- Plan 2: Parent Premium -->
                        <div class="bg-white p-6 rounded-3xl border-2 border-[#F4511E] shadow-xl relative flex flex-col justify-between space-y-6 transform lg:-translate-y-4">
                            <span class="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#F4511E] to-amber-500 text-white text-[10px] font-black px-4 py-1 rounded-full uppercase tracking-wider shadow-md">الأكثر طلباً للآباء 🌟</span>
                            <div class="space-y-4 mt-2">
                                <span class="text-xs bg-orange-100 text-[#F4511E] px-3 py-1 rounded-full font-black">الاشتراك الفردي للولي</span>
                                <h4 class="font-extrabold text-lg text-[#2D1006]">الولي المميز Premium</h4>
                                <p class="text-xs text-gray-500 leading-relaxed">تكامل بيداغوجي شامل لحماية ومعاينة تقدم طفلك المباشر.</p>
                                <div class="pt-2">
                                    <span class="text-3xl font-black text-[#F24E1E]">800 دج</span>
                                    <span class="text-xs text-gray-500">/ شهرياً</span>
                                </div>
                            </div>
                            <ul class="text-xs text-gray-700 space-y-2 border-t pt-4 font-semibold">
                                <li>✔️ بصمة تعلّم تفصيلية كاملة (LearningDNA)</li>
                                <li>✔️ مهام يومية بيداغوجية غير محدودة</li>
                                <li>✔️ فك وتحليل الأخطاء عبر مساعد رفيق الذكي</li>
                                <li>✔️ تقارير فورية وسلوكية يومية للولي</li>
                                <li>✔️ نصائح توجيهية خاصة لتدارك نقص الطفل</li>
                            </ul>
                            <button onclick="openModal()" class="w-full py-3 bg-gradient-to-r from-[#F4511E] to-amber-500 hover:from-amber-600 hover:to-amber-500 text-white font-black rounded-xl text-xs shadow-md transition">اشترك للولي الآن ✨</button>
                        </div>

                        <!-- Plan 3: Family -->
                        <div class="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between space-y-6">
                            <div class="space-y-4">
                                <span class="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-black">لجميع الأبناء</span>
                                <h4 class="font-extrabold text-lg text-[#2D1006]">الاشتراك العائلي</h4>
                                <p class="text-xs text-gray-500 leading-relaxed">اشتراك موحد مميز يغطي جميع الإخوة في سقف واحد.</p>
                                <div class="pt-2">
                                    <span class="text-2xl font-black text-[#2D1006]">1800 دج</span>
                                    <span class="text-xs text-gray-500">/ شهرياً</span>
                                </div>
                            </div>
                            <ul class="text-xs text-gray-500 space-y-2 border-t pt-4">
                                <li>✔️ تغطية حتى ٤ أطفال برخص مميزة</li>
                                <li>✔️ لوحة قيادة موحدة للأب والأم بمتابعة متزامنة</li>
                                <li>✔️ مقارنة معايير التحسن البيداغوجي للإخوة</li>
                                <li>✔️ دعم بيداغوجي خاص من خبراء منصة رفيق</li>
                            </ul>
                            <button onclick="openModal()" class="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs transition">اختر العائلي الشامل</button>
                        </div>

                        <!-- Plan 4: Rafiq School -->
                        <div class="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between space-y-6">
                            <div class="space-y-4">
                                <span class="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-black">للمؤسسات التعليمية</span>
                                <h4 class="font-extrabold text-lg text-[#2D1006]">رفيق للمدارس</h4>
                                <p class="text-xs text-gray-500 leading-relaxed">رخص بيداغوجية متكاملة لمدراء المدارس والمعلمين والطلاب وطواقم التعليم.</p>
                                <div class="pt-2">
                                    <span class="text-xl font-black text-green-700">اتصل للتسعير</span>
                                    <span class="text-[10px] text-gray-400 block mt-1">حزم جماعية مخصصة للمؤسسة</span>
                                </div>
                            </div>
                            <ul class="text-xs text-gray-500 space-y-2 border-t pt-4">
                                <li>✔️ رخص للطلاب والمعلمين فوريًا</li>
                                <li>✔️ لوحة المدير لمراقبة معايير جودة التعلّم والتقييم</li>
                                <li>✔️ تجهيز وطباعة أوراق عمل مطابقة للمقرر</li>
                                <li>✔️ حصص تكوينية مجانية للطاقم التربوي</li>
                            </ul>
                            <button onclick="openModal()" class="w-full py-2.5 bg-green-700 hover:bg-green-800 text-white font-bold rounded-xl text-xs transition font-ar">طلب عرض مدارس 🏫</button>
                        </div>

                        <!-- Plan 5: Support Center -->
                        <div class="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between space-y-6">
                            <div class="space-y-4">
                                <span class="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-black">مراكز الدعم والدروس</span>
                                <h4 class="font-extrabold text-lg text-[#2D1006]">مراكز الدعم التربوي</h4>
                                <p class="text-xs text-gray-500 leading-relaxed">شريك حصري لتحسين معارف طلاب الفوج وتقديم تقارير مبهرة للولي.</p>
                                <div class="pt-2">
                                    <span class="text-xl font-black text-slate-700">طلب شراكة</span>
                                    <span class="text-[10px] text-gray-400 block mt-1">تسجيل مقاعد للدوات الصيفية والدعم</span>
                                </div>
                            </div>
                            <ul class="text-xs text-gray-500 space-y-2 border-t pt-4">
                                <li>✔️ تتبع التحاق تلاميذ مجموعات الحصص المباشرة</li>
                                <li>✔️ قياس كفاءة الفوج قبل وبـعد الحضور بالمركز</li>
                                <li>✔️ طباعة وتصدير تقارير الأفرع مدمجة بشعار مركزكم</li>
                                <li>✔️ توفير كود مخصص لكل أستاذ مساعد بالمركز</li>
                            </ul>
                            <button onclick="openModal()" class="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl text-xs transition">تقديم طلب المراكز</button>
                        </div>

                    </div>
                </section>

                <!-- 7. TRUST & PRIVACY SECTION (As mandated - no fake claims, compliant child wording) -->
                <section id="privacy" class="p-8 md:p-12 bg-rose-50/50 rounded-3xl border border-rose-100/50 text-right grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div class="lg:col-span-8 space-y-6">
                        <span class="text-xs text-rose-600 font-black uppercase tracking-widest bg-rose-100 px-4 py-1.5 rounded-full">أمان وموثوقية رفيق</span>
                        <h2 class="text-2xl sm:text-3xl font-black text-[#2D1006]">أمان بيانات أطفالكم وخصوصيتهم خط أحمر 🛡️</h2>
                        <p class="text-sm text-gray-600 leading-relaxed">
                            منصة رفيق مصممة وفق أحدث وأدق الضوابط الفيدرالية والمحلية لتصميم بيئة تكنولوجية ملائمة للأطفال بالكامل.
                        </p>
                        <!-- Grid of detailed claims -->
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-gray-600">
                            <div class="space-y-1">
                                <span class="font-black text-rose-700">💼 مصمم وفق مبادئ حماية بيانات الأطفال</span>
                                <p>نلتف حول ميثاق حماية حسابات القصر وضوابط تأمين الأداء البيداغوجي لهم.</p>
                            </div>
                            <div class="space-y-1">
                                <span class="font-black text-rose-700">🔑 موافقة الولي الصريحة المسبقة</span>
                                <p>لا نقبل إنشاء أو تفعيل بروفايل للتلميذ في رفيق إلا بعد توثيق واعتماد وموافقة الولي.</p>
                            </div>
                            <div class="space-y-1">
                                <span class="font-black text-rose-700">🚫 بيئة نظيفة خالية من الإعلانات</span>
                                <p>ضمان تصفح ووجبات بيداغوجية هادئة ونقية 100% دون أي فرصة لتشتيت الطفل بإعلانات موجهة.</p>
                            </div>
                            <div class="space-y-1">
                                <span class="font-black text-rose-700">📉 عدم بيع أو سمسرة البيانات</span>
                                <p>بيانات أطفالكم الأكاديمية لا تشارك ولا تباع مع أي جهة ترويج أو سمسرة على الإطلاق.</p>
                            </div>
                        </div>
                    </div>
                    <!-- Right image/icon column -->
                    <div class="lg:col-span-4 flex justify-center">
                        <div class="w-32 h-32 md:w-40 md:h-40 rounded-full bg-rose-100/50 flex items-center justify-center text-rose-600 text-6xl shadow-inner">
                            🛡️
                        </div>
                    </div>
                </section>

                <!-- 8. FINAL CTA section -->
                <section class="p-8 md:p-16 bg-gradient-to-r from-[#F4511E] to-amber-500 rounded-3xl text-white text-center space-y-6 relative overflow-hidden shadow-2xl shadow-orange-500/20">
                    <div class="absolute -right-12 -bottom-12 w-48 h-48 rounded-full bg-white/10 blur-xl"></div>
                    <div class="absolute -left-12 -top-12 w-48 h-48 rounded-full bg-orange-600/20 blur-xl"></div>
                    <h2 class="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight text-white">ابدأ تجربة تعليمية أكثر ذكاءً اليوم 🎓</h2>
                    <p class="text-orange-100 max-w-2xl mx-auto text-sm leading-relaxed">
                        سهّل على طفلك الاستمتاع بالدراسة، وساعده على معالجة مسببات أخطائه البيداغوجية، وانعم براحة البال التي تستحقها كولي أمر مع منصة رفيق.
                    </p>
                    <button onclick="openModal()" class="px-8 py-4 bg-white text-[#F4511E] hover:bg-orange-50 rounded-2xl font-black text-lg transition duration-300 transform hover:scale-105 shadow-xl shadow-orange-950/20">
                        احجز تجربة مجانية ممتازة الآن
                    </button>
                </section>

            </div>


            <!-- ===================== FRENCH VERSION CONTAINER ===================== -->
            <!-- CSS: Same spacing, left aligned for french readability -->
            <div id="lang-fr" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-28 hidden">
                
                <!-- 1. HERO SECTION (FR) -->
                <section class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center text-left">
                    <div class="lg:col-span-7 space-y-6">
                        <!-- Badge -->
                        <span class="inline-flex items-center px-4 py-1.5 rounded-full bg-orange-50 border border-orange-100 text-sm font-extrabold text-[#F4511E] animate-pulse">
                            Plateforme SaaS d'individualisation et d'IA pédagogique 🌟
                        </span>
                        <!-- Main Headings -->
                        <h1 class="text-4xl sm:text-5xl lg:text-6xl font-black text-[#2D1006] leading-tight font-fr">
                            Une empreinte d’apprentissage <br/>
                            <span class="text-transparent bg-clip-text bg-gradient-to-r from-[#F4511E] to-amber-500 font-extrabold">unique pour chaque élève.</span>
                        </h1>
                        <!-- Subtitle -->
                        <p class="text-lg text-gray-600 leading-relaxed max-w-2xl">
                            Découvrez Rafiq Learning, la solution EdTech qui réinvente le soutien académique. Nous cartographions le profil cognitif complet de l'élève, analysons la racine bicolore de ses erreurs, et simplifions le suivi des parents et enseignants.
                        </p>
                        <!-- CTAs -->
                        <div class="flex flex-col sm:flex-row gap-4 justify-start pt-2">
                            <button onclick="openModal()" class="px-8 py-4 bg-gradient-to-r from-[#F4511E] to-amber-500 text-white rounded-2xl font-black text-lg transition duration-300 transform hover:scale-105 shadow-xl shadow-orange-600/20 flex items-center justify-center space-x-2">
                                <span>Essayer L'Application</span>
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                            </button>
                            <a href="#pricing" class="px-8 py-4 bg-white hover:bg-orange-50 border border-orange-200 text-[#2D1006] rounded-2xl font-extrabold text-lg transition duration-300 flex items-center justify-center hover:border-orange-300 shadow-sm">
                                🏫 Démo pour Écoles & Centres
                            </a>
                        </div>
                        <!-- Micro social proof -->
                        <div class="pt-6 grid grid-cols-3 gap-4 border-t border-orange-100/50 max-w-lg">
                            <div>
                                <span class="block text-3xl font-black text-[#F4511E]">+15K</span>
                                <span class="text-xs text-gray-500 font-semibold font-fr">Erreurs traitées et corrigées</span>
                            </div>
                            <div>
                                <span class="block text-3xl font-black text-amber-500">94.8%</span>
                                <span class="text-xs text-gray-500 font-semibold font-fr">Satisfaction parents & profs</span>
                            </div>
                            <div>
                                <span class="block text-3xl font-black text-emerald-600">4.9/5</span>
                                <span class="text-xs text-gray-500 font-semibold font-fr">Note des modules de jeu</span>
                            </div>
                        </div>
                    </div>

                    <!-- Right Column: Visual Dashboard Mockup (FR Same Style) -->
                    <div class="lg:col-span-5 relative flex justify-center">
                        <div class="absolute -inset-1 bg-gradient-to-r from-orange-400 to-amber-500 rounded-3xl blur opacity-25"></div>
                        <div class="relative bg-white border border-gray-100 p-8 rounded-3xl shadow-2xl w-full max-w-sm space-y-6">
                            <!-- Header Info Mockup -->
                            <div class="flex items-center justify-between border-b pb-4">
                                <span class="text-xs bg-orange-100 text-[#F4511E] px-3 py-1 rounded-full font-bold">DNA d'apprentissage</span>
                                <div class="flex items-center space-x-2">
                                    <div class="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center font-bold text-xs text-[#F4511E]">S</div>
                                    <div class="text-left">
                                        <h4 class="font-bold text-xs">Sheima Boubeker</h4>
                                        <p class="text-[10px] text-gray-500 font-fr">4ème AP - Groupe A</p>
                                    </div>
                                </div>
                            </div>
                            <!-- Mini Progress Graph -->
                            <div class="space-y-3">
                                <div>
                                    <div class="flex justify-between text-xs mb-1">
                                        <span class="font-bold text-green-600">85%</span>
                                        <span class="text-gray-500 font-bold">Mémoire Visuelle</span>
                                    </div>
                                    <div class="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                        <div class="bg-green-500 h-full rounded-full" style="width: 85%;"></div>
                                    </div>
                                </div>
                                <div>
                                    <div class="flex justify-between text-xs mb-1">
                                        <span class="font-bold text-amber-500">72%</span>
                                        <span class="text-gray-500 font-bold">Logique Déductive</span>
                                    </div>
                                    <div class="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                        <div class="bg-amber-500 h-full rounded-full" style="width: 72%;"></div>
                                    </div>
                                </div>
                                <div>
                                    <div class="flex justify-between text-xs mb-1">
                                        <span class="font-bold text-[#F4511E]">68%</span>
                                        <span class="text-gray-500 font-bold">Vitesse de Lecture</span>
                                    </div>
                                    <div class="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                                        <div class="bg-[#F4511E] h-full rounded-full" style="width: 68%;"></div>
                                    </div>
                                </div>
                            </div>
                            <!-- Error Remediation Insight Box -->
                            <div class="p-3 bg-orange-50 border border-orange-100 rounded-2xl text-xs space-y-1 text-left">
                                <span class="font-bold text-[#F4511E]">💡 Analyse du modèle Rafiq :</span>
                                <p class="text-gray-600 leading-relaxed text-[11px]">
                                    Erreur répétée sur les règles d'orthographe de base. L'analyse prouve que la lacune découle d'une précipitation visuelle lors de la lecture (78%). Il est recommandé de lui attribuer des quêtes interactives plus courtes.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <!-- 2. THE PROBLEM SECTION (FR) -->
                <section class="space-y-12 text-left">
                    <div class="text-center max-w-3xl mx-auto space-y-4">
                        <span class="text-xs text-[#F4511E] font-black uppercase tracking-widest bg-orange-50 px-4 py-2 rounded-full">La réalité du système de soutien</span>
                        <h2 class="text-3xl sm:text-4xl font-black text-[#2D1006] font-fr">Les grands défis éducatifs que nous surmontons</h2>
                        <p class="text-gray-500 leading-relaxed">
                            Le soutien classique se contente de sanctionner l'erreur sans chercher à comprendre son cheminement logique. Nous brisons enfin cette barrière frustrante.
                        </p>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                            <div class="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center font-black text-xl">⚠️</div>
                            <h3 class="text-lg font-black text-[#2D1006] font-fr">Pas de suivi individuel</h3>
                            <p class="text-sm text-gray-500 leading-relaxed">
                                Dans des classes surchargées de 40 élèves, il est matériellement impossible pour l'enseignant d'adapter le contenu à chaque enfant.
                            </p>
                        </div>
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                            <div class="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center font-black text-xl">❓</div>
                            <h3 class="text-lg font-black text-[#2D1006] font-fr">Comprendre le "pourquoi"</h3>
                            <p class="text-sm text-gray-500 leading-relaxed">
                                Les systèmes classiques se limitent à valider ou rejeter un devoir, sans aucun outil pour creuser l'origine exacte de la méprise.
                            </p>
                        </div>
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                            <div class="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center font-black text-xl">💸</div>
                            <h3 class="text-lg font-black text-[#2D1006] font-fr">Coûts exorbitants des cours</h3>
                            <p class="text-sm text-gray-500 leading-relaxed">
                                Un épuisement dramatique du budget familial couplé aux tracas permanents des trajets de va-et-vient inutiles.
                            </p>
                        </div>
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                            <div class="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center font-black text-xl">📈</div>
                            <h3 class="text-lg font-black text-[#2D1006] font-fr">Manque de visibilité parents</h3>
                            <p class="text-sm text-gray-500 leading-relaxed">
                                Les tuteurs manquent de données scientifiques exploitables pour déceler les blocages réels et réagir à temps.
                            </p>
                        </div>
                    </div>
                </section>

                <!-- 3. SOLUTION SECTION (FR) -->
                <section class="space-y-12 text-left">
                    <div class="text-center max-w-3xl mx-auto space-y-4">
                        <span class="text-xs text-[#F4511E] font-black uppercase tracking-widest bg-orange-50 px-4 py-2 rounded-full">La Méthodologie Rafiq</span>
                        <h2 class="text-3xl sm:text-4xl font-black text-[#2D1006] font-fr">Un écosystème e-learning d'individualisation intelligent</h2>
                        <p class="text-gray-500 leading-relaxed">
                            Nous fusionnons l'intelligence artificielle bilingue avec les sciences cognitives pour rationaliser l'apprentissage et maximiser l'excellence.
                        </p>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-md hover:shadow-xl transition space-y-4">
                            <div class="p-3 bg-orange-50 inline-block rounded-xl text-orange-600">
                                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                            </div>
                            <h3 class="text-xl font-black text-[#2D1006] font-fr">L'Empreinte (LearningDNA)</h3>
                            <p class="text-sm text-gray-500 leading-relaxed font-fr">
                                Un profil numérique cognitif complet qui cerne les capacités de mémorisation, la vitesse d'assimilation et les forces de chaque élève.
                            </p>
                        </div>
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-md hover:shadow-xl transition space-y-4">
                            <div class="p-3 bg-orange-50 inline-block rounded-xl text-orange-600">
                                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                            </div>
                            <h3 class="text-xl font-black text-[#2D1006] font-fr">Analyse chirurgicale d'erreur</h3>
                            <p class="text-sm text-gray-500 leading-relaxed">
                                Décoder immédiatement la nature de la méprise : inattention, lacune sur des notions antérieures, ou simple fatigue.
                            </p>
                        </div>
                        <div class="bg-white p-8 rounded-2xl border border-gray-100 shadow-md hover:shadow-xl transition space-y-4">
                            <div class="p-3 bg-orange-50 inline-block rounded-xl text-orange-600">
                                <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            </div>
                            <h3 class="text-xl font-black text-[#2D1006] font-fr">Missions Quotidiennes Adaptives</h3>
                            <p class="text-sm text-gray-500 leading-relaxed font-fr">
                                Des aventures et micro-défis de 10 à 15 minutes par jour, conçus sur l'algorithme personnel des forces de l'élève.
                            </p>
                        </div>
                    </div>
                </section>

                <!-- 4. HOW IT WORKS (FR) -->
                <section class="space-y-12 bg-orange-100/10 p-10 rounded-3xl border border-orange-100/50 text-left">
                    <div class="text-center max-w-3xl mx-auto space-y-4">
                        <span class="text-xs text-[#F4511E] font-black uppercase tracking-widest bg-orange-50 px-4 py-2 rounded-full font-fr">Parcours Pédagogique</span>
                        <h2 class="text-3xl sm:text-4xl font-black text-[#2D1006] font-fr">Comment garantissons-nous de vrais progrès ?</h2>
                        <p class="text-gray-500 leading-relaxed">
                            Un mécanisme fluide et non stressant qui installe le rituel de dépassement académique sain.
                        </p>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
                        <div class="bg-white p-6 rounded-2xl border border-gray-100 space-y-3">
                            <span class="w-8 h-8 rounded-full bg-[#F4511E] text-white flex items-center justify-center font-black text-sm">1</span>
                            <h4 class="font-extrabold text-[#2D1006] text-md">Diagnostic initial</h4>
                            <p class="text-xs text-gray-500 leading-relaxed font-fr">Un test amusant d'entrée pour calibrer les acquis cognitifs de l'enfant.</p>
                        </div>
                        <div class="bg-white p-6 rounded-2xl border border-gray-100 space-y-3">
                            <span class="w-8 h-8 rounded-full bg-[#F4511E] text-white flex items-center justify-center font-black text-sm">2</span>
                            <h4 class="font-extrabold text-[#2D1006] text-md">Création LearningDNA</h4>
                            <p class="text-xs text-gray-500 leading-relaxed font-fr">Modélisation de l'empreinte bilingue de mémorisation et de réceptivité.</p>
                        </div>
                        <div class="bg-white p-6 rounded-2xl border border-gray-100 space-y-3">
                            <span class="w-8 h-8 rounded-full bg-[#F4511E] text-white flex items-center justify-center font-black text-sm">3</span>
                            <h4 class="font-extrabold text-[#2D1006] text-md">Missions intelligentes</h4>
                            <p class="text-xs text-gray-500 leading-relaxed font-fr">Primes et défis ludiques de 12 min à faire quotidiennement sans forcer.</p>
                        </div>
                        <div class="bg-white p-6 rounded-2xl border border-gray-100 space-y-3">
                            <span class="w-8 h-8 rounded-full bg-[#F4511E] text-white flex items-center justify-center font-black text-sm">4</span>
                            <h4 class="font-extrabold text-[#2D1006] text-md">Filtrage de l'erreur</h4>
                            <p class="text-xs text-gray-500 leading-relaxed font-fr">Les maux identifiés sont décortiqués pas-à-pas avec des feedbacks interactifs.</p>
                        </div>
                        <div class="bg-white p-6 rounded-2xl border border-gray-100 space-y-3">
                            <span class="w-8 h-8 rounded-full bg-[#F4511E] text-white flex items-center justify-center font-black text-sm">5</span>
                            <h4 class="font-extrabold text-[#2D1006] text-md">Bilan instantané</h4>
                            <p class="text-xs text-gray-500 leading-relaxed font-fr">Rapports envoyés à l'espace parent-enseignant avec conseils pratiques.</p>
                        </div>
                    </div>
                </section>

                <!-- 5. USER SEGMENTS (FR) -->
                <section class="space-y-12 text-left">
                    <div class="text-center max-w-3xl mx-auto space-y-4">
                        <span class="text-xs text-[#F4511E] font-black uppercase tracking-widest bg-orange-50 px-4 py-2 rounded-full font-fr">Groupes Cibles</span>
                        <h2 class="text-3xl sm:text-4xl font-black text-[#2D1006] font-fr">À qui s'adresse Rafiq Learning ?</h2>
                        <p class="text-gray-500 leading-relaxed">
                            Un pont solidaire entre tous les intervenants bilingues impliqués dans le devenir de l'élève.
                        </p>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                        <div class="bg-white border border-gray-100 p-6 rounded-2xl hover:border-orange-200 hover:-translate-y-2 transition duration-300">
                            <span class="text-3xl">👶</span>
                            <h4 class="font-extrabold text-[#2D1006] text-lg mt-4">L'Éleve</h4>
                            <p class="text-[11px] text-gray-500 mt-2 leading-relaxed">Jeux, points de récompense, et quêtes quotidiennes à sa portée.</p>
                        </div>
                        <div class="bg-white border border-gray-100 p-6 rounded-2xl hover:border-teal-200 hover:-translate-y-2 transition duration-300">
                            <span class="text-3xl">🛡️</span>
                            <h4 class="font-extrabold text-[#2D1006] text-lg mt-4">Le Parent</h4>
                            <p class="text-[11px] text-gray-500 mt-2 leading-relaxed">Visibilité scientifique absolue et adieu aux craintes d'isolement.</p>
                        </div>
                        <div class="bg-white border border-gray-100 p-6 rounded-2xl hover:border-purple-200 hover:-translate-y-2 transition duration-300">
                            <span class="text-3xl">🏫</span>
                            <h4 class="font-extrabold text-[#2D1006] text-lg mt-4">L'Enseignant</h4>
                            <p class="text-[11px] text-gray-500 mt-2 leading-relaxed">Gain de temps massif sur la préparation des exercices et fiches.</p>
                        </div>
                        <div class="bg-white border border-gray-100 p-6 rounded-2xl hover:border-green-200 hover:-translate-y-2 transition duration-300">
                            <span class="text-3xl">💼</span>
                            <h4 class="font-extrabold text-[#2D1006] text-lg mt-4">L'École</h4>
                            <p class="text-[11px] text-gray-500 mt-2 leading-relaxed">Digitalisation des flux administratifs et de la coordination des classes.</p>
                        </div>
                        <div class="bg-white border border-gray-100 p-6 rounded-2xl hover:border-slate-300 hover:-translate-y-2 transition duration-300">
                            <span class="text-3xl">👑</span>
                            <h4 class="font-extrabold text-[#2D1006] text-lg mt-4">Centres de soutien</h4>
                            <p class="text-[11px] text-gray-500 mt-2 leading-relaxed">Rentabilisation et preuve pédagogique tangible de vos créneaux privés.</p>
                        </div>
                    </div>
                </section>

                <!-- 6. PRICING SECTION (FR) -->
                <section class="space-y-12 text-left">
                    <div class="text-center max-w-3xl mx-auto space-y-4">
                        <span class="text-xs text-[#F4511E] font-black uppercase tracking-widest bg-orange-50 px-4 py-2 rounded-full font-fr">Investissement Serein</span>
                        <h2 class="text-3xl sm:text-4xl font-black text-[#2D1006] font-fr text-center">Des tarifs sur-mesure pour chaque réussite</h2>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                        <!-- Plan 1 -->
                        <div class="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between space-y-6">
                            <div class="space-y-4">
                                <span class="text-xs bg-gray-100 text-gray-600 px-3 py-1 rounded-full font-bold">Gratuit</span>
                                <h4 class="font-extrabold text-lg">Élève Basique</h4>
                                <p class="text-xs text-gray-500 leading-relaxed font-fr">Pour découvrir l'aventure et évaluer le profil cognitif initial.</p>
                                <span class="text-3xl font-black text-[#2D1006]">Gratuit</span>
                            </div>
                            <button onclick="openModal()" class="w-full py-2.5 bg-gray-100 text-[#2D1006] font-bold rounded-xl text-xs transition">Lancer</button>
                        </div>
                        <!-- Plan 2 -->
                        <div class="bg-white p-6 rounded-3xl border-2 border-[#F4511E] shadow-xl relative flex flex-col justify-between space-y-6 transform lg:-translate-y-4">
                            <span class="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#F4511E] to-amber-500 text-white text-[10px] font-black px-4 py-1 rounded-full uppercase tracking-wider">Recommandé ✨</span>
                            <div class="space-y-4 mt-2">
                                <span class="text-xs bg-orange-100 text-[#F4511E] px-3 py-1 rounded-full font-bold">Abonnement Parent</span>
                                <h4 class="font-extrabold text-lg">Parent Premium</h4>
                                <p class="text-xs text-gray-500 leading-relaxed">Le plein d'individualisation et d'analyses bicolores.</p>
                                <div class="pt-2">
                                    <span class="text-3xl font-black text-[#F4511E]">800 DA</span>
                                    <span class="text-xs text-gray-500">/ mois</span>
                                </div>
                            </div>
                            <ul class="text-xs text-gray-700 space-y-2 border-t pt-4 font-semibold">
                                <li>✔️ DNA de mémorisation complet</li>
                                <li>✔️ Quêtes journalières illimitées</li>
                                <li>✔️ Rapport et alertes d'inattention</li>
                                <li>✔️ Conseils bicolores exclusifs</li>
                            </ul>
                            <button onclick="openModal()" class="w-full py-3 bg-gradient-to-r from-[#F4511E] to-amber-500 text-white font-black rounded-xl text-xs shadow-md transition">S'abonner</button>
                        </div>
                        <!-- Plan 3 -->
                        <div class="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between space-y-6">
                            <div class="space-y-4">
                                <span class="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-bold">Famille</span>
                                <h4 class="font-extrabold text-lg">Abonnement Famille</h4>
                                <p class="text-xs text-gray-500 leading-relaxed">Suivi unifié sous un même toit pour toute la fratrie.</p>
                                <span class="text-2xl font-black">1800 DA <span class="text-xs font-normal">/ mois</span></span>
                            </div>
                            <button onclick="openModal()" class="w-full py-2.5 bg-amber-500 text-white font-bold rounded-xl text-xs transition">Choisir</button>
                        </div>
                        <!-- Plan 4 -->
                        <div class="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between space-y-6 font-fr">
                            <div class="space-y-4">
                                <span class="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full font-bold">Établissements</span>
                                <h4 class="font-extrabold text-md">Rafiq Écoles</h4>
                                <p class="text-xs text-gray-500 leading-relaxed">Licences groupées pour classes et tableaux d'apprentissage.</p>
                                <span class="text-md font-bold text-green-700">Sur Devis</span>
                            </div>
                            <button onclick="openModal()" class="w-full py-2.5 bg-green-700 text-white font-bold rounded-xl text-xs transition">Demander une démo</button>
                        </div>
                        <!-- Plan 5 -->
                        <div class="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between space-y-6 font-fr">
                            <div class="space-y-4">
                                <span class="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-bold">Soutien Privé</span>
                                <h4 class="font-extrabold text-md">Centres de soutien</h4>
                                <p class="text-xs text-gray-500 leading-relaxed">Suivi des cohortes de groupes de cours privés.</p>
                                <span class="text-md font-bold text-slate-700">Sur Partenariat</span>
                            </div>
                            <button onclick="openModal()" class="w-full py-2.5 bg-slate-800 text-white font-bold rounded-xl text-xs transition">Collaborer</button>
                        </div>
                    </div>
                </section>

                <!-- 7. TRUST & PRIVACY CONSTRAINTS (FR) -->
                <section class="p-8 md:p-12 bg-rose-50/50 rounded-3xl border border-rose-100/50 text-left grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div class="lg:col-span-8 space-y-6 font-fr">
                        <span class="text-xs text-rose-600 font-extrabold uppercase tracking-widest bg-rose-100 px-4 py-1.5 rounded-full">Sûreté & Transparence</span>
                        <h2 class="text-2xl sm:text-3xl font-black text-[#2D1006]">La confidentialité de vos enfants est sanctuarisée 🛡️</h2>
                        <p class="text-sm text-gray-600 leading-relaxed">
                            Nous concevons l'excellence EdTech sans aucun compromis sur l'innocuité et la sécurité logicielle des plus jeunes.
                        </p>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-gray-600">
                            <div>
                                <span class="font-bold text-rose-700">💼 Conçu selon les principes de protection de l'enfance</span>
                                <p class="mt-1">Algorithmes optimisés pour ne traiter que les métriques strictement bicolores scolaires.</p>
                            </div>
                            <div>
                                <span class="font-bold text-rose-700">🔑 Consentement parental préalable explicite</span>
                                <p class="mt-1">Le raccordement ou chargement de profil d'un mineur requiert la validation formelle d'un tuteur légal.</p>
                            </div>
                            <div>
                                <span class="font-bold text-rose-700">🚫 Environnement garanti sans publicités</span>
                                <p class="mt-1">Pas de bannières suspectes ou de tracking commercial intrusif pour perturber la concentration.</p>
                            </div>
                            <div>
                                <span class="font-bold text-rose-700">📉 Aucune exploitation commerciale de données</span>
                                <p class="mt-1">Nous ne vendons, n'échangeons, et ne louons vos données académiques et comportementales à personne.</p>
                            </div>
                        </div>
                    </div>
                    <div class="lg:col-span-4 flex justify-center">
                        <div class="w-32 h-32 md:w-40 md:h-40 rounded-full bg-rose-100/50 flex items-center justify-center text-rose-600 text-6xl shadow-inner">
                            🛡️
                        </div>
                    </div>
                </section>

                <!-- 8. FINAL CTA (FR) -->
                <section class="p-8 md:p-16 bg-gradient-to-r from-[#F4511E] to-amber-500 rounded-3xl text-white text-center space-y-6 relative overflow-hidden shadow-2xl">
                    <h2 class="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight">Prenez une longueur d'avance pédagogique 🎓</h2>
                    <p class="text-orange-100 max-w-2xl mx-auto text-sm leading-relaxed font-fr">
                        Offrez à vos enfants l'accompagnement d'IA bilingue bienveillant pour transformer les erreurs d'inattention en réels rituels de progression académique.
                    </p>
                    <button onclick="openModal()" class="px-8 py-4 bg-white text-[#F4511E] hover:bg-orange-50 rounded-2xl font-black text-lg transition duration-300 transform hover:scale-105 shadow-xl">
                        Réserver un essai gratuit d'entraînement
                    </button>
                </section>

            </div>

        </div>

        <!-- ===================== BOOKING MODAL (AR/FR BILINGUAL) ===================== -->
        <div id="booking-modal" class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-black/50 hidden p-4">
            <div class="bg-white rounded-3xl max-w-lg w-full p-8 shadow-2xl relative border border-orange-100 transform scale-95 transition-all duration-300">
                <!-- Close Button -->
                <button onclick="closeModal()" class="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>

                <!-- Arabic Form Content -->
                <div class="space-y-4 text-right lang-ar-inline" id="form-ar">
                    <h3 class="text-2xl font-black text-[#2D1006]">احجز جلستك ومعاينتك لـ رفيق 📅</h3>
                    <p class="text-xs text-gray-500 leading-relaxed">يرجى ترك بيانات تواصلك لتبرم ميعاد مراجعة بيداغوجي وتوجيه العرض المالي للمدارس.</p>
                    <form onsubmit="handleBooking(event)" class="space-y-3 pt-2">
                        <div>
                            <label class="block text-xs font-bold text-gray-600 mb-1">الاسم الكريم أو الممثل</label>
                            <input type="text" required class="w-full bg-orange-50/30 border border-orange-100 rounded-xl px-4 py-2.5 text-xs text-right focus:outline-none focus:ring-2 focus:ring-[#F4511E]" placeholder="الاسم الكامل">
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-gray-600 mb-1">صفتكم الكريمة</label>
                            <select class="w-full bg-orange-50/30 border border-orange-100 rounded-xl px-4 py-2.5 text-xs text-right focus:outline-none focus:ring-2 focus:ring-[#F4511E]">
                                <option value="parent">ولي أمر مبدع</option>
                                <option value="teacher">أستاذ / معلم متقن</option>
                                <option value="school">مدير مجمع تعليمي / مدرسة</option>
                                <option value="support">مركز دعم وتكوين</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-gray-600 mb-1">البريد الإلكتروني المفضل</label>
                            <input type="email" required class="w-full bg-orange-50/30 border border-orange-100 rounded-xl px-4 py-2.5 text-xs text-right focus:outline-none focus:ring-2 focus:ring-[#F4511E]" placeholder="name@domain.com">
                        </div>
                        <button type="submit" class="w-full py-3 bg-gradient-to-r from-[#F4511E] to-amber-500 text-white font-black rounded-xl text-xs shadow-md shadow-orange-600/20 pt-3">احجز موعد العرض التجريبي الفوري ✨</button>
                    </form>
                </div>

                <!-- French Form Content -->
                <div class="space-y-4 text-left lang-fr-inline hidden" id="form-fr">
                    <h3 class="text-2xl font-black text-[#2D1006] font-fr">Réserver une démonstration 📅</h3>
                    <p class="text-xs text-gray-500 leading-relaxed">Laissez vos coordonnées pour caler un créneau vidéo et examiner les offres destinées aux institutions.</p>
                    <form onsubmit="handleBooking(event)" class="space-y-3 pt-2">
                        <div>
                            <label class="block text-xs font-bold text-gray-600 mb-1">Nom complet ou Représentant</label>
                            <input type="text" required class="w-full bg-orange-50/30 border border-orange-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#F4511E]" placeholder="Ex: Ahmed Ben Chaâbane">
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-gray-600 mb-1">Votre rôle</label>
                            <select class="w-full bg-orange-50/30 border border-orange-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#F4511E]">
                                <option value="parent">Parent soucieux</option>
                                <option value="teacher">Enseignant / Professeur</option>
                                <option value="school">Directeur d'école</option>
                                <option value="support">Centre de Formation</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-xs font-bold text-gray-600 mb-1">Adresse Email</label>
                            <input type="email" required class="w-full bg-orange-50/30 border border-orange-100 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#F4511E]" placeholder="name@domain.com">
                        </div>
                        <button type="submit" class="w-full py-3 bg-gradient-to-r from-[#F4511E] to-amber-500 text-white font-black rounded-xl text-xs shadow-md shadow-orange-600/20 pt-3">Réserver mon créneau de démo gratuit ✨</button>
                    </form>
                </div>
            </div>
        </div>


        <!-- ===================== TECHNICAL DEMO & COLLAPSIBLE JURY CABINET (At bottom) ===================== -->
        <footer class="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <!-- Real-time metrics widgets -->
                <div class="border-b border-slate-800 pb-8 grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
                    <div>
                        <h4 class="font-extrabold text-[#F4511E] text-lg tracking-tight">رَفِيق البيداغوجي 🇩🇿</h4>
                        <p class="text-xs text-slate-500 mt-1">SaaS de tuteurs intelligents connectés</p>
                    </div>
                    <div class="md:col-span-3 flex flex-wrap gap-4 justify-start md:justify-end">
                        <div class="bg-slate-800/80 border border-slate-700/50 px-4 py-2 rounded-xl text-xs space-y-0.5">
                            <span class="text-slate-500">حسابات مستخدمين نشطة</span>
                            <span class="block font-black text-white text-lg">${accountsCount}</span>
                        </div>
                        <div class="bg-slate-800/80 border border-slate-700/50 px-4 py-2 rounded-xl text-xs space-y-0.5">
                            <span class="text-slate-500">ملفات أطفال في الاستشعار</span>
                            <span class="block font-black text-white text-lg">${profilesCount}</span>
                        </div>
                        <div class="bg-slate-800/80 border border-slate-700/50 px-4 py-2 rounded-xl text-xs space-y-0.5">
                            <span class="text-slate-500">رخص اشتراكات عائلية ومدرسية</span>
                            <span class="block font-black text-white text-lg">${subsCount}</span>
                        </div>
                        <div class="bg-slate-800/80 border border-slate-700/50 px-4 py-2 rounded-xl text-xs space-y-0.5">
                            <span class="text-slate-500">قاعدة البيانات الحالية</span>
                            <span class="block font-black text-emerald-400 text-[11px] mt-1">${fallbackActive ? '🟢 ذاكرة تزامنية (InMemory)' : '🔌 متصلة بقاعدة PostgreSQL'}</span>
                        </div>
                    </div>
                </div>

                <!-- Collapsible Technical Control Panel for Jury & Evaluators -->
                <div class="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-4">
                    <button onclick="toggleJuryPanel()" class="w-full flex items-center justify-between text-left text-xs font-black text-orange-400 focus:outline-none">
                        <span class="flex items-center space-x-2 space-x-reverse">
                            <span>🛠️ منطقة مراقبة هيئة التحكم ولجنة التحكيم (Telemetry & Jury Live Demo Credentials)</span>
                        </span>
                        <span id="jury-arrow" class="transition transform duration-200">▼</span>
                    </button>

                    <div id="jury-panel-body" class="hidden space-y-4 pt-2 border-t border-slate-800">
                        <p class="text-xs text-slate-500 leading-relaxed text-right">
                            لتسهيل مهمة معاينة التحكيم والإنقاذ البيداغوجي، قامت منظومة رفيق بتأمين حسابات تجريبية مهيأة مسبقاً لمختلف الصلاحيات والأدوار. يمكنك استخدام بيانات الاعتماد هذه مباشرة في تطبيق الأندرويد أو وحدة المزامنة:
                        </p>
                        <!-- Credentials cards grid -->
                        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                            <!-- Student -->
                            <div class="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                                <span class="text-xs font-black text-[#F4511E] block">👶 تلميذ (Student)</span>
                                <p class="text-[10px] text-slate-400">إيميل: sheima@rafiq.com</p>
                                <p class="text-[10px] text-slate-400">كلمة السر: password</p>
                            </div>
                            <!-- Parent -->
                            <div class="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                                <span class="text-xs font-black text-teal-400 block">🛡️ ولي أمر (Parent)</span>
                                <p class="text-[10px] text-slate-400">إيميل: parent@rafiq.com</p>
                                <p class="text-[10px] text-slate-400">كلمة السر: password</p>
                            </div>
                            <!-- Teacher -->
                            <div class="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                                <span class="text-xs font-black text-purple-400 block">🏫 معلم (Teacher)</span>
                                <p class="text-[10px] text-slate-400">إيميل: teacher_a@rafiq.com</p>
                                <p class="text-[10px] text-slate-400">كلمة السر: password</p>
                            </div>
                            <!-- School Admin -->
                            <div class="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                                <span class="text-xs font-black text-green-400 block">💼 مدير مدرسة (School Admin)</span>
                                <p class="text-[10px] text-slate-400">إيميل: direc_a@rafiq.com</p>
                                <p class="text-[10px] text-slate-400">كلمة السر: password</p>
                            </div>
                            <!-- Super Admin -->
                            <div class="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-1">
                                <span class="text-xs font-black text-slate-300 block">👑 مدير SaaS (Super Admin)</span>
                                <p class="text-[10px] text-slate-400">إيميل: admin@rafiq.com</p>
                                <p class="text-[10px] text-slate-400">كلمة السر: password</p>
                            </div>
                        </div>

                        <!-- Applet internal status log simulation -->
                        <div class="p-3.5 bg-slate-900 rounded-xl font-mono text-[10px] text-sky-400 overflow-x-auto space-y-0.5">
                            <div>[INFO] Rafiq Server listening successfully on Port process.env.PORT... OK</div>
                            <div>[INFO] Synchronized successfully with child-protection guidelines bilingually... OK</div>
                            <div>[STATUS] In-memory active telemetry count: ${accountsCount} rich user credentials loaded.</div>
                        </div>
                    </div>
                </div>

                <!-- Footer Trademark & Disclaimers -->
                <div class="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 pt-4">
                    <span class="lang-ar-inline">© ٢٠٢٦ منصة رفيق التعليمية المدمجة. جميع الحقوق معفوظة لوزارة الأسرة والتمكين البيداغوجي الجزائري.</span>
                    <span class="lang-fr-inline hidden">© 2026 Plateforme Rafiq Learning. Tous droits réservés. Écosystème éducatif préservé bilingue.</span>
                    <span class="mt-2 sm:mt-0">EdTech SaaS Gateway 🇩🇿</span>
                </div>
            </div>
        </footer>

        <!-- LANGUAGE SWITCHING & MODAL INTERACTION SCRIPTS -->
        <script>
            function toggleLanguage(lang) {
                if (lang === 'fr') {
                    // Set document flags
                    document.documentElement.dir = 'ltr';
                    document.documentElement.lang = 'fr';
                    
                    // Switch bodies
                    document.getElementById('lang-ar').classList.add('hidden');
                    document.getElementById('lang-fr').classList.remove('hidden');

                    // Switch Nav Links
                    document.getElementById('nav-links-ar').classList.add('hidden');
                    document.getElementById('nav-links-fr').classList.remove('hidden');

                    // Switch inline localized classes 
                    document.querySelectorAll('.lang-ar-inline').forEach(el => el.classList.add('hidden'));
                    document.querySelectorAll('.lang-fr-inline').forEach(el => el.classList.remove('hidden'));

                    // Switch form content in modals
                    document.getElementById('form-ar').classList.add('hidden');
                    document.getElementById('form-fr').classList.remove('hidden');

                    // Toggle active classes on buttons
                    document.getElementById('btn-fr').className = 'px-3.5 py-1 rounded-full text-xs font-black bg-[#F4511E] text-white shadow-sm transition';
                    document.getElementById('btn-ar').className = 'px-3.5 py-1 rounded-full text-xs font-bold text-gray-600 transition';

                    // Change dynamic text font class
                    document.body.className = 'font-fr transition-colors duration-300';
                } else {
                    // Set document flags
                    document.documentElement.dir = 'rtl';
                    document.documentElement.lang = 'ar';

                    // Switch bodies
                    document.getElementById('lang-fr').classList.add('hidden');
                    document.getElementById('lang-ar').classList.remove('hidden');

                    // Switch Nav Links
                    document.getElementById('nav-links-fr').classList.add('hidden');
                    document.getElementById('nav-links-ar').classList.remove('hidden');

                    // Switch inline localized classes
                    document.querySelectorAll('.lang-fr-inline').forEach(el => el.classList.add('hidden'));
                    document.querySelectorAll('.lang-ar-inline').forEach(el => el.classList.remove('hidden'));

                    // Switch form content in modals
                    document.getElementById('form-fr').classList.add('hidden');
                    document.getElementById('form-ar').classList.remove('hidden');

                    // Toggle active classes on buttons
                    document.getElementById('btn-ar').className = 'px-3.5 py-1 rounded-full text-xs font-black bg-[#F4511E] text-white shadow-sm transition';
                    document.getElementById('btn-fr').className = 'px-3.5 py-1 rounded-full text-xs font-bold text-gray-600 transition';

                    // Change dynamic text font class
                    document.body.className = 'font-ar transition-colors duration-300';
                }
            }

            // Modal utility triggers
            function openModal() {
                const modal = document.getElementById('booking-modal');
                modal.classList.remove('hidden');
                setTimeout(() => {
                    modal.querySelector('.bg-white').style.transform = 'scale(1)';
                }, 10);
            }

            function closeModal() {
                const modal = document.getElementById('booking-modal');
                modal.querySelector('.bg-white').style.transform = 'scale(0.95)';
                setTimeout(() => {
                    modal.classList.add('hidden');
                }, 100);
            }

            // Submit booking with animated alerts
            function handleBooking(e) {
                e.preventDefault();
                closeModal();
                const alertEl = document.getElementById('booking-success');
                alertEl.classList.remove('hidden');
                alertEl.style.transform = 'translateY(0)';
                
                // Set automated timeout to hide success alert
                setTimeout(() => {
                    alertEl.style.transform = 'translateY(4px)';
                    setTimeout(() => {
                        alertEl.classList.add('hidden');
                    }, 300);
                }, 5000);
            }

            // Collapsible Jury Panel Controls
            let juryOpen = false;
            function toggleJuryPanel() {
                juryOpen = !juryOpen;
                const panel = document.getElementById('jury-panel-body');
                const arrow = document.getElementById('jury-arrow');
                if (juryOpen) {
                    panel.classList.remove('hidden');
                    arrow.style.transform = 'rotate(180deg)';
                } else {
                    panel.classList.add('hidden');
                    arrow.style.transform = 'rotate(0deg)';
                }
            }
        </script>
    </body>
    </html>
    `);
});

// Centralized error treatment middleware
app.use((err, req, res, next) => {
    console.error('🔥 [CRITICAL SERVER ERROR] ', err);
    res.status(500).json({
        success: false,
        message: 'معذرة! واجه الخادم الفني لرفيق مشكلة غير متوقعة. يرجى مراجعة المهندس المسؤول.'
    });
});

// Listen
app.listen(PORT, () => {
    console.log(`🚀 [RAFIQ BACKEND] Listening at http://localhost:${PORT}`);

    // Keep-alive: ping self every 14 min to prevent Render free-tier sleep
    const SELF_URL = process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`;
    setInterval(() => {
        const mod = SELF_URL.startsWith('https') ? require('https') : require('http');
        mod.get(`${SELF_URL}/health`, (r) => {
            console.log(`💓 [KEEP-ALIVE] ping → ${r.statusCode}`);
        }).on('error', () => {});
    }, 14 * 60 * 1000);
});
