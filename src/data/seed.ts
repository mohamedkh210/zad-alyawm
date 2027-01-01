import type { AppState, Category, KnowledgeNote } from '../types';

export const STORAGE_KEY = 'zad_alyawm_v1';

export function todayStr(offsetDays = 0): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatArabicDate(iso?: string): string {
  if (!iso) return '';
  const today = todayStr(0);
  const tomorrow = todayStr(1);
  if (iso <= today) return 'مستحقة اليوم';
  if (iso === tomorrow) return 'غداً';
  const diff = Math.round(
    (new Date(`${iso}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86400000
  );
  if (diff <= 7) return `بعد ${diff} أيام`;
  return new Date(`${iso}T12:00:00`).toLocaleDateString('ar-EG', {
    day: 'numeric',
    month: 'short',
  });
}

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'work', name: 'مجال شغلي', emoji: '💼', color: '#2563eb' },
  { id: 'fiqh', name: 'فقهية', emoji: '⚖️', color: '#165c4b' },
  { id: 'deen', name: 'دينية', emoji: '🕌', color: '#b87d1a' },
  { id: 'life', name: 'الحياة عموماً', emoji: '🌿', color: '#0f766e' },
  { id: 'parenting', name: 'التربية', emoji: '👨‍👩‍👧‍👦', color: '#be4b68' },
  { id: 'trade', name: 'التجارة والمعاملات', emoji: '🤝', color: '#9a4d22' },
];

export function createSeedNotes(): KnowledgeNote[] {
  return [
    {
      id: 'work-elec-3phase-1',
      categoryId: 'work',
      title: 'ليه بنشتغل بـ 3 فاز (Three Phase) ومش 2 أو 4 فاز؟',
      body: 'كثير يظن إن السبب هو ثبات القدرة فقط، لكن القدرة بتكون ثابتة فعلاً في نظام الفازتين (2-Phase بزاوية 90°) لأن كل فازة بتعوّض التانية!\nالمشكلة في الفازتين هي سلك الرجوع (النيوترال): حتى مع اتزان الأحمال لا يتلاشى تيار الرجوع، فنحتاج سلك رجوع مشترك (أو 4 أسلاك).\nأما في الـ 3 فاز (بزاوية 120°)، فعند اتزان الأحمال يكون مجموع التيارات اللحظية في أي لحظة = صفر (Σi = 0 A)، مثلاً:\n• R = +10 A ، Y = -5 A ، B = -5 A ← المجموع 0 A\n• R = +9.4 A ، Y = -1.8 A ، B = -7.6 A ← المجموع 0 A\nلذلك تعمل كل فازة كمسار رجوع للأخريين وننقل الكهرباء بـ 3 أسلاك فقط (R, Y, B) بدون نيوترال — وهو أقل عدد فازات يحقق قدرة ثابتة وأقل تكلفة أسلاك مقارنة بـ 4 فاز أو أكثر.',
      takeaway: 'الـ 3 فاز هو أقل نظام يحقق معاً: قدرة لحظية ثابتة + Σi = 0 A (نقل بـ 3 أسلاك فقط بدون نيوترال وبأقل تكلفة).',
      source: 'م. محمد طارق — فضفضة هندسية | ٥ (#مهندس_محمد_طارق) — https://www.facebook.com/share/r/1AD4sJJ97u/',
      isUserAdded: true,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(0),
      createdAt: todayStr(0),
    },
    {
      id: 'work-elec-to-1',
      categoryId: 'work',
      title: 'اختصار مكتب فني (1/10): SD — Shop Drawing',
      body: 'SD تعني Shop Drawing (الرسومات التنفيذية / رسومات الورشة).\nهي اللوحات التفصيلية الدقيقة التي يعدّها مهندس المكتب الفني للمقاول موضحاً عليها المقاسات، المسارات، المناسيب، والتفاصيل الفنية اللازمة للتنفيذ الفعلي في الموقع، وتُقدَّم للاستشاري للاعتماد قبل البدء في العمل.',
      takeaway: 'لا يبدأ التنفيذ في الموقع إلا بعد اعتماد لوحات الـ Shop Drawing (SD) من الاستشاري بختم Code A أو Code B.',
      source: 'م. محمد حسن (Dar-in Design Studio) — https://www.facebook.com/share/r/1GGuSDMwBT/',
      isUserAdded: true,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(0),
      createdAt: todayStr(0),
    },
    {
      id: 'work-elec-to-2',
      categoryId: 'work',
      title: 'اختصار مكتب فني (2/10): IFC — Issued For Construction',
      body: 'IFC تعني Issued For Construction (نسخة للتنفيذ).\nهي اللوحات التصميمية النهائية المعتمدة الصادرة من الاستشاري للمقاول ليبني عليها لوحات الـ Shop Drawing ويبدأ التخطيط والتنفيذ، وتحل محل نسخ التصميم المبدئي أو العطاء (Tender Drawings).',
      takeaway: 'تأكد دائماً أنك تعمل على أحدث إصدار (Latest Revision) من لوحات الـ IFC قبل إعداد أي حصر أو شوب دروينج.',
      source: 'م. محمد حسن (Dar-in Design Studio) — https://www.facebook.com/share/r/1GGuSDMwBT/',
      isUserAdded: true,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(0),
      createdAt: todayStr(0),
    },
    {
      id: 'work-elec-to-3',
      categoryId: 'work',
      title: 'اختصار مكتب فني (3/10): BOQ — Bill of Quantities',
      body: 'BOQ تعني Bill of Quantities (جدول الكميات والمقايسة).\nهو المستند التعاقدي الذي يضم توصيف كل بند في المشروع، وحدة القياس، الكمية التقديرية، وسعر الوحدة والإجمالي، ويُستخدم في التسعير والمناقصات وإعداد المستخلصات.',
      takeaway: 'اربط دائماً بين توصيف البند في الـ BOQ والمواصفات الفنية (Specs) واللوحات لتفادي أي بنود محمّلة غير محسوبة.',
      source: 'م. محمد حسن (Dar-in Design Studio) — https://www.facebook.com/share/r/1GGuSDMwBT/',
      isUserAdded: true,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(1),
      createdAt: todayStr(0),
    },
    {
      id: 'work-elec-to-4',
      categoryId: 'work',
      title: 'اختصار مكتب فني (4/10): MIR — Material Inspection Request',
      body: 'MIR تعني Material Inspection Request (طلب فحص مواد).\nهو الطلب الرسمي الذي يقدمه المقاول للاستشاري لفحص الخامات والمهمات المورّدة للموقع (مثل الكابلات، اللوحات، الكشافات) والتأكد من مطابقتها لاعتماد المواد (MAR/Submittal) وسلامتها قبل التركيب.',
      takeaway: 'لا تصرف أو تركّب أي خامة في الموقع قبل اعتماد الـ MIR الخاص بها مع إرفاق إذن التوريد وشهادة الاختبار.',
      source: 'م. محمد حسن (Dar-in Design Studio) — https://www.facebook.com/share/r/1GGuSDMwBT/',
      isUserAdded: true,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(1),
      createdAt: todayStr(0),
    },
    {
      id: 'work-elec-to-5',
      categoryId: 'work',
      title: 'اختصار مكتب فني (5/10): WIR — Work Inspection Request',
      body: 'WIR تعني Work Inspection Request (طلب فحص عمل / استلام أعمال).\nهو الطلب الرسمي المقدم من المقاول للاستشاري لمعاينة واستلام بند تم تنفيذه في الموقع (مثل تأسيس مواسير، سحب كابلات، تركيب لوحات) والتأكد من مطابقته للوحات المعتمدة وأصول الصناعة.',
      takeaway: 'اعتماد الـ WIR هو المستند الأساسي الذي يثبت تنفيذ البند ويُرفق لاحقاً لصرف المستخلص (IPC).',
      source: 'م. محمد حسن (Dar-in Design Studio) — https://www.facebook.com/share/r/1GGuSDMwBT/',
      isUserAdded: true,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(2),
      createdAt: todayStr(0),
    },
    {
      id: 'work-elec-to-6',
      categoryId: 'work',
      title: 'اختصار مكتب فني (6/10): RFI — Request For Information',
      body: 'RFI تعني Request For Information (استفسار فني).\nهو خطاب رسمي يرسله المقاول للاستشاري لطلب توضيح أو قرار فني عند وجود تعارض بين اللوحات (مثلاً معماري وكهرباء)، أو نقص تفاصيل، أو غموض في المواصفات أو الـ BOQ.',
      takeaway: 'اكتب الـ RFI بصياغة واضحة مرفقة بلقطة من اللوحة واقترح حلاً عملياً لتسريع رد الاستشاري.',
      source: 'م. محمد حسن (Dar-in Design Studio) — https://www.facebook.com/share/r/1GGuSDMwBT/',
      isUserAdded: true,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(2),
      createdAt: todayStr(0),
    },
    {
      id: 'work-elec-to-7',
      categoryId: 'work',
      title: 'اختصار مكتب فني (7/10): NCR — Non Conformance Report',
      body: 'NCR تعني Non Conformance Report (تقرير عدم مطابقة).\nهو تقرير رسمي يصدره الاستشاري أو مهندس الجودة (QA/QC) عند اكتشاف تنفيذ عمل مخالف للمواصفات أو اللوحات المعتمدة أو استخدام مواد غير معتمدة، ويُلزم المقاول بتقديم إجراء تصحيحي (Corrective Action) لإغلاقه.',
      takeaway: 'لا تترك أي NCR مفتوحاً؛ أغلقه سريعاً بخطة تصحيح معتمدة حتى لا يوقف استلام الأعمال أو المستخلص.',
      source: 'م. محمد حسن (Dar-in Design Studio) — https://www.facebook.com/share/r/1GGuSDMwBT/',
      isUserAdded: true,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(3),
      createdAt: todayStr(0),
    },
    {
      id: 'work-elec-to-8',
      categoryId: 'work',
      title: 'اختصار مكتب فني (8/10): VO — Variation Order',
      body: 'VO تعني Variation Order (أمر تغيير / أمر إسناد تعديلي).\nهو مستند تعاقدي رسمي يصدر عند إضافة بنود جديدة، أو حذف بنود، أو تعديل مواصفات أو كميات خارج نطاق العقد الأصلي، ويحدد الأثر المالي (التكلفة) والزمني (المدة الإضافية) لهذا التغيير.',
      takeaway: 'وثّق أي تعديل يطلبه المالك أو الاستشاري فورياً ولا تعتمد على الاتفاق الشفهي لحفظ حقك في الـ VO.',
      source: 'م. محمد حسن (Dar-in Design Studio) — https://www.facebook.com/share/r/1GGuSDMwBT/',
      isUserAdded: true,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(3),
      createdAt: todayStr(0),
    },
    {
      id: 'work-elec-to-9',
      categoryId: 'work',
      title: 'اختصار مكتب فني (9/10): IPC — Interim Payment Certificate',
      body: 'IPC تعني Interim Payment Certificate (المستخلص الجاري).\nهو شهادة الدفع الدورية (عادة شهرياً) التي يُعدّها مهندس المكتب الفني بحصر الكميات المنفذة والمعتمدة في الموقع (بناءً على الـ WIR والـ MIR) لصرف مستحقات المقاول المالية بعد مراجعة الاستشاري والمالك.',
      takeaway: 'جهّز شيت الحصر (Quantity Survey) وملف الاعتمادات أولاً بأول حتى يعتمد الـ IPC بدون خصومات أو تأخير.',
      source: 'م. محمد حسن (Dar-in Design Studio) — https://www.facebook.com/share/r/1GGuSDMwBT/',
      isUserAdded: true,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(4),
      createdAt: todayStr(0),
    },
    {
      id: 'work-elec-to-10',
      categoryId: 'work',
      title: 'اختصار مكتب فني (10/10): AS-BUILT — As-Built Drawings',
      body: 'AS-BUILT تعني As-Built Drawings (رسومات ما تم تنفيذه على الطبيعة).\nهي اللوحات النهائية التي يسلّمها المقاول في نهاية المشروع وتوثّق بدقة كل ما تم تنفيذه فعلياً في الموقع بما يشمل أي تعديلات طرأت أثناء التنفيذ (مسارات كابلات، لوحات، مناسيب) لتُستخدم لاحقاً في التشغيل والصيانة.',
      takeaway: 'حدّث لوحات الـ As-Built أولاً بأول أثناء التنفيذ (Red-Line Markups) بدلاً من تجميعها في نهاية المشروع.',
      source: 'م. محمد حسن (Dar-in Design Studio) — https://www.facebook.com/share/r/1GGuSDMwBT/',
      isUserAdded: true,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(4),
      createdAt: todayStr(0),
    },
    {
      id: 'work-elec-trunk-1',
      categoryId: 'work',
      title: 'حساب أبعاد الكابل ترانك ونسبة الامتلاء (Cable Trunk Sizing)',
      body: 'توصي الأكواد القياسية (BS 7671 / IEC) ألا تتجاوز نسبة امتلاء الكابل ترانك (Filling Ratio / Space Factor) 45% من مساحته الداخلية لكابلات الباور (و40%–45% لكابلات الداتا للتهوية والتوسع المستقبلي).\nخطوات الحساب:\n1) مساحة الكابل الواحد بالعزل = π × D² ÷ 4 (حيث D القطر الخارجي من الكتالوج).\n2) اجمع مساحات كل الكابلات = A_total.\n3) أقل مساحة مطلوبة للترانك = A_total ÷ 0.45، ثم اختر أقرب مقاس قياسي أكبر.',
      takeaway: 'تذكر دائماً: المساحة المطلوبة للترانك = مجموع مساحات الكابلات ÷ 0.45 (بنسبة امتلاء 45% كحد أقصى).',
      source: 'م. أحمد ماهر (#ahmed_maher_elec) • أكواد BS 7671 / IEC — https://www.facebook.com/share/v/1QcbukHRVE/',
      isUserAdded: true,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(0),
      createdAt: todayStr(0),
    },
    {
      id: 'work-elec-trunk-2',
      categoryId: 'work',
      title: 'أمثلة عملية لحساب مقاس الكابل ترانك (داتا وباور)',
      body: 'مثال 1 (كابلات داتا): 20 كابل Cat6 بقطر خارجي 6.5 مم.\n• مساحة الكابل = 3.14 × (6.5)² ÷ 4 ≈ 33.2 مم².\n• إجمالي المساحة = 20 × 33.2 = 664 مم².\n• مساحة الترانك المطلوبة (÷ 0.45) ≈ 1475 مم² ← نختار مقاس قياسي 50×50 مم (2500 مم²).\n\nمثال 2 (كابلات باور): 4 كابلات بقطر خارجي 22 مم.\n• مساحة الكابل ≈ 380 مم²، والإجمالي = 1520 مم².\n• المطلوب (÷ 0.45) ≈ 3379 مم² ← نختار مقاس 100×50 مم (5000 مم²).',
      takeaway: 'استخدم دائماً القطر الخارجي الكامل للكابل (Overall Diameter) من الكتالوج وليس مساحة النحاس فقط.',
      source: 'م. أحمد ماهر (#ahmed_maher_elec) • تطبيق قياسي BS 7671 — https://www.facebook.com/share/v/1QcbukHRVE/',
      isUserAdded: true,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(0),
      createdAt: todayStr(0),
    },
    {
      id: 'work-elec-panels-1',
      categoryId: 'work',
      title: 'اشتراطات تركيب وتوزيع اللوحات الكهربية داخل غرف الكهرباء',
      body: 'عند توزيع وتركيب اللوحات الكهربية داخل غرف الكهرباء يجب الالتزام بمسافات الخلوص التالية:\n• في حالة تركيب اللوحات على حائط واحد (صف واحد مقابل حائط فارغ): أقل مسافة خلوص أمام اللوحات 100 سم (MIN. 100 cm).\n• في حالة تركيب اللوحات على حائطين متقابلين (صفان متقابلان): أقل مسافة خلوص بين صفي اللوحات 120 سم (MIN. 120 cm).\n• المسافة الفاصلة بين كل لوحة والأخرى (خلوص جانبي للتهوية والكابلات): 20 سم.',
      takeaway: 'راجع أبعاد غرفة الكهرباء قبل اعتماد الشوب دروينج: 100 سم لصف واحد، 120 سم لصفين متقابلين، و20 سم بين اللوحات.',
      source: 'م. أحمد ماهر (#ahmed_maher_elec) — https://www.facebook.com/share/r/1DD2isHRzh/',
      isUserAdded: true,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(0),
      createdAt: todayStr(0),
    },
    {
      id: 'seed-work-1',
      categoryId: 'work',
      title: 'قاعدة الـ 80/20 (مبدأ باريتو) في الإنتاجية',
      body: 'غالباً 20% فقط من مهامك اليومية هي التي تصنع 80% من النتائج الحقيقية في شغلك. الانشغال المستمر بمهام صغيرة لا يعني الإنجاز.',
      takeaway: 'قبل ما تبدأ يومك، حدد أهم مهمتين فقط وأنجزهما قبل فتح الرسائل أو الاجتماعات.',
      source: 'مبادئ إدارة العمل',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(0),
    },
    {
      id: 'seed-work-2',
      categoryId: 'work',
      title: 'توثيق الحلول يوفر عليك ساعات مستقبلاً',
      body: 'أي مشكلة تحلها في شغلك واستغرقت منك أكثر من 20 دقيقة، اكتب خطوات حلها في ملاحظة قصيرة. الذاكرة تخون، لكن الملاحظة المنظمة تبقى كنزاً مهنياً.',
      takeaway: 'أضف هنا في قسم "مجال شغلي" آخر معلومة عملية تعلمتها في عملك هذا الأسبوع.',
      source: 'عادات المحترفين',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(1),
    },
    {
      id: 'seed-work-3',
      categoryId: 'work',
      title: 'الوضوح في التواصل يختصر نصف الأخطاء',
      body: 'عند طلب مهمة أو تسليمها، اذكر بوضوح 3 عناصر: المطلوب بالضبط، موعد التسليم، ومعيار القبول. الافتراضات غير المعلنة هي السبب الأول لسوء الفهم المهني.',
      takeaway: 'اختم أي اتفاق شفهي في الشغل برسالة ملخصة من 3 أسطر.',
      source: 'مهارات التواصل المهني',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(4),
    },
    {
      id: 'seed-fiqh-1',
      categoryId: 'fiqh',
      title: 'قاعدة فقهية: اليقين لا يزول بالشك',
      body: 'من أعظم القواعد الفقهية الخمس الكبرى: ما ثبت بيقين لا يُرفع بمجرد شك طارئ. فمن تيقن الطهارة ثم شك هل أحدث أم لا، فهو على طهارته، والعكس بالعكس.',
      takeaway: 'لا تلتفت للوساوس في الوضوء أو الصلاة وابنِ دائماً على ما تيقنته.',
      source: 'الأشباه والنظائر — القواعد الفقهية',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(0),
    },
    {
      id: 'seed-fiqh-2',
      categoryId: 'fiqh',
      title: 'مدة المسح على الخفين أو الجوربين',
      body: 'يجوز المسح على الجوربين الساترين للقدمين إذا لُبسا على طهارة كاملة؛ ويمتد المسح يوماً وليلة (24 ساعة) للمقيم، وثلاثة أيام بلياليها (72 ساعة) للمسافر، وتبدأ المدة من أول مسحة بعد الحدث.',
      takeaway: 'بداية حساب الـ 24 ساعة تكون من أول مسح بعد انتقاض الوضوء، لا من وقت اللبس.',
      source: 'الفقه الميسر',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(2),
    },
    {
      id: 'seed-fiqh-3',
      categoryId: 'fiqh',
      title: 'الأصل في المعاملات والعادات الإباحة',
      body: 'في الشريعة قاعدة عظيمة: الأصل في العبادات التوقيف (لا يُشرع إلا بدليل)، بينما الأصل في المعاملات والعادات الإباحة حتى يرد دليل التحريم كالربا أو الغرر أو الظلم.',
      takeaway: 'هذا يوسع دائرة الابتكار في التجارة والعمل طالما خلت من المحرمات الشرعية.',
      source: 'قواعد فقه المعاملات',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(5),
    },
    {
      id: 'seed-deen-1',
      categoryId: 'deen',
      title: 'أحب الأعمال إلى الله أدومها وإن قلّ',
      body: 'السر في الاستقامة ليس في الحماس المؤقت ثم الانقطاع، بل في ورد يومي صغير ثابت: صفحتان من القرآن، ركعتان في جوف الليل، أو أذكار الصباح والمساء بانتظام.',
      takeaway: 'اختر عملاً صالحاً بسيطاً تلتزم به كل يوم مهما كان جدولك مزدحماً.',
      source: 'صحيح البخاري ومسلم',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(0),
    },
    {
      id: 'seed-deen-2',
      categoryId: 'deen',
      title: 'الفرق بين الرزق والبركة',
      body: 'الرزق هو المقدار الذي يدخل يدك، أما البركة فهي الأثر والسكينة والكفاية التي يضعها الله فيه. قد يكفي القليل المبارك ما لا يكفيه الكثير المنزوع البركة.',
      takeaway: 'استجلب البركة بالصدقة، وصلة الرحم، والصدق في البيع والشراء، والبكور.',
      source: 'خواطر إيمانية',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(3),
    },
    {
      id: 'seed-deen-3',
      categoryId: 'deen',
      title: 'جبر الخواطر عبادة عظيمة',
      body: 'كلمة طيبة، ابتسامة صادقة، أو سؤال عن حال شخص يمر بضيق قد تكون سبباً في تفريج كربته ورفع درجاتك. النبي ﷺ كان يُدخل السرور على قلوب الصغار والكبار بأبسط الكلمات.',
      takeaway: 'ابعث اليوم رسالة طيبة لشخص لم تتواصل معه منذ فترة.',
      source: 'هدي النبوة',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(6),
    },
    {
      id: 'seed-life-1',
      categoryId: 'life',
      title: 'قاعدة الدقيقتين للتغلب على التسويف',
      body: 'إذا كان هناك أمر يستغرق أقل من دقيقتين (رد سريع، ترتيب مكتب، تدوين فكرة)، افعله فوراً ولا تؤجله. تأجيل المهام الصغيرة يراكم ضغطاً ذهنياً أكبر بكثير من وقت تنفيذها.',
      takeaway: 'طبّقها الآن على مهمة صغيرة مؤجلة من الصباح.',
      source: 'فن الإنجاز بدون توتر',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(1),
    },
    {
      id: 'seed-life-2',
      categoryId: 'life',
      title: 'الإنصات الفعّال أقوى مهارة اجتماعية',
      body: 'أغلب الناس لا يستمعون ليفهموا، بل يستمعون ليجهزوا الرد. عندما تنصت باهتمام حقيقي وتعيد صياغة ما فهمته، تزداد ثقة الآخرين بك وتقل الخلافات بشكل ملحوظ.',
      takeaway: 'في محادثتك القادمة، استمع حتى ينهي المتحدث كلامه تماماً قبل أن تبدأ بالرد.',
      source: 'مهارات التواصل الإنساني',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(4),
    },
    {
      id: 'seed-life-3',
      categoryId: 'life',
      title: 'تأثير التراكم اليومي (1% أفضل)',
      body: 'تحسن بسيط بنسبة 1% يومياً يبدو غير مرئي في الأسبوع الأول، لكنه يصنع فرقاً هائلاً خلال سنة كاملة. قراءة معلومة واحدة يومياً تعني 365 معلومة جديدة كل عام.',
      takeaway: 'حافظ على سلسلة أيامك هنا ولو بمعلومة واحدة يومياً.',
      source: 'العادات الذرية',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(7),
    },
    {
      id: 'seed-par-1',
      categoryId: 'parenting',
      title: 'امدح الجهد والسلوك لا الصفة الثابتة',
      body: 'بدلاً من قول "أنت ذكي جداً"، قل "أعجبني اجتهادك ومحاولتك حتى حللت المسألة". مدح الجهد يزرع عقلية النمو ويجعل الطفل لا يخاف من التحديات أو الأخطاء.',
      takeaway: 'عندما ينجز طفلك شيئاً اليوم، اشكر فيه تحديداً المحاولة والصبر.',
      source: 'التربية الحديثة',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(2),
    },
    {
      id: 'seed-par-2',
      categoryId: 'parenting',
      title: 'القدوة الصامتة أبلغ من ألف نصيحة',
      body: 'الأطفال يقلدون ما يرونه في تصرفاتنا وقت الغضب والهدوء أكثر مما يسمعونه في النصائح المباشرة. طريقتك في الاعتذار عند الخطأ تعلّمهم الشجاعة والاحترام.',
      takeaway: 'اسأل نفسك: لو تصرف ابني بنفس طريقتي اليوم، هل سأكون راضياً؟',
      source: 'أصول التربية بالقدوة',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(5),
    },
    {
      id: 'seed-par-3',
      categoryId: 'parenting',
      title: '15 دقيقة حضور كامل يومياً تصنع فارقاً',
      body: 'ربع ساعة يومياً تجلس فيها مع طفلك بدون هاتف، تستمع لحكاياته وتشاركه اللعب، تعزز أمانه النفسي وتقوّي علاقتكما أكثر من ساعات طويلة مع انشغال الذهن.',
      takeaway: 'خصص وقتاً ثابتاً يومياً يكون الهاتف فيه بعيداً تماماً.',
      source: 'التربية الإيجابية',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(8),
    },
    {
      id: 'seed-trade-1',
      categoryId: 'trade',
      title: 'البيّعان بالخيار ما لم يتفرقا — والصدق بركة',
      body: 'الشفافية في بيان عيوب السلعة أو حدود الخدمة قد تبدو خسارة لصفقة واحدة، لكنها تبني سمعة تجارية تدرّ عليك عشرات العملاء الدائمين وتنزل البركة في مالك.',
      takeaway: 'اجعل الصدق والوضوح في الشروط مبدأً ثابتاً قبل إتمام أي معاملة.',
      source: 'فقه التجارة والمعاملات',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(1),
    },
    {
      id: 'seed-trade-2',
      categoryId: 'trade',
      title: 'اكتب الديون والاتفاقات المالية مهما كانت القرابة',
      body: 'أطول آية في القرآن الكريم جاءت لتؤكد توثيق الديون والمعاملات بالكتابة. التوثيق لا يعني سوء الظن، بل يحفظ الحقوق ويمنع النسيان والخلاف بين الأحبة والشركاء.',
      takeaway: 'لا تترك أي مبلغ آجل أو شراكة بدون توثيق واضح للمبلغ والموعد.',
      source: 'سورة البقرة — آية الدَّين',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(3),
    },
    {
      id: 'seed-trade-3',
      categoryId: 'trade',
      title: 'الربح الحقيقي في العميل العائد لا في الصفقة الواحدة',
      body: 'تكلفة جذب عميل جديد أعلى بكثير من الحفاظ على عميل حالي. خدمة ما بعد البيع، وسرعة حل الشكاوى، والسماحة في التعامل تحوّل العميل إلى مسوّق دائم لك.',
      takeaway: 'اسأل عميلك بعد التسليم عن رأيه وتجربته — هذه الخطوة البسيطة تميزك عن 90% من السوق.',
      source: 'أساسيات التجارة الناجحة',
      isUserAdded: false,
      favorite: false,
      reviewCount: 0,
      intervalDays: 1,
      nextReviewDate: todayStr(6),
    },
  ];
}

export function defaultState(): AppState {
  return {
    categories: DEFAULT_CATEGORIES,
    notes: createSeedNotes(),
    settings: {
      dailyGoal: 3,
      reminderTime: '09:00',
      theme: 'light',
    },
    stats: {
      streak: 0,
      lastActiveDate: null,
      totalReviews: 0,
      reviewedTodayDate: todayStr(0),
      reviewedTodayCount: 0,
    },
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.notes) || !Array.isArray(parsed.categories)) {
      return defaultState();
    }
    const today = todayStr(0);
    if (parsed.stats.reviewedTodayDate !== today) {
      const yesterday = todayStr(-1);
      if (parsed.stats.lastActiveDate && parsed.stats.lastActiveDate < yesterday) {
        parsed.stats.streak = 0;
      }
      parsed.stats.reviewedTodayDate = today;
      parsed.stats.reviewedTodayCount = 0;
    }
    // Auto-merge any newly added notes from updates that aren't in localStorage yet
    const existingIds = new Set(parsed.notes.map((n) => n.id));
    const newlyAdded = createSeedNotes().filter(
      (n) => n.id.startsWith('work-elec-') && !existingIds.has(n.id)
    );
    if (newlyAdded.length > 0) {
      parsed.notes = [...newlyAdded, ...parsed.notes];
    }
    return parsed;
  } catch {
    return defaultState();
  }
}
