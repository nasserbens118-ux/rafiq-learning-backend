/**
 * RAFIQ LEARNING - BANQUE DE CONTENU CURRICULAIRE ALGÉRIEN
 * Questions alignées sur القرار الوزاري 1275 — Programme Algérien Primaire
 * Matières : اللغة العربية / الرياضيات — Niveaux : CP1 à CP5
 *
 * Chaque tâche inclut :
 *  - cognitive_skill : dimension LearningDNA testée
 *  - error_type_hint : type d'erreur fréquente sur cette question
 */

const TASKS = [

    // =========================================================
    // اللغة العربية — السنة الأولى ابتدائي (Grade 1)
    // =========================================================
    {
        task_id: 101,
        subject: 'اللغة العربية',
        grade_level: 1,
        topic: 'الحروف الهجائية',
        title: 'تعرّف على الحرف',
        question_text: 'أيّ صورة تبدأ بحرف "بـ"؟',
        option_a: 'بيت',
        option_b: 'مدرسة',
        option_c: 'قلم',
        correct_option: 'A',
        cognitive_skill: 'memory',
        error_type_hint: 'الخلط بين أصوات الحروف المتشابهة'
    },
    {
        task_id: 102,
        subject: 'اللغة العربية',
        grade_level: 1,
        topic: 'الحروف الهجائية',
        title: 'الحرف المناسب',
        question_text: 'أكمل الكلمة: ___َلَب (كلب)',
        option_a: 'ك',
        option_b: 'ق',
        option_c: 'خ',
        correct_option: 'A',
        cognitive_skill: 'reading_speed',
        error_type_hint: 'الخلط بين الحروف المتشابهة في الشكل (ك/ق)'
    },
    {
        task_id: 103,
        subject: 'اللغة العربية',
        grade_level: 1,
        topic: 'الحركات القصيرة',
        title: 'الحركة الصحيحة',
        question_text: 'ما حركة الحرف الأول في كلمة "كِتاب"؟',
        option_a: 'كسرة',
        option_b: 'فتحة',
        option_c: 'ضمة',
        correct_option: 'A',
        cognitive_skill: 'attention',
        error_type_hint: 'الخلط بين الكسرة والفتحة عند القراءة السريعة'
    },
    {
        task_id: 104,
        subject: 'اللغة العربية',
        grade_level: 1,
        topic: 'المد',
        title: 'حروف المد',
        question_text: 'كلمة "بيت" تحتوي على حرف مدّ. ما هو؟',
        option_a: 'الياء',
        option_b: 'الباء',
        option_c: 'التاء',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'عدم التمييز بين الحرف الأصلي وحرف المد'
    },

    // =========================================================
    // اللغة العربية — السنة الثانية ابتدائي (Grade 2)
    // =========================================================
    {
        task_id: 201,
        subject: 'اللغة العربية',
        grade_level: 2,
        topic: 'التاء المربوطة والمفتوحة',
        title: 'التاء المربوطة أم المفتوحة؟',
        question_text: 'أيّ كلمة تنتهي بتاء مربوطة؟',
        option_a: 'مدرسة',
        option_b: 'بنت',
        option_c: 'بيت',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'الخلط اللغوي الإملائي عند السكون والوقف'
    },
    {
        task_id: 202,
        subject: 'اللغة العربية',
        grade_level: 2,
        topic: 'التاء المربوطة والمفتوحة',
        title: 'اختبار الوقف',
        question_text: 'عند الوقف على كلمة "فاطمة"، كيف تُنطق آخرها؟',
        option_a: 'فاطمَهْ',
        option_b: 'فاطمَتْ',
        option_c: 'فاطمَاً',
        correct_option: 'A',
        cognitive_skill: 'memory',
        error_type_hint: 'جهل بقاعدة نطق التاء المربوطة عند الوقف'
    },
    {
        task_id: 203,
        subject: 'اللغة العربية',
        grade_level: 2,
        topic: 'التنوين',
        title: 'التنوين الصحيح',
        question_text: 'كيف نكتب كلمة "كتاب" منوّنة بالفتح؟',
        option_a: 'كِتاباً',
        option_b: 'كِتابٌ',
        option_c: 'كِتابٍ',
        correct_option: 'A',
        cognitive_skill: 'application',
        error_type_hint: 'الخلط بين أنواع التنوين الثلاثة'
    },
    {
        task_id: 204,
        subject: 'اللغة العربية',
        grade_level: 2,
        topic: 'المفرد والجمع',
        title: 'جمع الكلمة',
        question_text: 'ما جمع كلمة "كتاب"؟',
        option_a: 'كُتُب',
        option_b: 'كتابات',
        option_c: 'كتابان',
        correct_option: 'A',
        cognitive_skill: 'memory',
        error_type_hint: 'الجمع بدل جمع التكسير الصحيح'
    },
    {
        task_id: 205,
        subject: 'اللغة العربية',
        grade_level: 2,
        topic: 'المذكر والمؤنث',
        title: 'المذكر أم المؤنث؟',
        question_text: 'أيّ من هذه الكلمات مؤنثة؟',
        option_a: 'شجرة',
        option_b: 'قلم',
        option_c: 'كتاب',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'عدم التمييز بين التأنيث الحقيقي والمجازي'
    },

    // =========================================================
    // اللغة العربية — السنة الثالثة ابتدائي (Grade 3)
    // =========================================================
    {
        task_id: 301,
        subject: 'اللغة العربية',
        grade_level: 3,
        topic: 'الهمزة',
        title: 'همزة القطع والوصل',
        question_text: 'كلمة "اِبن" همزتها همزة...',
        option_a: 'وصل',
        option_b: 'قطع',
        option_c: 'ليس فيها همزة',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'الخلط بين همزة القطع والوصل في الأسماء'
    },
    {
        task_id: 302,
        subject: 'اللغة العربية',
        grade_level: 3,
        topic: 'الجملة الاسمية',
        title: 'المبتدأ والخبر',
        question_text: 'في جملة "الجوُّ جميلٌ"، ما هو المبتدأ؟',
        option_a: 'الجوّ',
        option_b: 'جميلٌ',
        option_c: 'الجملة كلها',
        correct_option: 'A',
        cognitive_skill: 'application',
        error_type_hint: 'الخلط بين المبتدأ والخبر في الجملة الاسمية'
    },
    {
        task_id: 303,
        subject: 'اللغة العربية',
        grade_level: 3,
        topic: 'الجملة الفعلية',
        title: 'الفعل والفاعل',
        question_text: 'في جملة "لَعِبَ الأولادُ"، ما هو الفاعل؟',
        option_a: 'الأولادُ',
        option_b: 'لَعِبَ',
        option_c: 'لا يوجد فاعل',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'عدم التمييز بين الفعل والفاعل'
    },
    {
        task_id: 304,
        subject: 'اللغة العربية',
        grade_level: 3,
        topic: 'حرف المد التمكيني',
        title: 'المدّ الطبيعي',
        question_text: 'كلمة "دَاء" تحتوي على مدّ طبيعي. كم حركات مدّها؟',
        option_a: 'حركتان',
        option_b: 'ست حركات',
        option_c: 'أربع حركات',
        correct_option: 'A',
        cognitive_skill: 'memory',
        error_type_hint: 'الخلط بين أنواع المدّ وأزمنتها'
    },
    {
        task_id: 305,
        subject: 'اللغة العربية',
        grade_level: 3,
        topic: 'الإعراب',
        title: 'علامة الرفع',
        question_text: 'ما علامة رفع الاسم المفرد؟',
        option_a: 'الضمة',
        option_b: 'الفتحة',
        option_c: 'الكسرة',
        correct_option: 'A',
        cognitive_skill: 'memory',
        error_type_hint: 'الخلط بين علامات الإعراب الأصلية'
    },

    // =========================================================
    // اللغة العربية — السنة الرابعة ابتدائي (Grade 4)
    // =========================================================
    {
        task_id: 401,
        subject: 'اللغة العربية',
        grade_level: 4,
        topic: 'الفعل الماضي والمضارع',
        title: 'زمن الفعل',
        question_text: 'أيّ جملة تحتوي على فعل مضارع؟',
        option_a: 'يذهب التلاميذ إلى المدرسة',
        option_b: 'ذهب التلاميذ إلى المدرسة',
        option_c: 'ذَهابُ التلاميذ إلى المدرسة',
        correct_option: 'A',
        cognitive_skill: 'application',
        error_type_hint: 'الخلط بين زمن الفعل الماضي والمضارع والمصدر'
    },
    {
        task_id: 402,
        subject: 'اللغة العربية',
        grade_level: 4,
        topic: 'الضمائر',
        title: 'الضمير المناسب',
        question_text: 'أكمل: "_____ يكتبُ درسَه" (هو/هي/أنا)',
        option_a: 'هو',
        option_b: 'هي',
        option_c: 'أنا',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'عدم مطابقة الضمير للفعل في الجنس والعدد'
    },
    {
        task_id: 403,
        subject: 'اللغة العربية',
        grade_level: 4,
        topic: 'أسلوب التعجب',
        title: 'صيغة التعجب',
        question_text: 'أيّ الجمل تعبّر عن تعجب صحيح؟',
        option_a: 'ما أجملَ السماءَ!',
        option_b: 'السماء جميلة جداً.',
        option_c: 'السماء هي الأجمل.',
        correct_option: 'A',
        cognitive_skill: 'application',
        error_type_hint: 'الخلط بين أسلوب التعجب والجملة الخبرية'
    },
    {
        task_id: 404,
        subject: 'اللغة العربية',
        grade_level: 4,
        topic: 'النعت',
        title: 'الصفة والموصوف',
        question_text: 'في تركيب "الوردةُ الجميلةُ"، ما النعت؟',
        option_a: 'الجميلةُ',
        option_b: 'الوردةُ',
        option_c: 'الوردةُ الجميلةُ معاً',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'الخلط بين النعت والمنعوت'
    },

    // =========================================================
    // اللغة العربية — السنة الخامسة ابتدائي (Grade 5)
    // =========================================================
    {
        task_id: 501,
        subject: 'اللغة العربية',
        grade_level: 5,
        topic: 'المفعول به',
        title: 'المفعول به في الجملة',
        question_text: 'في جملة "قرأَ التلميذُ القصيدةَ"، ما المفعول به؟',
        option_a: 'القصيدةَ',
        option_b: 'التلميذُ',
        option_c: 'قرأَ',
        correct_option: 'A',
        cognitive_skill: 'application',
        error_type_hint: 'الخلط بين الفاعل والمفعول به'
    },
    {
        task_id: 502,
        subject: 'اللغة العربية',
        grade_level: 5,
        topic: 'الحال',
        title: 'الجملة الحالية',
        question_text: 'في جملة "جاء أحمدُ مسرعاً"، كلمة "مسرعاً" هي...',
        option_a: 'حال',
        option_b: 'مفعول به',
        option_c: 'نعت',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'الخلط بين الحال والنعت والمفعول به'
    },
    {
        task_id: 503,
        subject: 'اللغة العربية',
        grade_level: 5,
        topic: 'أنواع الجمل',
        title: 'الجملة الفعلية',
        question_text: 'أيّ من الجمل الآتية جملة فعلية؟',
        option_a: 'نجحَ الطالبُ',
        option_b: 'الطالبُ ناجحٌ',
        option_c: 'نجاحُ الطالبِ مؤكَّدٌ',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'الخلط بين الجملة الاسمية والفعلية'
    },

    // =========================================================
    // الرياضيات — السنة الأولى ابتدائي (Grade 1)
    // =========================================================
    {
        task_id: 1101,
        subject: 'الرياضيات',
        grade_level: 1,
        topic: 'العدّ والأعداد',
        title: 'العدّ من 1 إلى 10',
        question_text: 'كم عدد النجوم: ★★★★★★',
        option_a: '6',
        option_b: '5',
        option_c: '7',
        correct_option: 'A',
        cognitive_skill: 'attention',
        error_type_hint: 'خطأ في العدّ بسبب التسرع أو قلة التركيز'
    },
    {
        task_id: 1102,
        subject: 'الرياضيات',
        grade_level: 1,
        topic: 'الجمع البسيط',
        title: 'جمع أعداد صغيرة',
        question_text: '3 + 4 = ؟',
        option_a: '7',
        option_b: '6',
        option_c: '8',
        correct_option: 'A',
        cognitive_skill: 'memory',
        error_type_hint: 'ضعف في حفظ وقائع الجمع الأساسية'
    },
    {
        task_id: 1103,
        subject: 'الرياضيات',
        grade_level: 1,
        topic: 'المقارنة',
        title: 'الأكبر والأصغر',
        question_text: 'أيّ العددين أكبر: 8 أم 5؟',
        option_a: '8',
        option_b: '5',
        option_c: 'هما متساويان',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'صعوبة في مقارنة الأعداد على خطّ الأعداد'
    },

    // =========================================================
    // الرياضيات — السنة الثانية ابتدائي (Grade 2)
    // =========================================================
    {
        task_id: 1201,
        subject: 'الرياضيات',
        grade_level: 2,
        topic: 'جدول الضرب',
        title: 'ضرب العدد 2',
        question_text: '2 × 5 = ؟',
        option_a: '10',
        option_b: '7',
        option_c: '12',
        correct_option: 'A',
        cognitive_skill: 'memory',
        error_type_hint: 'ضعف في حفظ جدول الضرب 2'
    },
    {
        task_id: 1202,
        subject: 'الرياضيات',
        grade_level: 2,
        topic: 'الطرح',
        title: 'الطرح البسيط',
        question_text: '15 - 8 = ؟',
        option_a: '7',
        option_b: '6',
        option_c: '8',
        correct_option: 'A',
        cognitive_skill: 'application',
        error_type_hint: 'صعوبة في الطرح مع الاستلفاف'
    },
    {
        task_id: 1203,
        subject: 'الرياضيات',
        grade_level: 2,
        topic: 'الأعداد حتى 100',
        title: 'قراءة الأعداد',
        question_text: 'كيف نقرأ العدد 47؟',
        option_a: 'سبعة وأربعون',
        option_b: 'أربع وسبعون',
        option_c: 'أربعة وسبعون',
        correct_option: 'A',
        cognitive_skill: 'memory',
        error_type_hint: 'الخلط في ترتيب الآحاد والعشرات عند القراءة'
    },

    // =========================================================
    // الرياضيات — السنة الثالثة ابتدائي (Grade 3)
    // =========================================================
    {
        task_id: 1301,
        subject: 'الرياضيات',
        grade_level: 3,
        topic: 'جدول الضرب',
        title: 'ضرب العدد 7',
        question_text: '7 × 8 = ؟',
        option_a: '56',
        option_b: '54',
        option_c: '63',
        correct_option: 'A',
        cognitive_skill: 'memory',
        error_type_hint: 'ضعف في حفظ جدول الضرب 7 و 8 — الأصعب إحصائياً'
    },
    {
        task_id: 1302,
        subject: 'الرياضيات',
        grade_level: 3,
        topic: 'القسمة',
        title: 'القسمة البسيطة',
        question_text: '24 ÷ 6 = ؟',
        option_a: '4',
        option_b: '3',
        option_c: '5',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'صعوبة في ربط القسمة بجدول الضرب'
    },
    {
        task_id: 1303,
        subject: 'الرياضيات',
        grade_level: 3,
        topic: 'المسائل الحسابية',
        title: 'مسألة الجمع',
        question_text: 'اشترى علي 12 تفاحة وأعطى أخاه 5. كم بقي معه؟',
        option_a: '7',
        option_b: '17',
        option_c: '6',
        correct_option: 'A',
        cognitive_skill: 'application',
        error_type_hint: 'صعوبة في استخراج العملية الحسابية من نص المسألة'
    },
    {
        task_id: 1304,
        subject: 'الرياضيات',
        grade_level: 3,
        topic: 'الأعداد حتى 1000',
        title: 'قيمة الأرقام',
        question_text: 'في العدد 352، ما قيمة الرقم 5؟',
        option_a: '50',
        option_b: '5',
        option_c: '500',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'الخلط في قيمة المنزلة (الآحاد/العشرات/المئات)'
    },

    // =========================================================
    // الرياضيات — السنة الرابعة ابتدائي (Grade 4)
    // =========================================================
    {
        task_id: 1401,
        subject: 'الرياضيات',
        grade_level: 4,
        topic: 'الكسور',
        title: 'مفهوم الكسر',
        question_text: 'قُسِّمت البيتزا إلى 8 أجزاء متساوية. أكل سامي 3 أجزاء. ما الكسر الذي يمثّله ما أكله؟',
        option_a: '3/8',
        option_b: '8/3',
        option_c: '5/8',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'الخلط بين البسط والمقام في الكسور'
    },
    {
        task_id: 1402,
        subject: 'الرياضيات',
        grade_level: 4,
        topic: 'الكسور',
        title: 'مقارنة الكسور',
        question_text: 'أيّ الكسرين أكبر: 3/4 أم 2/4؟',
        option_a: '3/4',
        option_b: '2/4',
        option_c: 'هما متساويان',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'صعوبة في مقارنة الكسور ذات المقام المشترك'
    },
    {
        task_id: 1403,
        subject: 'الرياضيات',
        grade_level: 4,
        topic: 'الهندسة',
        title: 'محيط المربع',
        question_text: 'محيط مربع طول ضلعه 5 سم يساوي...',
        option_a: '20 سم',
        option_b: '25 سم',
        option_c: '10 سم',
        correct_option: 'A',
        cognitive_skill: 'application',
        error_type_hint: 'الخلط بين المحيط والمساحة، أو نسيان عدد الأضلاع'
    },
    {
        task_id: 1404,
        subject: 'الرياضيات',
        grade_level: 4,
        topic: 'الضرب',
        title: 'الضرب في عدد من رقمين',
        question_text: '23 × 4 = ؟',
        option_a: '92',
        option_b: '82',
        option_c: '96',
        correct_option: 'A',
        cognitive_skill: 'application',
        error_type_hint: 'خطأ في الاحتفاظ (carry) أثناء الضرب'
    },

    // =========================================================
    // الرياضيات — السنة الخامسة ابتدائي (Grade 5)
    // =========================================================
    {
        task_id: 1501,
        subject: 'الرياضيات',
        grade_level: 5,
        topic: 'الأعداد العشرية',
        title: 'قراءة العدد العشري',
        question_text: 'كيف نكتب "ثلاثة وخمسة أعشار" بالأرقام؟',
        option_a: '3.5',
        option_b: '35',
        option_c: '0.35',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'الخلط بين قيمة الكسر العشري والعدد الصحيح'
    },
    {
        task_id: 1502,
        subject: 'الرياضيات',
        grade_level: 5,
        topic: 'النسبة المئوية',
        title: 'حساب النسبة المئوية',
        question_text: 'أصاب تلميذ 16 سؤالاً من 20. ما نسبة نجاحه؟',
        option_a: '80%',
        option_b: '16%',
        option_c: '75%',
        correct_option: 'A',
        cognitive_skill: 'application',
        error_type_hint: 'الخلط في خطوات حساب النسبة المئوية'
    },
    {
        task_id: 1503,
        subject: 'الرياضيات',
        grade_level: 5,
        topic: 'الهندسة',
        title: 'مساحة المستطيل',
        question_text: 'مستطيل طوله 8 سم وعرضه 3 سم. ما مساحته؟',
        option_a: '24 سم²',
        option_b: '22 سم²',
        option_c: '11 سم²',
        correct_option: 'A',
        cognitive_skill: 'application',
        error_type_hint: 'الخلط بين المحيط والمساحة أو خطأ في الضرب'
    },
    {
        task_id: 1504,
        subject: 'الرياضيات',
        grade_level: 5,
        topic: 'القسمة على عدد من رقمين',
        title: 'القسمة المطولة',
        question_text: '144 ÷ 12 = ؟',
        option_a: '12',
        option_b: '14',
        option_c: '11',
        correct_option: 'A',
        cognitive_skill: 'logic',
        error_type_hint: 'ضعف في تقدير الحاصل أثناء القسمة المطوّلة'
    },
    {
        task_id: 1505,
        subject: 'الرياضيات',
        grade_level: 5,
        topic: 'المسائل المركبة',
        title: 'مسألة متعددة الخطوات',
        question_text: 'ثمن الكراس 45 دج وثمن القلم 20 دج. اشترى محمد 3 كراسات وقلمين. كم دفع؟',
        option_a: '175 دج',
        option_b: '155 دج',
        option_c: '195 دج',
        correct_option: 'A',
        cognitive_skill: 'application',
        error_type_hint: 'صعوبة في المسائل متعددة الخطوات، نسيان عملية أو خطأ في الترتيب'
    }
];

