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
