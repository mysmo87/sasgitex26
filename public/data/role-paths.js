/* =====================================================================
   SAS GITEX 2026 KIOSK — AI LEARNING PATHS BY ROLE (content layer)

   The AI Learning Paths page is modelled on SAS's role-based training page
   (https://www.sas.com/en_us/training/overview.html, checked on `reviewedOn`): five roles (the
   Programmer / Clinical Trials Programmer role was removed on request), each with a short description and the learning paths, courses or tutorial recommended for it.

   On screen the content is provider-neutral, as requested: names, descriptions and labels do
   not mention SAS or its products, and no salary or labour-market figures are shown. Each link
   (the visitor's QR code) still opens the original page on learn.sas.com or YouTube. The links
   were opened on `reviewedOn`: the learning paths are learning subscriptions with a free trial.
   Re-check before an event, because the provider changes its catalogue and prices.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SAS_ROLE_PATHS = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SUB = 'subscription';
  const L = 'https://learn.sas.com/totara/program/view.php?id=';

  const UI = {
    kicker: { en: 'Explore AI Destinations', ar: 'استكشف وجهات الذكاء الاصطناعي' },
    title: { en: 'AI Learning Paths', ar: 'مسارات تعلّم الذكاء الاصطناعي' },
    text: { en: 'Explore training tailored to your role. Choose a role to see what the job involves and where to start.', ar: 'استكشف التدريب المصمم لدورك. اختر دوراً لتتعرف على طبيعة العمل ومن أين تبدأ.' },
    roles: { en: 'Roles', ar: 'الأدوار' },
    getStarted: { en: 'Is this you? Let’s get started.', ar: 'هل هذا أنت؟ لنبدأ.' },
    types: {
      path: { en: 'Learning path', ar: 'مسار تعليمي' },
      course: { en: 'Course', ar: 'دورة' },
      video: { en: 'Video tutorial', ar: 'فيديو تعليمي' }
    },
    costs: {
      subscription: { en: 'Learning subscription · free trial', ar: 'اشتراك تعليمي · تجربة مجانية' },
      inSubscription: { en: 'Part of the Analytics Administration subscription', ar: 'ضمن اشتراك إدارة أنظمة التحليلات' },
      free: { en: 'Free video', ar: 'فيديو مجاني' },
      unknown: { en: 'See the course page for access', ar: 'راجع صفحة الدورة لمعرفة طريقة الوصول' }
    },
    access: { en: 'Access', ar: 'الوصول' },
    open: { en: 'Open on your phone', ar: 'افتحه على هاتفك' },
    scan: { en: 'Scan to open it on your phone', ar: 'امسح الرمز لفتحه على هاتفك' },
    openPage: { en: 'Open the page', ar: 'فتح الصفحة' },
    external: { en: 'Online training. Content, prices and certificates are set by the training provider and may change.', ar: 'تدريب عبر الإنترنت، والمحتوى والأسعار والشهادات يحددها مقدم التدريب وقد تتغير.' },
    notSure: { en: 'Not sure where to start?', ar: 'لست متأكداً من أين تبدأ؟' },
    notSureText: { en: 'Answer three quick questions and get a personalized learning journey with your own AI Learning Passport.', ar: 'أجب عن ثلاثة أسئلة سريعة واحصل على رحلة تعلّم مخصصة مع جواز تعلّم الذكاء الاصطناعي الخاص بك.' },
    startJourney: { en: 'Start My AI Journey', ar: 'ابدأ رحلتي في الذكاء الاصطناعي' },
    curated: { en: 'Also on this kiosk: curated AI tracks', ar: 'أيضاً على هذا الجهاز: مسارات ذكاء اصطناعي منتقاة' },
    curatedText: { en: 'Courses from leading providers, grouped by topic.', ar: 'دورات من مزوّدين رائدين، مجمّعة حسب الموضوع.' }
  };

  const ROLES = [
    {
      id: 'data-scientist', icon: 'insight', accent: '#7fb2ff',
      title: { en: 'Data Scientist', ar: 'عالم بيانات' },
      lead: { en: 'If your superpower is turning data into insights, a career in data science is for you.', ar: 'إذا كانت قوتك الخارقة تحويل البيانات إلى رؤى، فإن مسيرة علوم البيانات تناسبك.' },
      text: { en: 'Data scientists work with structured and unstructured data, build and test models with AI, and share their work with technical and nontechnical audiences. These courses give you the skills you need to succeed.', ar: 'يعمل علماء البيانات مع البيانات المنظمة وغير المنظمة، ويبنون النماذج ويختبرونها بالذكاء الاصطناعي، ويشاركون نتائجهم مع الجمهور التقني وغير التقني. وتمنحك هذه الدورات المهارات التي تحتاجها للنجاح.' },
      items: [
        { type: 'path', cost: SUB, url: L + '19', title: { en: 'Advanced Programming Professional', ar: 'محترف البرمجة المتقدمة' },
          text: { en: 'Includes everything that you need to master advanced programming and data analytics techniques while working towards an Advanced Programming Professional certification.', ar: 'يتضمن كل ما تحتاجه لإتقان تقنيات البرمجة المتقدمة وتحليل البيانات أثناء سعيك للحصول على شهادة محترف البرمجة المتقدمة.' } },
        { type: 'path', cost: SUB, url: L + '167', title: { en: 'AI for Machine Learning Engineers', ar: 'الذكاء الاصطناعي لمهندسي تعلّم الآلة' },
          text: { en: 'For data scientists, statisticians, modelers, machine learning engineers, and others who use large data and complex analytics to drive mission-critical decisions. The subscription provides the learning and tools you need to effectively manage all aspects of the analytics lifecycle, from data to modeling to deployment.', ar: 'لعلماء البيانات والإحصائيين ومطوري النماذج ومهندسي تعلّم الآلة وغيرهم ممن يستخدمون البيانات الضخمة والتحليلات المعقدة لاتخاذ قرارات حاسمة. ويوفر الاشتراك التعلّم والأدوات اللازمة لإدارة جميع مراحل دورة حياة التحليلات بفعالية، من البيانات إلى النمذجة إلى النشر.' } },
        { type: 'path', cost: SUB, url: L + '76', title: { en: 'AI and Machine Learning Professional', ar: 'محترف الذكاء الاصطناعي وتعلّم الآلة' },
          text: { en: 'Designed for data scientists who want to learn to apply AI and machine learning to business problems and understand each step of the analytical life cycle.', ar: 'مصمم لعلماء البيانات الراغبين في تعلّم تطبيق الذكاء الاصطناعي وتعلّم الآلة على مشكلات الأعمال، وفهم كل خطوة من دورة حياة التحليلات.' } }
      ],
      more: null
    },
    {
      id: 'ml-engineer', icon: 'neural', accent: '#b9a6ff',
      title: { en: 'Machine Learning Engineer', ar: 'مهندس تعلّم الآلة' },
      lead: { en: 'If you’re an analytical thinker looking to enter the high-demand field of AI and automation, a career as a machine learning engineer is for you.', ar: 'إذا كنت صاحب تفكير تحليلي وتتطلع إلى دخول مجال الذكاء الاصطناعي والأتمتة الذي يشهد طلباً كبيراً، فإن مسيرة مهندس تعلّم الآلة تناسبك.' },
      text: { en: 'Build and deploy models while ensuring strong governance. Develop analytics-driven approaches to business problems and gain an in-depth understanding of the analytical life cycle with courses for machine learning engineers.', ar: 'ابنِ النماذج وانشرها مع ضمان حوكمة قوية، وطوّر مناهج قائمة على التحليلات لمعالجة مشكلات الأعمال، واكتسب فهماً عميقاً لدورة حياة التحليلات مع دورات مهندسي تعلّم الآلة.' },
      items: [
        { type: 'path', cost: SUB, url: L + '167', title: { en: 'AI for Machine Learning Engineers', ar: 'الذكاء الاصطناعي لمهندسي تعلّم الآلة' },
          text: { en: 'For data scientists, statisticians, modelers, machine learning engineers, and others who use large data and complex analytics to drive mission-critical decisions. The subscription provides the learning and tools you need to effectively manage all aspects of the analytics lifecycle, from data to modeling to deployment.', ar: 'لعلماء البيانات والإحصائيين ومطوري النماذج ومهندسي تعلّم الآلة وغيرهم ممن يستخدمون البيانات الضخمة والتحليلات المعقدة لاتخاذ قرارات حاسمة. ويوفر الاشتراك التعلّم والأدوات اللازمة لإدارة جميع مراحل دورة حياة التحليلات بفعالية، من البيانات إلى النمذجة إلى النشر.' } },
        { type: 'path', cost: SUB, url: L + '164', title: { en: 'Machine Learning for Business Leaders', ar: 'تعلّم الآلة لقادة الأعمال' },
          text: { en: 'The ultimate AI primer for executives, managers, directors, and other leaders who are responsible for making decisions that are informed by AI systems.', ar: 'المدخل الأمثل إلى الذكاء الاصطناعي للتنفيذيين والمديرين وغيرهم من القادة المسؤولين عن اتخاذ قرارات تستند إلى أنظمة الذكاء الاصطناعي.' } },
        { type: 'path', cost: SUB, url: L + '76', title: { en: 'AI and Machine Learning Professional', ar: 'محترف الذكاء الاصطناعي وتعلّم الآلة' },
          text: { en: 'Designed for data scientists who want to learn to apply AI and machine learning to business problems and understand each step of the analytical life cycle.', ar: 'مصمم لعلماء البيانات الراغبين في تعلّم تطبيق الذكاء الاصطناعي وتعلّم الآلة على مشكلات الأعمال، وفهم كل خطوة من دورة حياة التحليلات.' } }
      ],
      more: { url: 'https://learn.sas.com/machine_learning', label: { en: 'More for machine learning engineers', ar: 'المزيد لمهندسي تعلّم الآلة' } }
    },
    {
      id: 'administrator', icon: 'server', accent: '#3be3a1',
      title: { en: 'Administrator', ar: 'مسؤول الأنظمة' },
      lead: { en: 'If you’re the go-to person for tech troubleshooting, a career as a systems administrator is for you.', ar: 'إذا كنت المرجع الأول لحل المشكلات التقنية، فإن مسيرة مسؤول الأنظمة تناسبك.' },
      text: { en: 'Install and configure analytics software, monitor system performance and stay up to date on the latest platform developments. Support users by managing access and finding solutions with courses for administrators.', ar: 'ثبّت برمجيات التحليلات وهيّئها، وراقب أداء الأنظمة، وابقَ على اطلاع بأحدث تطورات المنصة، وادعم المستخدمين بإدارة صلاحيات الوصول وإيجاد الحلول مع دورات المسؤولين.' },
      items: [
        { type: 'course', cost: 'unknown', url: 'https://learn.sas.com/course/view.php?id=526', title: { en: 'Analytics Platform Administration', ar: 'إدارة منصة التحليلات' },
          text: { en: 'An introduction to a cloud analytics platform. It covers the essentials of administering the platform and shows how to perform administration tasks with an environment manager and the command-line interface.', ar: 'مقدمة إلى منصة تحليلات سحابية، تتناول أساسيات إدارتها وتوضح كيفية تنفيذ مهام الإدارة باستخدام أداة إدارة البيئة وواجهة سطر الأوامر.' } },
        { type: 'course', cost: 'inSubscription', url: 'https://learn.sas.com/course/view.php?id=511', title: { en: 'Platform Administration: Getting Started', ar: 'إدارة المنصة: البداية' },
          text: { en: 'An overview of administering an analytics platform. You’ll learn to identify its components, explain how it integrates with the cloud platform, and manage users, groups and more.', ar: 'نظرة عامة على إدارة منصة تحليلات: ستتعلم التعرف على مكوناتها، وشرح تكاملها مع المنصة السحابية، وإدارة المستخدمين والمجموعات وغير ذلك.' } },
        { type: 'path', cost: SUB, url: L + '73', title: { en: 'Analytics Administration', ar: 'إدارة أنظمة التحليلات' },
          text: { en: 'Learn everything you need to know to install and configure analytics software, monitor system performance and troubleshoot issues.', ar: 'تعلّم كل ما تحتاج معرفته لتثبيت برمجيات التحليلات وتهيئتها، ومراقبة أداء الأنظمة، وحل المشكلات.' } }
      ],
      more: { url: 'https://learn.sas.com/administration', label: { en: 'More for administrators', ar: 'المزيد للمسؤولين' } }
    },
    {
      id: 'business-analyst', icon: 'dashboard', accent: '#f4d88f',
      title: { en: 'Business Analyst', ar: 'محلل أعمال' },
      lead: { en: 'If you’re passionate about uncovering opportunities hidden deep in data, a career as a business analyst is for you.', ar: 'إذا كنت شغوفاً باكتشاف الفرص الكامنة في أعماق البيانات، فإن مسيرة محلل الأعمال تناسبك.' },
      text: { en: 'Build UI-based advanced analytics and machine learning and create dashboards to deliver better business intelligence to everyone in your org.', ar: 'أنشئ تحليلات متقدمة ونماذج تعلّم آلة عبر واجهات مرئية، وصمّم لوحات معلومات تقدّم ذكاء أعمال أفضل لكل من في مؤسستك.' },
      items: [
        { type: 'path', cost: SUB, url: L + '70', title: { en: 'Guided Analytics and Office Integration', ar: 'التحليلات الموجّهة والتكامل مع تطبيقات المكتب' },
          text: { en: 'For programmers, statistical programmers and novice users who want to write and run code in a guided analytics environment and bring analytics into everyday office applications.', ar: 'للمبرمجين والمبرمجين الإحصائيين والمستخدمين الجدد الراغبين في كتابة الشيفرات وتشغيلها في بيئة تحليلات موجّهة، وإدخال التحليلات إلى تطبيقات المكتب اليومية.' } },
        { type: 'path', cost: SUB, url: L + '31', title: { en: 'Visual Analytics', ar: 'التحليلات المرئية' },
          text: { en: 'For business analysts, predictive modelers and data scientists who want to use visual analytics tools for data visualization, data exploration and analytics, and visual statistics for model fitting.', ar: 'لمحللي الأعمال ومطوري النماذج التنبؤية وعلماء البيانات الراغبين في استخدام أدوات التحليلات المرئية لتصوير البيانات واستكشافها وتحليلها، والإحصاء المرئي لبناء النماذج.' } },
        { type: 'path', cost: SUB, url: L + '58', title: { en: 'Statistics Foundations', ar: 'أساسيات الإحصاء' },
          text: { en: 'Designed for professionals, data analysts, statisticians and scientists who want to be able to communicate about data more confidently and perform common statistical analysis.', ar: 'مصمم للمهنيين ومحللي البيانات والإحصائيين والعلماء الراغبين في التحدث عن البيانات بثقة أكبر وإجراء التحليلات الإحصائية الشائعة.' } }
      ],
      more: { url: 'https://learn.sas.com/business_analyst_training', label: { en: 'More for business analysts', ar: 'المزيد لمحللي الأعمال' } }
    },
    {
      id: 'data-engineer', icon: 'pipeline', accent: '#2e8bff',
      title: { en: 'Data Engineer', ar: 'مهندس بيانات' },
      lead: { en: 'You’re the foundation of successful analytics, ensuring data is highly usable when it reaches data scientists.', ar: 'أنت أساس نجاح التحليلات، إذ تضمن أن تصل البيانات إلى علماء البيانات جاهزة تماماً للاستخدام.' },
      text: { en: 'These courses teach you to build scalable data pipelines to deliver trusted, high-quality insights while ensuring compliance and governance of analytic assets.', ar: 'تعلّمك هذه الدورات بناء مسارات بيانات قابلة للتوسع تقدّم رؤى موثوقة وعالية الجودة، مع ضمان الامتثال وحوكمة الأصول التحليلية.' },
      items: [
        { type: 'path', cost: SUB, url: L + '22', title: { en: 'Data Engineering', ar: 'هندسة البيانات' },
          text: { en: 'These data engineering courses are designed for programmers, data engineers, data integration developers and data quality stewards who build data engineering solutions.', ar: 'دورات هندسة بيانات مصممة للمبرمجين ومهندسي البيانات ومطوري تكامل البيانات ومسؤولي جودة البيانات الذين يبنون حلول هندسة البيانات.' } },
        { type: 'path', cost: SUB, url: L + '13', title: { en: 'Data Management and Governance', ar: 'إدارة البيانات وحوكمتها' },
          text: { en: 'Improve, integrate, manage and govern your data. Learn to create rules, collaborate with other teams and manage metadata to run analytics for better decision making.', ar: 'حسّن بياناتك وادمجها وأدرها وحوكمها، وتعلّم إنشاء القواعد والتعاون مع الفرق الأخرى وإدارة البيانات الوصفية لتشغيل التحليلات واتخاذ قرارات أفضل.' } },
        { type: 'video', cost: 'free', url: 'https://www.youtube.com/watch?v=LZJrmw85rd4', title: { en: 'DataOps Engineering: What’s New', ar: 'هندسة عمليات البيانات (DataOps): ما الجديد' },
          text: { en: 'See what’s new, including APIs and SDKs that explain your data in natural language in visual analytics, and team-chat integration for added collaboration on model management.', ar: 'تعرّف على الجديد، ومنه واجهات البرمجة وأدوات التطوير التي تشرح بياناتك باللغة الطبيعية في التحليلات المرئية، والتكامل مع منصات المحادثة الجماعية لتعاون أكبر في إدارة النماذج.' } }
      ],
      more: { url: 'https://learn.sas.com/data_management', label: { en: 'More for data engineers', ar: 'المزيد لمهندسي البيانات' } }
    }
  ];

  return { version: 'ROLE_PATHS_V3', reviewedOn: '2026-12-03', ui: UI, roles: ROLES };
});