/**
 * Filters tasks from the curriculum bank.
 * @param {Object} filters - { subject, grade_level, topic, cognitive_skill }
 * @returns {Array} matching tasks
 */
function getTasks(filters = {}) {
    let results = TASKS;
    if (filters.subject) {
        results = results.filter(t => t.subject === filters.subject);
    }
    if (filters.grade_level) {
        results = results.filter(t => t.grade_level === parseInt(filters.grade_level));
    }
    if (filters.topic) {
        results = results.filter(t => t.topic.includes(filters.topic));
    }
    if (filters.cognitive_skill) {
        results = results.filter(t => t.cognitive_skill === filters.cognitive_skill);
    }
    return results;
}

/**
 * Returns a single task by its ID.
 */
function getTaskById(task_id) {
    return TASKS.find(t => t.task_id === parseInt(task_id)) || null;
}

/**
 * Returns a prioritized set of daily tasks for a student based on their LearningDNA.
 * Weakest cognitive skill gets the most tasks.
 */
function getDailyTasks(grade_level, subject, learningDna, count = 5) {
    const skillMap = {
        memory: learningDna.memory_score,
        logic: learningDna.logic_score,
        reading_speed: learningDna.reading_speed_score,
        attention: learningDna.attention_score,
        application: learningDna.application_score
    };

    // Sort skills from weakest to strongest
    const sortedSkills = Object.entries(skillMap).sort((a, b) => a[1] - b[1]);
    const weakestSkill = sortedSkills[0][0];

    let pool = getTasks({ subject, grade_level });

    // Prioritize tasks targeting weakest skill, then shuffle the rest
    const prioritized = pool.filter(t => t.cognitive_skill === weakestSkill);
    const rest = pool.filter(t => t.cognitive_skill !== weakestSkill)
        .sort(() => Math.random() - 0.5);

    const combined = [...prioritized, ...rest].slice(0, count);

    // If not enough tasks for this grade, fill from adjacent grade
    if (combined.length < count) {
        const adjacent = getTasks({ subject, grade_level: grade_level > 1 ? grade_level - 1 : grade_level + 1 })
            .filter(t => !combined.find(c => c.task_id === t.task_id))
            .slice(0, count - combined.length);
        combined.push(...adjacent);
    }

    return combined;
}

module.exports = { getTasks, getTaskById, getDailyTasks };
