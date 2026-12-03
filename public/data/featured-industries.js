/* =====================================================================
   SAS GITEX 2026 KIOSK — FEATURED INDUSTRIES (content layer)

   The four featured industries shown above the official SAS industry catalogue on the AI Across
   Industries page (the catalogue itself lives in data/industries.js and is unchanged).

   Everything the AI Across Industries pages show lives here, in English and Arabic:
   industry metadata, introductions, headline statistics, AI-today use cases, emerging
   trends, the illustrative agentic scenario of each industry, global success stories,
   the future outlook and every source behind them.

   Rules for editing (please keep them):
   - Statistics, outcomes and implementation claims come only from the sources listed in
     SOURCES. Never add a figure without a source; never round a figure differently from
     its source.
   - Each story has a status: operational | pilot | development | future.
   - The use cases, trends and outlook are general descriptions of the field, not claims
     about any organisation. The agentic scenarios are ILLUSTRATIVE FUTURE-STATE CONCEPTS;
     they do not describe an existing system of any organisation.
   - Vendor-neutral: no commercial AI vendor or product names. Public agencies, airports,
     ports and research bodies are named only to attribute their own work.
   - Source check: 'direct' = the page was fetched on `checked` and the quoted facts were
     found on it; 'index' = the site blocks automated checks, so the facts were confirmed
     through a search engine's copy of that official page on `checked`. Re-check every
     source before an event (test/industries.test.js lists what to look at).

   Ready for the AI Future Radar (not connected yet): each industry and trend carries a
   stable `radar` key so the Radar can later link its signals to these pages.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FEATURED_INDUSTRIES = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const SOURCES = {
    /* --- Border security & immigration --- */
    'ica-pplc-2024': {
      title: 'Passport-less clearance fully rolled out at Changi Airport',
      publisher: { en: 'Immigration & Checkpoints Authority (ICA), Singapore', ar: 'هيئة الهجرة ونقاط التفتيش (ICA)، سنغافورة' },
      url: 'https://www.ica.gov.sg/about-ica/news-and-publications/media-room/passport-less-clearance-fully-rolled-out-at-changi-airport',
      date: '2024-10', checked: '2026-12-02', check: 'direct'
    },
    'ica-ncc-2026': {
      title: 'Advancing the Next Chapter of the New Clearance Concept (NCC)',
      publisher: { en: 'Immigration & Checkpoints Authority (ICA), Singapore', ar: 'هيئة الهجرة ونقاط التفتيش (ICA)، سنغافورة' },
      url: 'https://www.ica.gov.sg/about-ica/news-and-publications/media-room/advancing-the-next-chapter-of-the-new-clearance-concept-(ncc)',
      date: '2026-05-08', checked: '2026-12-02', check: 'direct'
    },
    'gdrfa-redcarpet-2026': {
      title: 'Hamdan bin Mohammed congratulates Red-Carpet Travel Corridor project team on winning Dubai-it Award for Projects in the Field of Government',
      publisher: { en: 'Dubai Media Office (Government of Dubai)', ar: 'المكتب الإعلامي لحكومة دبي' },
      url: 'https://www.mediaoffice.ae/en/news/2026/october/20-10/hamdan-bin-mohammed-congratulates-red-carpet-travel-corridor-project-team-on-winning',
      date: '2026-10-20', checked: '2026-12-02', check: 'direct'
    },
    'iata-gps-2026': {
      title: 'Global Passenger Survey (GPS): 2026 results',
      publisher: { en: 'International Air Transport Association (IATA)', ar: 'الاتحاد الدولي للنقل الجوي (إياتا)' },
      url: 'https://www.iata.org/en/publications/manuals/global-passenger-survey/',
      date: '2026', checked: '2026-12-02', check: 'direct'
    },
    'ec-ees-2025': {
      title: 'The new Entry/Exit System went live on 12 October',
      publisher: { en: 'European Commission, Migration and Home Affairs', ar: 'المفوضية الأوروبية، الهجرة والشؤون الداخلية' },
      url: 'https://home-affairs.ec.europa.eu/news/new-entryexit-system-went-live-12-october-2025-10-13_en',
      date: '2025-10-13', checked: '2026-12-02', check: 'direct'
    },
    'ec-ees-2026': {
      title: 'Entry/Exit System (EES)',
      publisher: { en: 'European Commission, Migration and Home Affairs', ar: 'المفوضية الأوروبية، الهجرة والشؤون الداخلية' },
      url: 'https://home-affairs.ec.europa.eu/policies/schengen/smart-borders/entry-exit-system_en',
      date: '2026-04-10', checked: '2026-12-02', check: 'direct'
    },
    'ec-dtc-2024': {
      title: 'Commission proposes to digitalise passports and ID cards for easier and safer travel in the Schengen area',
      publisher: { en: 'European Commission, Migration and Home Affairs', ar: 'المفوضية الأوروبية، الهجرة والشؤون الداخلية' },
      url: 'https://home-affairs.ec.europa.eu/news/commission-proposes-digitalise-passports-and-id-cards-easier-and-safer-travel-schengen-area-2024-10-08_en',
      date: '2024-10-08', checked: '2026-12-02', check: 'direct'
    },
    'icao-dtc-2025': {
      title: 'Guidance document: Digital Travel Credentials (state implementation guide)',
      publisher: { en: 'International Civil Aviation Organization (ICAO)', ar: 'منظمة الطيران المدني الدولي (الإيكاو)' },
      url: 'https://www.icao.int/sites/default/files/TRIP/Publications/GM-ICAOTRIPGuide_DTC_p1.pdf',
      date: '2025-09', checked: '2026-12-02', check: 'index'
    },
    'icao-trip-nl-2025': {
      title: 'DTC-1 pilot in the Netherlands (ICAO TRIP Symposium 2025 presentation)',
      publisher: { en: 'ICAO TRIP Symposium 2025', ar: 'ندوة برنامج الإيكاو لتحديد هوية المسافرين (TRIP) 2025' },
      url: 'https://www.icao.int/sites/default/files/Meetings/TRIP-Symposium-2025/Presentations/SESSION6/CARTYSSE-and-JONG-VONK-2speakers-joint-PPT.pdf',
      date: '2025-11', checked: '2026-12-02', check: 'index'
    },

    /* --- Government & smart cities --- */
    'oecd-dgo-2026': {
      title: 'Adopting and governing AI in government (Digital Government Outlook 2026)',
      publisher: { en: 'OECD', ar: 'منظمة التعاون الاقتصادي والتنمية (OECD)' },
      url: 'https://www.oecd.org/en/publications/2026/06/digital-government-outlook_4585678e/full-report/adopting-and-governing-ai-in-government_7ef312a9.html',
      date: '2026-06', checked: '2026-12-02', check: 'index'
    },
    'oecd-gwai-2025': {
      title: 'Governing with Artificial Intelligence',
      publisher: { en: 'OECD', ar: 'منظمة التعاون الاقتصادي والتنمية (OECD)' },
      url: 'https://www.oecd.org/en/publications/2025/06/governing-with-artificial-intelligence_398fa287.html',
      date: '2025-06', checked: '2026-12-02', check: 'index'
    },
    'pps-ai-2026': {
      title: 'Press release (in Korean): AI-based intelligent estimated-price preparation support system opens to all public institutions',
      publisher: { en: 'Public Procurement Service (PPS), Republic of Korea', ar: 'هيئة المشتريات العامة (PPS)، جمهورية كوريا' },
      url: 'https://www.pps.go.kr/kor/bbs/view.do?key=00634&bbsSn=2611050003',
      date: '2026-11-05', checked: '2026-12-02', check: 'index'
    },
    'island-rfi-2025': {
      title: 'Is your company an expert in AI Chatbots?',
      publisher: { en: 'Digital Iceland (Ísland.is)', ar: 'آيسلندا الرقمية (Ísland.is)' },
      url: 'https://island.is/en/o/digital-iceland/news/is-your-company-an-expert-in-ai-chatbots',
      date: '2025-03-12', checked: '2026-12-02', check: 'direct'
    },
    'island-tr-2026': {
      title: 'TR receives recognition for nine digital steps',
      publisher: { en: 'Social Insurance Administration (TR), Iceland', ar: 'إدارة التأمينات الاجتماعية (TR)، آيسلندا' },
      url: 'https://island.is/en/o/social-insurance-administration/news/tr-receives-recognition-for-nine-digital-steps',
      date: '2026-09-25', checked: '2026-12-02', check: 'direct'
    },
    'island-strategy-2026': {
      title: 'Digital Iceland plays a key role in new strategy for public services',
      publisher: { en: 'Ísland.is (Government of Iceland)', ar: 'Ísland.is (حكومة آيسلندا)' },
      url: 'https://island.is/en/news/digital-iceland-plays-a-key-role-in-new-strategy-for-public-services',
      date: '2026-10-12', checked: '2026-12-02', check: 'direct'
    },
    'usdot-signals-2026': {
      title: 'A real-time AI-assisted traffic signal control system in San Anselmo, California, reduced time spent in traffic by approximately 30 percent',
      publisher: { en: 'U.S. Department of Transportation, ITS Joint Program Office (ITS Knowledge Resources)', ar: 'وزارة النقل الأمريكية، مكتب برنامج أنظمة النقل الذكية (ITS)' },
      url: 'https://www.itskrs.its.dot.gov/2026-b02044',
      date: '2026', checked: '2026-12-02', check: 'index'
    },

    /* --- Aviation & airports --- */
    'iata-2026-01': {
      title: 'Strong 2025 Passenger Demand Masks Ongoing Capacity Constraints',
      publisher: { en: 'International Air Transport Association (IATA)', ar: 'الاتحاد الدولي للنقل الجوي (إياتا)' },
      url: 'https://www.iata.org/en/pressroom/2026-releases/2026-01-29-02',
      date: '2026-01-29', checked: '2026-12-02', check: 'direct'
    },
    'iata-2026-06': {
      title: 'Middle East Disruptions and High Fuel Prices Halve Airline Industry Profitability',
      publisher: { en: 'International Air Transport Association (IATA)', ar: 'الاتحاد الدولي للنقل الجوي (إياتا)' },
      url: 'https://www.iata.org/en/pressroom/2026-releases/06-07-middle-east-disruptions-high-fuel-prices-halve-airline-industry-profitability/',
      date: '2026-06-07', checked: '2026-12-02', check: 'direct'
    },
    'changi-atv-2026': {
      title: 'Changi Airport rolls out autonomous tractors in major step towards airside automation',
      publisher: { en: 'Changi Airport Group, Singapore', ar: 'مجموعة مطار شانغي، سنغافورة' },
      url: 'https://www.changiairport.com/en/corporate/our-media-hub/newsroom/2026/autonomous-tractors.html',
      date: '2026-01-20', checked: '2026-12-02', check: 'direct'
    },
    'changi-t5-2026': {
      title: 'Changi Airport Terminal 5 Fact Sheet',
      publisher: { en: 'Changi Airport Group, Singapore', ar: 'مجموعة مطار شانغي، سنغافورة' },
      url: 'https://www.changiairport.com/en/corporate/our-media-hub/newsroom/2025/fact-sheet-changi-airport-terminal-5.html',
      date: '2026-04-15', checked: '2026-12-02', check: 'direct'
    },
    'caas-ans-2026': {
      title: 'CAAS Upgrades Air Navigation Services Capabilities to Meet Rising Demand for Air Travel',
      publisher: { en: 'Civil Aviation Authority of Singapore (CAAS)', ar: 'هيئة الطيران المدني في سنغافورة (CAAS)' },
      url: 'https://www.caas.gov.sg/resources/media-and-publication/newsroom/caas-upgrades-air-navigation-services-capabilities-to-meet-rising-demand-for-air-travel/',
      date: '2026-07-22', checked: '2026-12-02', check: 'direct'
    },
    'yvr-twin': {
      title: 'YVR Digital Twin',
      publisher: { en: 'Vancouver Airport Authority, Canada', ar: 'هيئة مطار فانكوفر، كندا' },
      url: 'https://yvr.ca/business/work-with-yvr/yvr-digital-twin',
      date: null, checked: '2026-12-02', check: 'index'
    },

    /* --- Transportation & logistics --- */
    'mpa-mdt-2025': {
      title: 'Singapore Advances Maritime Innovation with Geospatial Partnerships and Launches Maritime Digital Twin',
      publisher: { en: 'Maritime and Port Authority of Singapore (MPA)', ar: 'هيئة البحرية والموانئ في سنغافورة (MPA)' },
      url: 'https://www.mpa.gov.sg/media-centre/details/singapore-advances-maritime-innovation-with-geospatial-partnerships-and-launches-maritime-digital-twin',
      date: '2025-03-26', checked: '2026-12-02', check: 'direct'
    },
    'mpa-cos-2026': {
      title: 'Strengthening Maritime Competitiveness and Operational Excellence',
      publisher: { en: 'Maritime and Port Authority of Singapore (MPA)', ar: 'هيئة البحرية والموانئ في سنغافورة (MPA)' },
      url: 'https://www.mpa.gov.sg/media-centre/details/strengthening-maritime-competitiveness-and-operational-excellence',
      date: '2026-03-05', checked: '2026-12-02', check: 'direct'
    },
    'mpa-future': {
      title: 'Port of the Future',
      publisher: { en: 'Maritime and Port Authority of Singapore (MPA)', ar: 'هيئة البحرية والموانئ في سنغافورة (MPA)' },
      url: 'https://www.mpa.gov.sg/maritime-singapore/port-of-the-future',
      date: null, checked: '2026-12-02', check: 'direct'
    },
    'por-smart': {
      title: 'Smart infrastructure',
      publisher: { en: 'Port of Rotterdam Authority, Netherlands', ar: 'هيئة ميناء روتردام، هولندا' },
      url: 'https://www.portofrotterdam.com/en/port-future/smart-infrastructure',
      date: null, checked: '2026-12-02', check: 'direct'
    },
    'por-vision-2025': {
      title: 'Together towards a competitive, sustainable, and resilient port in 2050',
      publisher: { en: 'Port of Rotterdam Authority, Netherlands', ar: 'هيئة ميناء روتردام، هولندا' },
      url: 'https://www.portofrotterdam.com/en/news-and-press-releases/together-towards-competitive-sustainable-and-resilient-port-2050',
      date: '2025-11-25', checked: '2026-12-02', check: 'direct'
    },
    'por-digital-2025': {
      title: 'Digital Report 2025: Case study 2 (AI for fairway traffic planning)',
      publisher: { en: 'Port of Rotterdam Authority, Netherlands', ar: 'هيئة ميناء روتردام، هولندا' },
      url: 'https://publications.portofrotterdam.com/digital-report-2025/case-study-2',
      date: '2026', checked: '2026-12-02', check: 'index'
    }
  };

  /* Photographs: Wikimedia Commons, free licences, resized for the kiosk and credited on screen. */
  const IMAGES = {
    border: { src: 'assets/industries/border.jpg', alt: { en: 'Automated e-passport gates at an airport', ar: 'بوابات جوازات إلكترونية ذكية في أحد المطارات' },
      credit: { author: 'PESP / Bonus bon', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', page: 'https://commons.wikimedia.org/wiki/File:Zurich_International_Airport_e-Passport_control_gates.jpg' } },
    government: { src: 'assets/industries/government.jpg', alt: { en: 'Dubai Marina skyline at night', ar: 'أفق مرسى دبي ليلاً' },
      credit: { author: 'Khanshahab06', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0', page: 'https://commons.wikimedia.org/wiki/File:Dubai_Marina_Skyline_93.jpg' } },
    aviation: { src: 'assets/industries/aviation.jpg', alt: { en: 'An airport seen from the air at night', ar: 'مطار كما يبدو من الجو ليلاً' },
      credit: { author: 'Mike McBey', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0', page: 'https://commons.wikimedia.org/wiki/File:Barcelona_Airport_by_night_(46021906535).jpg' } },
    logistics: { src: 'assets/industries/logistics.jpg', alt: { en: 'A container ship under port cranes at night', ar: 'سفينة حاويات تحت رافعات الميناء ليلاً' },
      credit: { author: 'Martin Damboldt', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', page: 'https://commons.wikimedia.org/wiki/File:Colombo_Express_in_Altenwerder_at_night-799096.jpeg' } }
  };

  const UI = {
    kicker: { en: 'Explore AI Destinations', ar: 'استكشف وجهات الذكاء الاصطناعي' },
    hubTitle: { en: 'AI Across Industries', ar: 'الذكاء الاصطناعي عبر القطاعات' },
    hubText: { en: 'Choose an industry to see how AI works today, what comes next, and how agentic AI could change it.', ar: 'اختر قطاعاً لتتعرف على استخدامات الذكاء الاصطناعي اليوم وما هو قادم، وكيف يمكن للذكاء الاصطناعي الوكيلي أن يُحدث فيه تحولاً.' },
    explore: { en: 'Explore', ar: 'استكشف' },
    allIndustries: { en: 'All industries', ar: 'جميع القطاعات' },
    industries: { en: 'Industries', ar: 'القطاعات' },
    sections: { en: 'Sections', ar: 'الأقسام' },
    tabs: {
      today: { en: 'AI Today', ar: 'الذكاء الاصطناعي اليوم' },
      trends: { en: 'Emerging Trends', ar: 'التوجهات الناشئة' },
      agentic: { en: 'Agentic AI', ar: 'الذكاء الاصطناعي الوكيلي' },
      stories: { en: 'Global Success Stories', ar: 'قصص نجاح عالمية' },
      outlook: { en: 'Future Outlook', ar: 'آفاق المستقبل' }
    },
    todayLead: { en: 'Where AI is already at work in this industry worldwide. Tap a card to see how it helps.', ar: 'مجالات يعمل فيها الذكاء الاصطناعي بالفعل في هذا القطاع حول العالم. اضغط على أي بطاقة لمعرفة فائدتها.' },
    todayNote: { en: 'General use cases seen around the world; they do not describe the systems of any one organisation.', ar: 'حالات استخدام عامة حول العالم، ولا تصف أنظمة جهة بعينها.' },
    value: { en: 'Value', ar: 'القيمة' },
    trendsLead: { en: 'Developments gaining momentum, placed on an indicative horizon. Tap a trend to learn more.', ar: 'تطورات تكتسب زخماً، موزعة على أفق زمني تقديري. اضغط على أي توجه لمعرفة المزيد.' },
    horizonNote: { en: 'Indicative horizon: an editorial view, not a forecast from the sources.', ar: 'أفق تقديري: رؤية تحريرية، وليس توقعاً صادراً عن المصادر.' },
    horizons: {
      now: { en: 'Emerging now', ar: 'يبرز الآن' },
      next: { en: 'Scaling next', ar: 'يتوسع قريباً' },
      later: { en: 'On the horizon', ar: 'في الأفق' }
    },
    illustrative: { en: 'Illustrative future-state concept', ar: 'تصور توضيحي لحالة مستقبلية' },
    illustrativeNote: { en: 'An illustration of how AI agents could work together. It is not an existing system, and people stay in control of every decision.', ar: 'توضيح لكيفية تعاون وكلاء الذكاء الاصطناعي. لا يمثل نظاماً قائماً، ويبقى القرار للإنسان في كل خطوة.' },
    scenario: { en: 'Scenario', ar: 'السيناريو' },
    play: { en: 'Play scenario', ar: 'تشغيل السيناريو' },
    pause: { en: 'Pause', ar: 'إيقاف مؤقت' },
    step: { en: 'Step {n} of {t}', ar: 'الخطوة {n} من {t}' },
    prev: { en: 'Previous step', ar: 'الخطوة السابقة' },
    next: { en: 'Next step', ar: 'الخطوة التالية' },
    selectAgent: { en: 'Select an agent to see its role', ar: 'اختر وكيلاً للتعرف على دوره' },
    agents: { en: 'Specialised agents', ar: 'الوكلاء المتخصصون' },
    role: { en: 'Role', ar: 'الدور' },
    responsibilities: { en: 'Responsibilities', ar: 'المسؤوليات' },
    event: { en: 'Event', ar: 'الحدث' },
    orchestrator: { en: 'Orchestrator', ar: 'المنسّق' },
    orchestratorRole: { en: 'Plans the work, assigns each task to the right agent, combines their results and asks a person to approve.', ar: 'يخطط للعمل ويسند كل مهمة إلى الوكيل المناسب ويجمع النتائج ثم يطلب اعتمادها من الإنسان.' },
    outcome: { en: 'Coordinated result', ar: 'النتيجة المنسّقة' },
    human: { en: 'Human oversight', ar: 'إشراف بشري' },
    approval: { en: 'Human approval', ar: 'اعتماد بشري' },
    storiesLead: { en: 'Verified examples from public agencies, airports and ports. Tap a story for the challenge, the AI used, the results and the source.', ar: 'أمثلة موثّقة من جهات حكومية ومطارات وموانئ. اضغط على أي قصة لمعرفة التحدي والتقنية المستخدمة والنتائج والمصدر.' },
    all: { en: 'All', ar: 'الكل' },
    status: {
      operational: { en: 'Operational deployment', ar: 'تشغيل فعلي' },
      pilot: { en: 'Pilot / proof of concept', ar: 'تجربة / إثبات مفهوم' },
      development: { en: 'Under development', ar: 'قيد التطوير' },
      future: { en: 'Future opportunity', ar: 'فرصة مستقبلية' }
    },
    challenge: { en: 'Challenge', ar: 'التحدي' },
    application: { en: 'AI application', ar: 'تطبيق الذكاء الاصطناعي' },
    outcomes: { en: 'Results', ar: 'النتائج' },
    noOutcomes: { en: 'No measured results have been published in the cited sources yet.', ar: 'لم تُنشر نتائج مُقاسة في المصادر المذكورة حتى الآن.' },
    sources: { en: 'Sources', ar: 'المصادر' },
    source: { en: 'Source', ar: 'المصدر' },
    published: { en: 'Published', ar: 'تاريخ النشر' },
    undated: { en: 'Undated web page', ar: 'صفحة غير مؤرخة' },
    accessed: { en: 'Checked {d}', ar: 'تم التحقق في {d}' },
    viaIndex: { en: 'confirmed via a search index; the site blocks automated checks', ar: 'تم التأكد عبر فهرس بحث، إذ يحجب الموقع الفحص الآلي' },
    openSource: { en: 'Scan to read the source', ar: 'امسح الرمز لقراءة المصدر' },
    openPage: { en: 'Open the source page', ar: 'فتح صفحة المصدر' },
    sourceDisclaimer: { en: 'External source. Its content is the responsibility of its publisher.', ar: 'مصدر خارجي، ومحتواه مسؤولية الجهة التي نشرته.' },
    readMore: { en: 'Details', ar: 'التفاصيل' },
    close: { en: 'Close', ar: 'إغلاق' },
    outlookLead: { en: 'Where this industry is heading as AI matures. Indicative, not a forecast.', ar: 'إلى أين يتجه هذا القطاع مع نضج الذكاء الاصطناعي. رؤية تقديرية وليست توقعاً.' },
    outlookHorizons: {
      near: { en: 'Near term', ar: 'المدى القريب' },
      mid: { en: 'Mid term', ar: 'المدى المتوسط' },
      long: { en: 'Long term', ar: 'المدى البعيد' }
    },
    statSource: { en: 'Source', ar: 'المصدر' },
    lastUpdated: { en: 'Content checked {d}', ar: 'تمت مراجعة المحتوى في {d}' },
    photo: { en: 'Photo', ar: 'صورة' },
    photos: { en: 'Photos', ar: 'الصور' },
    prevIndustry: { en: 'Previous industry', ar: 'القطاع السابق' },
    nextIndustry: { en: 'Next industry', ar: 'القطاع التالي' }
  };

  const INDUSTRIES = [
    /* ================================================================= 01 */
    {
      id: 'border', num: '01', icon: 'idcard', accent: '#46d2ff', image: 'border',
      radar: { sector: 'border-security-immigration' },
      title: { en: 'Border Security & Immigration', ar: 'أمن الحدود والهجرة' },
      tagline: { en: 'Intelligent borders, secure identities and seamless passenger journeys.', ar: 'حدود ذكية وهويات آمنة ورحلات سلسة للمسافرين.' },
      intro: {
        en: 'Border agencies are using biometrics and AI to clear most travellers in seconds, so officers can focus on the cases that need human judgement.',
        ar: 'تستخدم جهات إدارة الحدود القياسات الحيوية والذكاء الاصطناعي لإنجاز عبور معظم المسافرين في ثوانٍ، ليتفرغ الضباط للحالات التي تتطلب تقديراً بشرياً.'
      },
      stats: [
        { id: 'dxb-redcarpet', viz: 'compare', from: 1, to: 10,
          label: { en: 'travellers cleared at the same time in GDRFA Dubai’s AI-powered Red Carpet corridor at Dubai International, in under five seconds and without showing documents', ar: 'مسافرين يُنجزون إجراءاتهم في وقت واحد عبر ممر السجادة الحمراء المدعوم بالذكاء الاصطناعي في مطار دبي الدولي، خلال أقل من خمس ثوانٍ ودون إبراز أي وثائق' },
          fromLabel: { en: 'Traditional lane', ar: 'المسار التقليدي' }, toLabel: { en: 'Red Carpet', ar: 'السجادة الحمراء' }, src: ['gdrfa-redcarpet-2026'] },
        { id: 'iata-bio', viz: 'ring', value: 58, unit: { en: '%', ar: '%' },
          label: { en: 'of air passengers worldwide used biometrics on their airport journey in the past 12 months, up from 50% in 2025', ar: 'من المسافرين جواً حول العالم استخدموا القياسات الحيوية خلال رحلتهم في المطار في الأشهر الاثني عشر الماضية، ارتفاعاً من 50% في 2025' },
          src: ['iata-gps-2026'] },
        { id: 'eu-ees', viz: 'dots', value: 29, lit: 29,
          label: { en: 'European countries register travellers digitally with the Entry/Exit System, fully operational since 10 April 2026', ar: 'دولة أوروبية تسجّل المسافرين رقمياً عبر نظام الدخول والخروج، العامل بالكامل منذ 10 أبريل 2026' },
          src: ['ec-ees-2026'] }
      ],
      today: [
        { id: 'biometric', icon: 'face', title: { en: 'Biometric border clearance', ar: 'العبور الحدودي بالقياسات الحيوية' },
          text: { en: 'Face and iris matching lets eligible travellers clear automated gates in seconds.', ar: 'تتيح مطابقة الوجه وقزحية العين للمسافرين المؤهلين العبور عبر البوابات الذكية خلال ثوانٍ.' },
          value: { en: 'Faster clearance; officers focus on exceptions.', ar: 'عبور أسرع، وتركيز الضباط على الحالات الاستثنائية.' } },
        { id: 'docs', icon: 'doc', title: { en: 'Intelligent document verification', ar: 'التحقق الذكي من الوثائق' },
          text: { en: 'Computer vision checks travel documents for signs of tampering and forgery.', ar: 'تفحص تقنيات الرؤية الحاسوبية وثائق السفر بحثاً عن مؤشرات التلاعب والتزوير.' },
          value: { en: 'Stronger fraud detection at the first line.', ar: 'كشف أقوى للاحتيال من خط التفتيش الأول.' } },
        { id: 'preclear', icon: 'precheck', title: { en: 'Passenger pre-clearance', ar: 'التخليص المسبق للمسافرين' },
          text: { en: 'Advance passenger data is screened before departure, so most checks happen before arrival.', ar: 'تُفحص بيانات المسافرين المسبقة قبل المغادرة، فتُنجز معظم الإجراءات قبل الوصول.' },
          value: { en: 'Fewer surprises at the border.', ar: 'مفاجآت أقل عند المنفذ الحدودي.' } },
        { id: 'flow', icon: 'flow', title: { en: 'Passenger flow forecasting', ar: 'التنبؤ بتدفق المسافرين' },
          text: { en: 'Models forecast arrival peaks by hour and terminal to plan lanes and staffing.', ar: 'نماذج تتنبأ بذروات الوصول حسب الساعة والمبنى لتخطيط المسارات وتوزيع الكوادر.' },
          value: { en: 'Shorter queues and better use of officers.', ar: 'طوابير أقصر واستخدام أمثل للكوادر.' } },
        { id: 'visa', icon: 'stamp', title: { en: 'Intelligent visa processing', ar: 'المعالجة الذكية للتأشيرات' },
          text: { en: 'AI triages applications, checks they are complete and routes complex cases to specialists.', ar: 'يفرز الذكاء الاصطناعي الطلبات ويتحقق من اكتمالها ويحيل الحالات المعقدة إلى المختصين.' },
          value: { en: 'Faster decisions; people decide the hard cases.', ar: 'قرارات أسرع، ويبقى القرار في الحالات الصعبة للإنسان.' } },
        { id: 'assist', icon: 'chat', title: { en: 'Immigration knowledge assistants', ar: 'مساعدو المعرفة في شؤون الهجرة' },
          text: { en: 'Assistants answer officers’ and travellers’ questions from approved policy sources.', ar: 'مساعدون يجيبون عن أسئلة الضباط والمسافرين استناداً إلى مصادر السياسات المعتمدة.' },
          value: { en: 'Consistent answers, around the clock.', ar: 'إجابات متسقة على مدار الساعة.' } }
      ],
      trends: [
        { id: 'dtc', radar: 'digital-travel-credentials', horizon: 'now', icon: 'phoneid', title: { en: 'Digital travel credentials', ar: 'بيانات اعتماد السفر الرقمية' },
          text: { en: 'A digital copy of passport data that can be shared and checked before travel, following the ICAO Digital Travel Credential standard.', ar: 'نسخة رقمية من بيانات جواز السفر يمكن مشاركتها والتحقق منها قبل السفر، وفق معيار بيانات اعتماد السفر الرقمية للإيكاو.' } },
        { id: 'multimodal', radar: 'multimodal-identity', horizon: 'now', icon: 'face', title: { en: 'Multimodal identity verification', ar: 'التحقق متعدد الأنماط من الهوية' },
          text: { en: 'Face, iris and fingerprint combined for higher assurance and for travellers one method cannot serve.', ar: 'الجمع بين الوجه والقزحية والبصمة لرفع مستوى الموثوقية وخدمة المسافرين الذين لا تناسبهم وسيلة واحدة.' } },
        { id: 'contactless', radar: 'contactless-corridors', horizon: 'next', icon: 'walk', title: { en: 'Contactless immigration corridors', ar: 'ممرات الهجرة اللاتلامسية' },
          text: { en: 'Walk-through corridors that verify identity on the move, with no stop at a gate.', ar: 'ممرات تتحقق من الهوية أثناء السير، دون توقف عند بوابة.' } },
        { id: 'pretravel', radar: 'pre-travel-authentication', horizon: 'next', icon: 'precheck', title: { en: 'Pre-travel credential authentication', ar: 'مصادقة بيانات الاعتماد قبل السفر' },
          text: { en: 'Documents and permissions verified before boarding, not at arrival.', ar: 'التحقق من الوثائق والأذونات قبل الصعود إلى الطائرة لا عند الوصول.' } },
        { id: 'ecosystems', radar: 'interoperable-border-intelligence', horizon: 'later', icon: 'network', title: { en: 'Interoperable border intelligence ecosystems', ar: 'منظومات متكاملة لاستخبارات الحدود' },
          text: { en: 'Trusted, privacy-preserving data sharing between agencies and countries.', ar: 'تبادل موثوق للبيانات بين الجهات والدول يحفظ الخصوصية.' } }
      ],
      agentic: {
        layout: 'corridor',
        title: { en: 'Intelligent Immigration Orchestrator', ar: 'منسّق الهجرة الذكي' },
        scenario: { en: 'An inbound flight is due. Agents prepare for its arrival and clear eligible travellers, while officers decide every exception.', ar: 'رحلة قادمة على وشك الوصول. يستعد الوكلاء لاستقبالها ويُنجزون عبور المسافرين المؤهلين، بينما يتخذ الضباط القرار في كل حالة استثنائية.' },
        trigger: { x: 80, y: 290, icon: 'plane', label: { en: 'Inbound flight data', ar: 'بيانات رحلة قادمة' } },
        orch: { x: 238, y: 290, label: { en: 'Immigration Orchestrator', ar: 'منسّق الهجرة' } },
        agents: [
          { id: 'flow', x: 612, y: 92, icon: 'flow', name: { en: 'Passenger Flow', ar: 'تدفق المسافرين' },
            role: { en: 'Forecasts arrival waves and proposes lane openings and staffing.', ar: 'يتنبأ بموجات الوصول ويقترح فتح المسارات وتوزيع الكوادر.' },
            tasks: [{ en: 'Hourly arrival forecast', ar: 'توقع الوصول لكل ساعة' }, { en: 'Lane and staffing proposals', ar: 'مقترحات المسارات والكوادر' }],
            value: { en: 'Shorter queues at peak times.', ar: 'طوابير أقصر في أوقات الذروة.' } },
          { id: 'identity', x: 400, y: 290, icon: 'face', name: { en: 'Identity Verification', ar: 'التحقق من الهوية' },
            role: { en: 'Matches the traveller’s live face and iris to the enrolled record and the document chip.', ar: 'يطابق وجه المسافر وقزحيته مع السجل المسجَّل وشريحة الوثيقة.' },
            tasks: [{ en: 'Biometric match and liveness check', ar: 'مطابقة القياسات الحيوية والتحقق من الحيوية' }, { en: 'Confidence score with reasons', ar: 'درجة ثقة مع بيان الأسباب' }],
            value: { en: 'Seconds per traveller, with a full audit trail.', ar: 'ثوانٍ لكل مسافر مع سجل تدقيق كامل.' } },
          { id: 'document', x: 540, y: 290, icon: 'doc', name: { en: 'Document Intelligence', ar: 'ذكاء الوثائق' },
            role: { en: 'Reads the travel document and checks its security features and validity.', ar: 'يقرأ وثيقة السفر ويتحقق من عناصرها الأمنية وصلاحيتها.' },
            tasks: [{ en: 'Chip and security-feature checks', ar: 'فحص الشريحة والعناصر الأمنية' }, { en: 'Expiry and validity rules', ar: 'قواعد الصلاحية وانتهاء المدة' }],
            value: { en: 'Earlier detection of forged documents.', ar: 'كشف أبكر للوثائق المزورة.' } },
          { id: 'policy', x: 680, y: 290, icon: 'scale', name: { en: 'Immigration Policy', ar: 'سياسات الهجرة' },
            role: { en: 'Applies the entry rules for the traveller’s nationality, visa and purpose of visit.', ar: 'يطبّق قواعد الدخول وفق جنسية المسافر وتأشيرته والغرض من الزيارة.' },
            tasks: [{ en: 'Visa and permit eligibility', ar: 'أهلية التأشيرة والتصريح' }, { en: 'Cites the rule it applied', ar: 'يذكر القاعدة التي طبّقها' }],
            value: { en: 'Consistent, explainable rule checks.', ar: 'تطبيق متسق وقابل للتفسير للقواعد.' } },
          { id: 'risk', x: 820, y: 290, icon: 'radar', name: { en: 'Risk Assessment', ar: 'تقييم المخاطر' },
            role: { en: 'Combines signals into a risk indication for officer review. It never refuses entry on its own.', ar: 'يجمع المؤشرات في تقدير للمخاطر يراجعه الضابط، ولا يرفض الدخول من تلقاء نفسه أبداً.' },
            tasks: [{ en: 'Anomaly and watch-list signals', ar: 'مؤشرات الحالات غير الاعتيادية وقوائم المراقبة' }, { en: 'Explains why a case is referred', ar: 'يوضح سبب إحالة الحالة' }],
            value: { en: 'Officers see the cases that matter.', ar: 'يرى الضباط الحالات التي تستحق الاهتمام.' } }
        ],
        outputs: [
          { id: 'clear', x: 940, y: 170, icon: 'check', label: { en: 'Automated clearance', ar: 'عبور آلي' } },
          { id: 'refer', x: 940, y: 410, icon: 'alert', label: { en: 'Referred to an officer', ar: 'إحالة إلى ضابط' } }
        ],
        human: { x: 760, y: 492, label: { en: 'Border officer', ar: 'ضابط الحدود' }, text: { en: 'Reviews every referral and makes the final decision.', ar: 'يراجع كل إحالة ويتخذ القرار النهائي.' } },
        steps: [
          { edges: [['trigger', 'orch']], text: { en: 'Advance passenger information arrives before the flight lands.', ar: 'تصل معلومات المسافرين المسبقة قبل هبوط الطائرة.' } },
          { edges: [['orch', 'flow']], text: { en: 'The passenger flow agent forecasts the arrival wave and proposes lanes and staffing.', ar: 'يتنبأ وكيل تدفق المسافرين بموجة الوصول ويقترح المسارات والكوادر.' } },
          { edges: [['orch', 'identity'], ['identity', 'document']], text: { en: 'At the gates, the identity and document agents verify each traveller and travel document.', ar: 'عند البوابات، يتحقق وكيلا الهوية والوثائق من كل مسافر ووثيقة سفره.' } },
          { edges: [['document', 'policy'], ['policy', 'risk']], text: { en: 'The policy agent checks entry rules; the risk agent flags anything unusual.', ar: 'يتحقق وكيل السياسات من قواعد الدخول، ويرصد وكيل المخاطر أي أمر غير اعتيادي.' } },
          { edges: [['risk', 'clear'], ['risk', 'refer']], text: { en: 'Eligible travellers clear automatically; exceptions are referred.', ar: 'يعبر المسافرون المؤهلون آلياً، وتُحال الحالات الاستثنائية.' } },
          { edges: [['refer', 'human']], text: { en: 'A border officer reviews every referral and decides.', ar: 'يراجع ضابط الحدود كل إحالة ويتخذ القرار.' } }
        ]
      },
      stories: [
        { id: 'dxb-redcarpet', status: 'operational', date: '2026-10-20',
          country: { en: 'United Arab Emirates (Dubai)', ar: 'الإمارات العربية المتحدة (دبي)' }, org: { en: 'General Directorate of Identity and Foreigners Affairs – Dubai (GDRFA Dubai)', ar: 'الإدارة العامة للهوية وشؤون الأجانب – دبي' },
          title: { en: 'Red Carpet: an AI-powered travel corridor', ar: 'السجادة الحمراء: ممر سفر مدعوم بالذكاء الاصطناعي' },
          challenge: { en: 'Traditional passport lanes clear one passenger at a time, which builds waiting time at one of the world’s busiest airports.', ar: 'تُنجز مسارات الجوازات التقليدية إجراءات مسافر واحد في كل مرة، ما يزيد وقت الانتظار في أحد أكثر مطارات العالم ازدحاماً.' },
          application: { en: 'A smart corridor at Dubai International Airport uses AI and biometric recognition to verify passengers’ identities and complete clearance automatically, so they walk through without presenting documents or stopping. Up to 10 passengers can pass at the same time.', ar: 'ممر ذكي في مطار دبي الدولي يستخدم الذكاء الاصطناعي وتقنيات التعرف الحيوي للتحقق من هوية المسافرين وإنجاز إجراءاتهم آلياً، فيعبرون دون إبراز وثائق أو توقف، ويمكن لما يصل إلى 10 مسافرين العبور في وقت واحد.' },
          outcomes: [
            { en: 'Travel clearance in under five seconds, described as the world’s fastest; capacity increased tenfold; passenger satisfaction above 99%.', ar: 'إنجاز إجراءات السفر في أقل من خمس ثوانٍ، وهو الأسرع عالمياً بحسب المصدر، ومضاعفة الطاقة الاستيعابية عشر مرات، ونسبة رضا للمسافرين تتجاوز 99%.', src: 'gdrfa-redcarpet-2026' },
            { en: 'Won the Dubai-it Award for Projects in the Field of Government in October 2026.', ar: 'فاز بجائزة «Dubai-it» للمشاريع في المجال الحكومي في أكتوبر 2026.', src: 'gdrfa-redcarpet-2026' }
          ],
          src: ['gdrfa-redcarpet-2026'] },
        { id: 'sg-passportless', status: 'operational', date: '2026-05-08',
          country: { en: 'Singapore', ar: 'سنغافورة' }, org: { en: 'Immigration & Checkpoints Authority (ICA)', ar: 'هيئة الهجرة ونقاط التفتيش (ICA)' },
          title: { en: 'Passport-less immigration clearance', ar: 'إنجاز إجراءات الهجرة دون جواز سفر' },
          challenge: { en: 'Rising traveller numbers at Changi Airport and the land checkpoints, with finite officers and space.', ar: 'تزايد أعداد المسافرين في مطار شانغي والمنافذ البرية مع محدودية الكوادر والمساحة.' },
          application: { en: 'Automated lanes verify travellers with face and iris biometrics, so most do not need to show a passport. Land checkpoints also accept QR codes from the MyICA app.', ar: 'مسارات آلية تتحقق من المسافرين عبر القياسات الحيوية للوجه والقزحية، فلا يحتاج معظمهم إلى إبراز جواز السفر. وتقبل المنافذ البرية أيضاً رموز QR من تطبيق MyICA.' },
          outcomes: [
            { en: 'Average clearance time fell by 60%, from 25 seconds to 10 seconds (Changi Airport, 2024).', ar: 'انخفض متوسط زمن العبور بنسبة 60%، من 25 ثانية إلى 10 ثوانٍ (مطار شانغي، 2024).', src: 'ica-pplc-2024' },
            { en: 'Close to 127 million travellers cleared without producing a passport in 2025, a 270.2% increase on 2024.', ar: 'أنجز نحو 127 مليون مسافر إجراءات الهجرة دون إبراز جواز السفر في 2025، بزيادة 270.2% عن 2024.', src: 'ica-ncc-2026' }
          ],
          src: ['ica-pplc-2024', 'ica-ncc-2026'] },
        { id: 'eu-ees', status: 'operational', date: '2026-04-10',
          country: { en: 'European Union and Schengen states', ar: 'الاتحاد الأوروبي ودول شنغن' }, org: { en: 'European Commission and 29 European countries', ar: 'المفوضية الأوروبية و29 دولة أوروبية' },
          title: { en: 'Entry/Exit System replaces passport stamps', ar: 'نظام الدخول والخروج يحل محل أختام الجوازات' },
          challenge: { en: 'Manual passport stamping made it hard to track short stays and detect overstays reliably.', ar: 'كان ختم الجوازات يدوياً يصعّب تتبع الإقامات القصيرة ورصد تجاوز مدة الإقامة بدقة.' },
          application: { en: 'An automated system registers non-EU short-stay travellers with their travel document data and biometrics (fingerprints and facial images) each time they cross an external border.', ar: 'نظام آلي يسجّل المسافرين من خارج الاتحاد الأوروبي للإقامات القصيرة ببيانات وثائق سفرهم وقياساتهم الحيوية (البصمات وصور الوجه) في كل مرة يعبرون فيها حدوداً خارجية.' },
          outcomes: [
            { en: 'Progressive roll-out began on 12 October 2025 in 29 European countries.', ar: 'بدأ التطبيق التدريجي في 12 أكتوبر 2025 في 29 دولة أوروبية.', src: 'ec-ees-2025' },
            { en: 'Fully operational since 10 April 2026, replacing passport stamping.', ar: 'يعمل بالكامل منذ 10 أبريل 2026 ليحل محل ختم الجوازات.', src: 'ec-ees-2026' }
          ],
          src: ['ec-ees-2025', 'ec-ees-2026'] },
        { id: 'dtc', status: 'pilot', date: '2025-11',
          country: { en: 'International', ar: 'دولي' }, org: { en: 'ICAO, the Netherlands and the European Commission', ar: 'الإيكاو وهولندا والمفوضية الأوروبية' },
          title: { en: 'Digital Travel Credentials', ar: 'بيانات اعتماد السفر الرقمية' },
          challenge: { en: 'Identity checks still happen mostly at the border, on arrival.', ar: 'لا تزال معظم إجراءات التحقق من الهوية تتم عند المنفذ الحدودي لحظة الوصول.' },
          application: { en: 'A digital version of passport data, cryptographically linked to the physical passport, that travellers can share before travel so checks can start early. With the first type (DTC-1), travellers still carry their passport.', ar: 'نسخة رقمية من بيانات جواز السفر مرتبطة تشفيرياً بالجواز الفعلي، يشاركها المسافر قبل السفر ليبدأ التحقق مبكراً. ومع النوع الأول (DTC-1) يظل المسافر حاملاً جوازه.' },
          outcomes: [
            { en: 'ICAO published a state implementation guide for Digital Travel Credentials in September 2025.', ar: 'نشرت الإيكاو دليلاً للدول لتطبيق بيانات اعتماد السفر الرقمية في سبتمبر 2025.', src: 'icao-dtc-2025' },
            { en: 'A DTC-1 pilot in the Netherlands was presented at the ICAO TRIP Symposium in November 2025, with wider implementation planned from mid-2026.', ar: 'عُرضت تجربة هولندية لبيانات الاعتماد من النوع الأول في ندوة الإيكاو TRIP في نوفمبر 2025، مع خطة لتوسيع التطبيق اعتباراً من منتصف 2026.', src: 'icao-trip-nl-2025' },
            { en: 'The European Commission proposed an ‘EU Digital Travel’ app in October 2024; using it would be voluntary and free of charge.', ar: 'اقترحت المفوضية الأوروبية في أكتوبر 2024 تطبيق «السفر الرقمي للاتحاد الأوروبي»، على أن يكون استخدامه طوعياً ومجانياً.', src: 'ec-dtc-2024' }
          ],
          src: ['icao-dtc-2025', 'icao-trip-nl-2025', 'ec-dtc-2024'] }
      ],
      outlook: [
        { h: 'near', title: { en: 'Pre-arrival verification', ar: 'التحقق قبل الوصول' }, text: { en: 'Identity and eligibility confirmed before the traveller boards.', ar: 'تأكيد الهوية والأهلية قبل صعود المسافر إلى الطائرة.' } },
        { h: 'mid', title: { en: 'Seamless borders', ar: 'حدود سلسة' }, text: { en: 'Most travellers cross without stopping; officers focus on risk.', ar: 'يعبر معظم المسافرين دون توقف، ويركّز الضباط على المخاطر.' } },
        { h: 'mid', title: { en: 'Proactive immigration services', ar: 'خدمات هجرة استباقية' }, text: { en: 'Residents are offered renewals and permits before they expire.', ar: 'تُعرض على المقيمين خدمات التجديد والتصاريح قبل انتهائها.' } },
        { h: 'long', title: { en: 'Interoperable digital identities', ar: 'هويات رقمية قابلة للتشغيل البيني' }, text: { en: 'Trusted digital credentials recognised across borders.', ar: 'بيانات اعتماد رقمية موثوقة ومعترف بها عبر الحدود.' } }
      ]
    },

    /* ================================================================= 02 */
    {
      id: 'government', num: '02', icon: 'city', accent: '#7fb2ff', image: 'government',
      radar: { sector: 'government-smart-cities' },
      title: { en: 'Government & Smart Cities', ar: 'الحكومة والمدن الذكية' },
      tagline: { en: 'Proactive public services and intelligent urban ecosystems.', ar: 'خدمات عامة استباقية ومنظومات حضرية ذكية.' },
      intro: {
        en: 'Governments are moving from digital forms to proactive, data-driven services, and are building the governance that keeps AI trustworthy.',
        ar: 'تنتقل الحكومات من النماذج الرقمية إلى خدمات استباقية قائمة على البيانات، وتبني منظومات الحوكمة التي تحافظ على موثوقية الذكاء الاصطناعي.'
      },
      stats: [
        { id: 'oecd-use', viz: 'ring', value: 97, unit: { en: '%', ar: '%' },
          label: { en: 'of OECD countries (35 of 36) use AI in at least one area of government', ar: 'من دول منظمة التعاون الاقتصادي والتنمية (35 من 36) تستخدم الذكاء الاصطناعي في مجال حكومي واحد على الأقل' }, src: ['oecd-dgo-2026'] },
        { id: 'oecd-impact', viz: 'ring', value: 28, unit: { en: '%', ar: '%' }, tone: 'gold',
          label: { en: 'of OECD countries (10 of 36) measure the impact of their AI use cases: measurement lags adoption', ar: 'فقط من دول المنظمة (10 من 36) تقيس أثر حالات استخدامها للذكاء الاصطناعي، فالقياس متأخر عن التبني' }, src: ['oecd-dgo-2026'] },
        { id: 'oecd-cases', viz: 'count', value: 200, unit: { en: 'use cases', ar: 'حالة استخدام' },
          label: { en: 'studied across 11 core functions of government', ar: 'دُرست عبر 11 وظيفة حكومية أساسية' }, src: ['oecd-gwai-2025'] }
      ],
      today: [
        { id: 'knowledge', icon: 'book', title: { en: 'Government knowledge assistants', ar: 'مساعدو المعرفة الحكومية' },
          text: { en: 'Staff ask questions in plain language and get answers from approved policies and records.', ar: 'يطرح الموظفون أسئلتهم بلغة واضحة ويحصلون على إجابات من السياسات والسجلات المعتمدة.' },
          value: { en: 'Faster, consistent answers for staff.', ar: 'إجابات أسرع ومتسقة للموظفين.' } },
        { id: 'citizen', icon: 'chat', title: { en: 'Intelligent citizen service assistants', ar: 'المساعدون الأذكياء لخدمة المتعاملين' },
          text: { en: 'Chat and voice assistants answer common enquiries around the clock and hand over to people when needed.', ar: 'مساعدون نصيون وصوتيون يجيبون عن الاستفسارات الشائعة على مدار الساعة ويحيلون إلى الموظفين عند الحاجة.' },
          value: { en: 'Help at any hour, shorter waits.', ar: 'مساعدة في أي وقت وانتظار أقل.' } },
        { id: 'traffic', icon: 'signal', title: { en: 'Urban traffic optimization', ar: 'تحسين الحركة المرورية في المدن' },
          text: { en: 'Traffic signals and plans adapt to live conditions.', ar: 'تتكيف الإشارات وخطط المرور مع الظروف اللحظية.' },
          value: { en: 'Less time in traffic.', ar: 'وقت أقل في الازدحام.' } },
        { id: 'flood', icon: 'storm', title: { en: 'Flood and disaster forecasting', ar: 'التنبؤ بالفيضانات والكوارث' },
          text: { en: 'Models combine weather, terrain and sensor data to warn earlier.', ar: 'نماذج تدمج بيانات الطقس والتضاريس وأجهزة الاستشعار لإطلاق الإنذار مبكراً.' },
          value: { en: 'Earlier, better-targeted warnings.', ar: 'إنذارات أبكر وأدق استهدافاً.' } },
        { id: 'procure', icon: 'tender', title: { en: 'Public procurement intelligence', ar: 'ذكاء المشتريات الحكومية' },
          text: { en: 'AI reads specifications, finds comparable past contracts and supports price estimates.', ar: 'يقرأ الذكاء الاصطناعي المواصفات ويجد العقود السابقة المماثلة ويدعم تقدير الأسعار.' },
          value: { en: 'Better value, less manual work.', ar: 'قيمة أفضل وجهد يدوي أقل.' } },
        { id: 'workforce', icon: 'users', title: { en: 'Smart workforce planning', ar: 'التخطيط الذكي للقوى العاملة' },
          text: { en: 'Forecasts demand for services and skills to plan staffing and training.', ar: 'يتنبأ بالطلب على الخدمات والمهارات لتخطيط التوظيف والتدريب.' },
          value: { en: 'The right people in the right roles.', ar: 'الكفاءات المناسبة في الأدوار المناسبة.' } }
      ],
      trends: [
        { id: 'gov-assistants', radar: 'government-wide-assistants', horizon: 'now', icon: 'chat', title: { en: 'Government-wide AI assistants', ar: 'مساعدون حكوميون شاملون' },
          text: { en: 'One assistant across agencies instead of one per website.', ar: 'مساعد واحد عبر الجهات الحكومية بدلاً من مساعد لكل موقع.' } },
        { id: 'governance', radar: 'explainable-ai-governance', horizon: 'now', icon: 'scale', title: { en: 'Explainable AI and governance', ar: 'الذكاء الاصطناعي القابل للتفسير والحوكمة' },
          text: { en: 'Algorithm registers, transparency standards and impact measurement.', ar: 'سجلات للخوارزميات ومعايير للشفافية وقياس للأثر.' } },
        { id: 'sovereign', radar: 'sovereign-ai', horizon: 'now', icon: 'server', title: { en: 'Sovereign AI infrastructure', ar: 'بنية تحتية سيادية للذكاء الاصطناعي' },
          text: { en: 'National computing capacity and models hosted under national control.', ar: 'قدرات حوسبة ونماذج وطنية تُستضاف تحت السيطرة الوطنية.' } },
        { id: 'twins', radar: 'urban-digital-twins', horizon: 'next', icon: 'twin', title: { en: 'Urban digital twins', ar: 'التوائم الرقمية الحضرية' },
          text: { en: 'Live virtual models of a city to test plans before building.', ar: 'نماذج افتراضية حيّة للمدينة لاختبار الخطط قبل التنفيذ.' } },
        { id: 'proactive', radar: 'proactive-services', horizon: 'next', icon: 'bell', title: { en: 'Proactive services', ar: 'الخدمات الاستباقية' },
          text: { en: 'Services offered at life events, before citizens have to apply.', ar: 'خدمات تُقدَّم عند الأحداث الحياتية قبل أن يضطر المتعامل إلى طلبها.' } },
        { id: 'interop', radar: 'cross-government-interoperability', horizon: 'later', icon: 'network', title: { en: 'Cross-government data interoperability', ar: 'قابلية تشغيل البيانات بين الجهات الحكومية' },
          text: { en: 'Agencies share data securely and only once, with the citizen’s consent.', ar: 'تتبادل الجهات البيانات بأمان ولمرة واحدة فقط، بموافقة المتعامل.' } }
      ],
      agentic: {
        layout: 'radial',
        title: { en: 'Intelligent Government Services Orchestrator', ar: 'منسّق الخدمات الحكومية الذكي' },
        scenario: { en: 'A family registers a newborn. Agents assemble the services the family is entitled to; a case officer approves any exception.', ar: 'تسجّل أسرة مولوداً جديداً. يجمع الوكلاء الخدمات التي تستحقها الأسرة، ويعتمد الموظف المختص أي استثناء.' },
        trigger: { x: 92, y: 280, icon: 'baby', label: { en: 'Life event: a newborn is registered', ar: 'حدث حياتي: تسجيل مولود جديد' } },
        orch: { x: 500, y: 280, label: { en: 'Government Services Orchestrator', ar: 'منسّق الخدمات الحكومية' } },
        agents: [
          { id: 'eligibility', x: 500, y: 78, icon: 'check', name: { en: 'Eligibility', ar: 'الأهلية' },
            role: { en: 'Checks which services and benefits the family qualifies for.', ar: 'يتحقق من الخدمات والمزايا التي تستحقها الأسرة.' },
            tasks: [{ en: 'Matches the life event to entitlements', ar: 'يربط الحدث الحياتي بالاستحقاقات' }, { en: 'Uses only data the family agreed to share', ar: 'يستخدم فقط البيانات التي وافقت الأسرة على مشاركتها' }],
            value: { en: 'No missed entitlements.', ar: 'لا استحقاقات فائتة.' } },
          { id: 'policy', x: 712, y: 186, icon: 'scale', name: { en: 'Policy', ar: 'السياسات' },
            role: { en: 'Interprets the current rules and cites the clause behind each step.', ar: 'يفسّر القواعد السارية ويذكر البند الذي تستند إليه كل خطوة.' },
            tasks: [{ en: 'Reads approved policy sources', ar: 'يقرأ مصادر السياسات المعتمدة' }, { en: 'Flags conflicting rules', ar: 'ينبّه إلى القواعد المتعارضة' }],
            value: { en: 'Explainable, consistent decisions.', ar: 'قرارات متسقة وقابلة للتفسير.' } },
          { id: 'citizen', x: 640, y: 448, icon: 'chat', name: { en: 'Citizen Services', ar: 'خدمة المتعاملين' },
            role: { en: 'Prepares pre-filled applications and explains them in plain Arabic or English.', ar: 'يُعدّ طلبات معبأة مسبقاً ويشرحها بلغة عربية أو إنجليزية واضحة.' },
            tasks: [{ en: 'Pre-fills forms from existing records', ar: 'يعبئ النماذج مسبقاً من السجلات القائمة' }, { en: 'Answers questions at any hour', ar: 'يجيب عن الأسئلة في أي وقت' }],
            value: { en: 'One simple offer instead of many forms.', ar: 'عرض واحد بسيط بدلاً من نماذج متعددة.' } },
          { id: 'workflow', x: 360, y: 448, icon: 'flowchart', name: { en: 'Workflow', ar: 'سير العمل' },
            role: { en: 'Routes tasks to each agency and tracks them to completion.', ar: 'يوجّه المهام إلى كل جهة ويتابعها حتى الإنجاز.' },
            tasks: [{ en: 'Coordinates hand-offs between agencies', ar: 'ينسّق التسليم بين الجهات' }, { en: 'Tracks service levels', ar: 'يتابع مستويات الخدمة' }],
            value: { en: 'Fewer delays between departments.', ar: 'تأخير أقل بين الإدارات.' } },
          { id: 'compliance', x: 288, y: 186, icon: 'shield', name: { en: 'Compliance', ar: 'الامتثال' },
            role: { en: 'Checks data protection, consent and audit requirements at every step.', ar: 'يتحقق من متطلبات حماية البيانات والموافقة والتدقيق في كل خطوة.' },
            tasks: [{ en: 'Consent and data-sharing checks', ar: 'التحقق من الموافقة ومشاركة البيانات' }, { en: 'Keeps a complete audit log', ar: 'يحتفظ بسجل تدقيق كامل' }],
            value: { en: 'Trust built in.', ar: 'ثقة راسخة في كل خطوة.' } }
        ],
        outputs: [
          { id: 'bundle', x: 910, y: 150, icon: 'gift', label: { en: 'One proactive service offer', ar: 'عرض خدمات استباقي واحد' } }
        ],
        human: { x: 910, y: 410, label: { en: 'Case officer', ar: 'الموظف المختص' }, text: { en: 'Approves exceptions and reviews special cases.', ar: 'يعتمد الاستثناءات ويراجع الحالات الخاصة.' } },
        steps: [
          { edges: [['trigger', 'orch']], text: { en: 'With the family’s consent, the birth registration starts the orchestrator.', ar: 'بموافقة الأسرة، يُطلق تسجيلُ المولود عملَ المنسّق.' } },
          { edges: [['orch', 'eligibility'], ['orch', 'policy']], text: { en: 'The eligibility and policy agents work out which services apply and why.', ar: 'يحدد وكيلا الأهلية والسياسات الخدمات المستحقة وأسبابها.' } },
          { edges: [['orch', 'compliance'], ['compliance', 'eligibility']], text: { en: 'The compliance agent confirms consent and data-sharing rules before data moves.', ar: 'يتأكد وكيل الامتثال من الموافقة وقواعد مشاركة البيانات قبل نقلها.' } },
          { edges: [['orch', 'workflow'], ['workflow', 'citizen']], text: { en: 'The workflow agent routes tasks across agencies; the citizen services agent pre-fills one simple application.', ar: 'يوجّه وكيل سير العمل المهام بين الجهات، ويعبئ وكيل خدمة المتعاملين طلباً واحداً بسيطاً.' } },
          { edges: [['orch', 'bundle']], text: { en: 'The family receives one proactive offer and confirms it.', ar: 'تتلقى الأسرة عرضاً استباقياً واحداً وتؤكده.' } },
          { edges: [['orch', 'human']], text: { en: 'Exceptions go to a case officer for approval.', ar: 'تُحال الاستثناءات إلى الموظف المختص لاعتمادها.' } }
        ]
      },
      stories: [
        { id: 'oecd', status: 'operational', date: '2026-06',
          country: { en: '36 OECD countries', ar: '36 دولة في منظمة التعاون الاقتصادي والتنمية' }, org: { en: 'OECD', ar: 'منظمة التعاون الاقتصادي والتنمية' },
          title: { en: 'AI is now used across most governments', ar: 'الذكاء الاصطناعي مستخدم الآن في معظم الحكومات' },
          challenge: { en: 'Governments need evidence of where AI helps, and of how to govern it.', ar: 'تحتاج الحكومات إلى أدلة على مجالات فائدة الذكاء الاصطناعي وكيفية حوكمته.' },
          application: { en: 'AI in internal processes, public services, policymaking and oversight, tracked through the OECD Digital Government Index survey.', ar: 'استخدام الذكاء الاصطناعي في العمليات الداخلية والخدمات العامة وصنع السياسات والرقابة، ويُرصد عبر مسح مؤشر الحكومة الرقمية لمنظمة التعاون الاقتصادي والتنمية.' },
          outcomes: [
            { en: '35 of 36 countries (97%) use AI in at least one area of government.', ar: '35 من 36 دولة (97%) تستخدم الذكاء الاصطناعي في مجال حكومي واحد على الأقل.', src: 'oecd-dgo-2026' },
            { en: 'Use in internal processes rose from 70% of countries in 2023 to 86% in 2025; in public services from 67% to 75%.', ar: 'ارتفع الاستخدام في العمليات الداخلية من 70% من الدول في 2023 إلى 86% في 2025، وفي الخدمات العامة من 67% إلى 75%.', src: 'oecd-dgo-2026' },
            { en: 'Only 10 of 36 (28%) measure the impact of their AI use cases.', ar: '10 دول فقط من 36 (28%) تقيس أثر حالات استخدامها للذكاء الاصطناعي.', src: 'oecd-dgo-2026' }
          ],
          src: ['oecd-dgo-2026', 'oecd-gwai-2025'] },
        { id: 'kr-pps', status: 'operational', date: '2026-11-05',
          country: { en: 'Republic of Korea', ar: 'جمهورية كوريا' }, org: { en: 'Public Procurement Service (PPS)', ar: 'هيئة المشتريات العامة (PPS)' },
          title: { en: 'AI support for public procurement price estimates', ar: 'دعم تقدير أسعار المشتريات الحكومية بالذكاء الاصطناعي' },
          challenge: { en: 'Preparing estimated prices for tenders is manual: reading specifications, finding similar past projects and requesting quotes.', ar: 'إعداد الأسعار التقديرية للمناقصات عمل يدوي يشمل قراءة المواصفات والبحث عن مشاريع سابقة مماثلة وطلب عروض الأسعار.' },
          application: { en: 'An AI system analyses the specification documents attached to bid notices, extracts the key points, finds similar past projects, recommends suppliers from their bidding history and sends quote requests from the same system.', ar: 'نظام ذكاء اصطناعي يحلل مستندات المواصفات المرفقة بإعلانات المناقصات ويستخلص أهم نقاطها، ويجد مشاريع سابقة مماثلة، ويرشّح الموردين بناءً على سجلهم في المناقصات، ويرسل طلبات عروض الأسعار من النظام نفسه.' },
          outcomes: [
            { en: 'Opened to all public institutions on 5 November 2026; PPS plans to extend AI to other areas of procurement.', ar: 'أُتيح لجميع الجهات العامة في 5 نوفمبر 2026، وتعتزم الهيئة توسيع استخدام الذكاء الاصطناعي إلى مجالات أخرى في المشتريات.', src: 'pps-ai-2026' }
          ],
          src: ['pps-ai-2026'] },
        { id: 'is-assist', status: 'operational', date: '2026-10-12',
          country: { en: 'Iceland', ar: 'آيسلندا' }, org: { en: 'Digital Iceland (Ísland.is) and government agencies', ar: 'آيسلندا الرقمية (Ísland.is) والجهات الحكومية' },
          title: { en: 'AI assistants on the national services platform', ar: 'مساعدون أذكياء على المنصة الوطنية للخدمات' },
          challenge: { en: 'People need answers at any hour from dozens of agencies; 52 agencies had moved their websites to Ísland.is by March 2025.', ar: 'يحتاج الناس إلى إجابات في أي وقت من عشرات الجهات، وقد نقلت 52 جهة مواقعها إلى منصة Ísland.is بحلول مارس 2025.' },
          application: { en: 'AI assistance is one of the shared ‘digital steps’ that agencies can adopt on Ísland.is. The Social Insurance Administration runs an AI assistant that answers common questions 24/7.', ar: 'المساعدة بالذكاء الاصطناعي إحدى «الخطوات الرقمية» المشتركة التي يمكن للجهات تبنيها على منصة Ísland.is، وتشغّل إدارة التأمينات الاجتماعية مساعداً ذكياً يجيب عن الأسئلة الشائعة على مدار الساعة.' },
          outcomes: [
            { en: 'The Social Insurance Administration completed all nine digital steps, including AI assistance (September 2026).', ar: 'أكملت إدارة التأمينات الاجتماعية جميع الخطوات الرقمية التسع، ومنها المساعدة بالذكاء الاصطناعي (سبتمبر 2026).', src: 'island-tr-2026' },
            { en: 'Iceland’s new public services strategy (October 2026) encourages more agencies to offer AI assistance that answers enquiries around the clock.', ar: 'تشجع استراتيجية الخدمات العامة الجديدة في آيسلندا (أكتوبر 2026) مزيداً من الجهات على تقديم مساعدة ذكية تجيب عن الاستفسارات على مدار الساعة.', src: 'island-strategy-2026' }
          ],
          src: ['island-rfi-2025', 'island-tr-2026', 'island-strategy-2026'] },
        { id: 'us-signals', status: 'pilot', date: '2026',
          country: { en: 'United States', ar: 'الولايات المتحدة' }, org: { en: 'San Anselmo, Marin County, California (documented by the U.S. Department of Transportation)', ar: 'سان أنسيلمو، مقاطعة مارين، كاليفورنيا (وثّقتها وزارة النقل الأمريكية)' },
          title: { en: 'AI-assisted traffic signals at a congested junction', ar: 'إشارات مرور مدعومة بالذكاء الاصطناعي عند تقاطع مزدحم' },
          challenge: { en: 'Congestion at ‘The Hub’, described as the busiest intersection in Marin County.', ar: 'الازدحام عند تقاطع «ذا هب»، الموصوف بأنه أكثر تقاطعات مقاطعة مارين ازدحاماً.' },
          application: { en: 'An AI-based controller, deployed in August 2025, runs real-time traffic simulations up to 10 times a second and picks the most effective allowed signal timing.', ar: 'وحدة تحكم قائمة على الذكاء الاصطناعي، شُغّلت في أغسطس 2025، تُجري محاكاة لحظية للحركة حتى 10 مرات في الثانية وتختار أنسب توقيت مسموح للإشارات.' },
          outcomes: [
            { en: 'Time spent in traffic at the junction fell by about 30%, saving drivers a combined 91 hours, at an estimated cost of 30 cents an hour to the city.', ar: 'انخفض الوقت المستغرق في الازدحام عند التقاطع بنحو 30%، ووفّر على السائقين 91 ساعة إجمالاً، بتكلفة تقديرية تبلغ 30 سنتاً في الساعة على المدينة.', src: 'usdot-signals-2026' }
          ],
          src: ['usdot-signals-2026'] }
      ],
      outlook: [
        { h: 'near', title: { en: 'Life-event-based services', ar: 'خدمات قائمة على الأحداث الحياتية' }, text: { en: 'Services organised around moments such as a birth, a marriage or a new job.', ar: 'خدمات منظّمة حول مناسبات مثل الولادة أو الزواج أو الوظيفة الجديدة.' } },
        { h: 'mid', title: { en: 'Measured, accountable AI', ar: 'ذكاء اصطناعي خاضع للقياس والمساءلة' }, text: { en: 'Every use case measured for impact and listed in a public register.', ar: 'قياس أثر كل حالة استخدام وإدراجها في سجل عام.' } },
        { h: 'mid', title: { en: 'Proactive citizen assistance', ar: 'مساعدة استباقية للمتعاملين' }, text: { en: 'Government reaches out first, with consent, when help is due.', ar: 'تبادر الحكومة بالتواصل، بموافقة المتعامل، عند استحقاق الخدمة.' } },
        { h: 'long', title: { en: 'Cross-government agent orchestration', ar: 'تنسيق الوكلاء عبر الجهات الحكومية' }, text: { en: 'Agents in different agencies coordinate one outcome for the citizen.', ar: 'يتعاون وكلاء من جهات مختلفة لتحقيق نتيجة واحدة للمتعامل.' } }
      ]
    },

    /* ================================================================= 03 */
    {
      id: 'aviation', num: '03', icon: 'plane', accent: '#a78bfa', image: 'aviation',
      radar: { sector: 'aviation-airports' },
      title: { en: 'Aviation & Airports', ar: 'الطيران والمطارات' },
      tagline: { en: 'Intelligent airport operations and next-generation travel experiences.', ar: 'عمليات مطارات ذكية وتجارب سفر من الجيل التالي.' },
      intro: {
        en: 'With passenger numbers rising every year, airports are using AI to predict, coordinate and automate their operations.',
        ar: 'مع تزايد أعداد المسافرين عاماً بعد عام، تستخدم المطارات الذكاء الاصطناعي للتنبؤ بعملياتها وتنسيقها وأتمتتها.'
      },
      stats: [
        { id: 'iata-pax', viz: 'count', value: 5.1, unit: { en: 'billion', ar: 'مليار' },
          label: { en: 'airline passengers expected worldwide in 2026', ar: 'مسافر جواً متوقعون حول العالم في 2026' },
          delta: { en: '+2.4% on 2025', ar: '+2.4% مقارنة بعام 2025' }, src: ['iata-2026-06'] },
        { id: 'iata-plf', viz: 'ring', value: 83.6, unit: { en: '%', ar: '%' },
          label: { en: 'of seats filled in 2025, a record full-year load factor', ar: 'من المقاعد شُغلت في 2025، وهو معامل إشغال قياسي لعام كامل' }, src: ['iata-2026-01'] },
        { id: 'changi-atv', viz: 'dots', value: 24, lit: 2, soon: 6,
          label: { en: 'autonomous baggage tractors planned at Changi by 2027; 2 in live operations since January 2026', ar: 'جراراً ذاتي القيادة للأمتعة مخطط لها في مطار شانغي بحلول 2027، منها 2 في التشغيل الفعلي منذ يناير 2026' },
          legend: [{ en: 'In live operations', ar: 'في التشغيل الفعلي' }, { en: 'Next route, planned for 2026', ar: 'المسار التالي، مخطط له في 2026' }, { en: 'Planned by 2027', ar: 'مخطط بحلول 2027' }],
          src: ['changi-atv-2026'] }
      ],
      today: [
        { id: 'demand', icon: 'chart', title: { en: 'Passenger demand forecasting', ar: 'التنبؤ بالطلب على السفر' },
          text: { en: 'Forecasts passenger volumes by flight, hour and terminal.', ar: 'التنبؤ بأعداد المسافرين لكل رحلة وساعة ومبنى.' },
          value: { en: 'Better staffing and capacity plans.', ar: 'خطط أفضل للكوادر والطاقة الاستيعابية.' } },
        { id: 'gates', icon: 'gate', title: { en: 'Gate and stand optimization', ar: 'تحسين تخصيص البوابات ومواقف الطائرات' },
          text: { en: 'Assigns gates and aircraft stands as schedules change.', ar: 'تخصيص البوابات ومواقف الطائرات مع تغيّر الجداول.' },
          value: { en: 'Fewer remote stands and bus transfers.', ar: 'تقليل المواقف البعيدة والتنقل بالحافلات.' } },
        { id: 'maintenance', icon: 'wrench', title: { en: 'Predictive aircraft maintenance', ar: 'الصيانة التنبؤية للطائرات' },
          text: { en: 'Sensor data predicts component issues before they cause delays.', ar: 'تتنبأ بيانات المستشعرات بأعطال المكونات قبل أن تسبب تأخيراً.' },
          value: { en: 'Fewer technical delays.', ar: 'تأخيرات فنية أقل.' } },
        { id: 'baggage', icon: 'bag', title: { en: 'Intelligent baggage tracking', ar: 'التتبع الذكي للأمتعة' },
          text: { en: 'Tracks bags end to end and predicts the ones at risk of missing a connection.', ar: 'تتبع الأمتعة من البداية إلى النهاية والتنبؤ بالأمتعة المعرضة لفوات الرحلة الموصلة.' },
          value: { en: 'Fewer mishandled bags.', ar: 'حالات أقل لتأخر الأمتعة أو فقدانها.' } },
        { id: 'flow', icon: 'flow', title: { en: 'Passenger flow optimization', ar: 'تحسين تدفق المسافرين' },
          text: { en: 'Measures queues at check-in, security and immigration and redeploys staff.', ar: 'قياس الطوابير عند تسجيل الوصول والتفتيش الأمني والجوازات وإعادة توزيع الكوادر.' },
          value: { en: 'Shorter, more predictable waits.', ar: 'انتظار أقصر ويمكن توقعه.' } },
        { id: 'disruption', icon: 'storm', title: { en: 'Flight disruption management', ar: 'إدارة اضطرابات الرحلات' },
          text: { en: 'Models the knock-on effects of weather or delays and proposes recovery options.', ar: 'محاكاة الآثار المتتالية للطقس أو التأخير واقتراح خيارات التعافي.' },
          value: { en: 'Faster recovery.', ar: 'تعافٍ أسرع.' } },
        { id: 'ground', icon: 'tractor', title: { en: 'Ground handling automation', ar: 'أتمتة الخدمات الأرضية' },
          text: { en: 'Autonomous tractors and vehicles move bags and equipment airside.', ar: 'جرارات ومركبات ذاتية القيادة تنقل الأمتعة والمعدات في ساحة الطيران.' },
          value: { en: 'Higher productivity and safety airside.', ar: 'إنتاجية وسلامة أعلى في ساحة الطيران.' } }
      ],
      trends: [
        { id: 'autonomous', radar: 'autonomous-airside-vehicles', horizon: 'now', icon: 'tractor', title: { en: 'Autonomous airside vehicles', ar: 'المركبات ذاتية القيادة في ساحة الطيران' },
          text: { en: 'Driverless tractors, buses and dollies under remote supervision.', ar: 'جرارات وحافلات وعربات بلا سائق تحت إشراف عن بُعد.' } },
        { id: 'turnaround', radar: 'ai-turnaround', horizon: 'now', icon: 'camera', title: { en: 'AI turnaround coordination', ar: 'تنسيق خدمة الطائرة بالذكاء الاصطناعي' },
          text: { en: 'Video analytics tracks turnaround tasks and predicts departure delays.', ar: 'تتابع تحليلات الفيديو مهام خدمة الطائرة بين الرحلات وتتنبأ بتأخر الإقلاع.' } },
        { id: 'aoc', radar: 'intelligent-operations-centres', horizon: 'now', icon: 'screen', title: { en: 'Intelligent airport operations centres', ar: 'مراكز العمليات الذكية للمطارات' },
          text: { en: 'One shared operational picture for every airport partner.', ar: 'صورة تشغيلية موحدة لجميع شركاء المطار.' } },
        { id: 'twin', radar: 'airport-digital-twins', horizon: 'next', icon: 'twin', title: { en: 'Airport-wide digital twins', ar: 'التوائم الرقمية على مستوى المطار' },
          text: { en: 'Virtual replicas that simulate irregular operations before they happen.', ar: 'نسخ افتراضية تحاكي العمليات غير الاعتيادية قبل وقوعها.' } },
        { id: 'predictive', radar: 'predictive-disruption', horizon: 'next', icon: 'storm', title: { en: 'Predictive disruption management', ar: 'الإدارة التنبؤية للاضطرابات' },
          text: { en: 'Disruptions forecast hours ahead and acted on before they cascade.', ar: 'توقّع الاضطرابات قبل ساعات والتصرف قبل تفاقمها.' } },
        { id: 'contactless', radar: 'contactless-journeys', horizon: 'next', icon: 'face', title: { en: 'Contactless passenger experiences', ar: 'تجارب سفر لاتلامسية' },
          text: { en: 'Biometric journeys from check-in to boarding.', ar: 'رحلة بالقياسات الحيوية من تسجيل الوصول حتى الصعود إلى الطائرة.' } }
      ],
      agentic: {
        layout: 'arc',
        title: { en: 'Intelligent Airport Operations Orchestrator', ar: 'منسّق عمليات المطار الذكي' },
        scenario: { en: 'A thunderstorm is forecast for the evening peak. Agents build one coordinated recovery plan, and the duty manager approves it.', ar: 'تشير التوقعات إلى عاصفة رعدية في ذروة المساء. يُعدّ الوكلاء خطة تعافٍ منسّقة واحدة، ويعتمدها مدير المناوبة.' },
        trigger: { x: 118, y: 92, icon: 'storm', label: { en: 'Storm forecast at peak hour', ar: 'توقع عاصفة في ساعة الذروة' } },
        orch: { x: 500, y: 92, label: { en: 'Airport Operations Orchestrator', ar: 'منسّق عمليات المطار' } },
        agents: [
          { id: 'flight', x: 150, y: 270, icon: 'plane', name: { en: 'Flight Operations', ar: 'عمليات الرحلات' },
            role: { en: 'Re-sequences arrivals and departures within air traffic flow limits.', ar: 'يعيد ترتيب رحلات الوصول والمغادرة ضمن قيود إدارة الحركة الجوية.' },
            tasks: [{ en: 'Updates arrival and departure estimates', ar: 'يحدّث تقديرات الوصول والمغادرة' }, { en: 'Proposes a new slot sequence', ar: 'يقترح تسلسلاً جديداً للفترات الزمنية' }],
            value: { en: 'Realistic schedules, early.', ar: 'جداول واقعية في وقت مبكر.' } },
          { id: 'pax', x: 325, y: 330, icon: 'flow', name: { en: 'Passenger Flow', ar: 'تدفق المسافرين' },
            role: { en: 'Predicts queues and protects tight connections.', ar: 'يتنبأ بالطوابير ويحمي الرحلات الموصلة القريبة.' },
            tasks: [{ en: 'Queue forecasts by checkpoint', ar: 'توقعات الطوابير لكل نقطة تفتيش' }, { en: 'Alerts for connections at risk', ar: 'تنبيهات للرحلات الموصلة المعرضة للخطر' }],
            value: { en: 'Fewer missed connections.', ar: 'رحلات موصلة فائتة أقل.' } },
          { id: 'disruption', x: 500, y: 352, icon: 'storm', name: { en: 'Disruption Management', ar: 'إدارة الاضطرابات' },
            role: { en: 'Models the knock-on impact and compares recovery options.', ar: 'يحاكي الأثر المتتالي ويقارن بين خيارات التعافي.' },
            tasks: [{ en: 'What-if simulations', ar: 'محاكاة السيناريوهات البديلة' }, { en: 'Ranks options by delay and cost', ar: 'يرتب الخيارات حسب التأخير والتكلفة' }],
            value: { en: 'Faster, better recovery decisions.', ar: 'قرارات تعافٍ أسرع وأفضل.' } },
          { id: 'resource', x: 675, y: 330, icon: 'gate', name: { en: 'Resource Optimization', ar: 'تحسين الموارد' },
            role: { en: 'Re-plans gates, stands, crews and ground handling teams.', ar: 'يعيد تخطيط البوابات والمواقف والطواقم وفرق الخدمات الأرضية.' },
            tasks: [{ en: 'Gate and stand re-allocation', ar: 'إعادة تخصيص البوابات والمواقف' }, { en: 'Crew and equipment re-assignment', ar: 'إعادة توزيع الطواقم والمعدات' }],
            value: { en: 'Assets where they are needed.', ar: 'الموارد حيث تدعو الحاجة.' } },
          { id: 'baggage', x: 850, y: 270, icon: 'bag', name: { en: 'Baggage Intelligence', ar: 'ذكاء الأمتعة' },
            role: { en: 'Re-routes bags for changed flights and flags connections at risk.', ar: 'يعيد توجيه الأمتعة للرحلات المعدلة وينبّه إلى الرحلات الموصلة المعرضة للخطر.' },
            tasks: [{ en: 'Predicts short connections', ar: 'يتنبأ بالرحلات الموصلة القصيرة' }, { en: 'Re-routes bags automatically', ar: 'يعيد توجيه الأمتعة آلياً' }],
            value: { en: 'Bags travel with their passengers.', ar: 'تسافر الأمتعة مع أصحابها.' } }
        ],
        outputs: [
          { id: 'plan', x: 380, y: 490, icon: 'check', label: { en: 'One coordinated recovery plan', ar: 'خطة تعافٍ منسّقة واحدة' } }
        ],
        human: { x: 700, y: 490, label: { en: 'Duty manager, operations centre', ar: 'مدير المناوبة، مركز العمليات' }, text: { en: 'Approves the plan before anything changes.', ar: 'يعتمد الخطة قبل تنفيذ أي تغيير.' } },
        track: [{ en: 'Forecast', ar: 'التنبؤ' }, { en: 'Simulate', ar: 'المحاكاة' }, { en: 'Re-plan', ar: 'إعادة التخطيط' }, { en: 'Merge', ar: 'الدمج' }, { en: 'Approve', ar: 'الاعتماد' }],
        trackOfStep: [0, 1, 2, 2, 3, 4],
        steps: [
          { edges: [['trigger', 'orch']], text: { en: 'A weather forecast flags reduced runway capacity at the evening peak.', ar: 'تُظهر توقعات الطقس انخفاض سعة المدرج في ذروة المساء.' } },
          { edges: [['orch', 'disruption'], ['orch', 'flight']], text: { en: 'The flight operations and disruption agents model the knock-on delays.', ar: 'يحاكي وكيلا عمليات الرحلات وإدارة الاضطرابات التأخيرات المتتالية.' } },
          { edges: [['disruption', 'resource'], ['orch', 'resource']], text: { en: 'The resource agent re-plans gates, stands, crews and ground handling.', ar: 'يعيد وكيل الموارد تخطيط البوابات والمواقف والطواقم والخدمات الأرضية.' } },
          { edges: [['disruption', 'pax'], ['orch', 'baggage']], text: { en: 'The passenger flow and baggage agents protect connections and queues.', ar: 'يحمي وكيلا تدفق المسافرين والأمتعة الرحلات الموصلة والطوابير.' } },
          { edges: [['pax', 'plan'], ['resource', 'plan'], ['flight', 'plan'], ['baggage', 'plan']], text: { en: 'The orchestrator merges the proposals into one recovery plan.', ar: 'يدمج المنسّق المقترحات في خطة تعافٍ واحدة.' } },
          { edges: [['plan', 'human']], text: { en: 'The duty manager approves it before anything changes.', ar: 'يعتمدها مدير المناوبة قبل تنفيذ أي تغيير.' } }
        ]
      },
      stories: [
        { id: 'changi-atv', status: 'operational', date: '2026-01-20',
          country: { en: 'Singapore', ar: 'سنغافورة' }, org: { en: 'Changi Airport Group, co-funded by the Civil Aviation Authority of Singapore', ar: 'مجموعة مطار شانغي، بتمويل مشترك من هيئة الطيران المدني في سنغافورة' },
          title: { en: 'Driverless baggage tractors airside', ar: 'جرارات أمتعة بلا سائق في ساحة الطيران' },
          challenge: { en: 'Raising manpower productivity airside while keeping operations safe and reliable.', ar: 'رفع إنتاجية القوى العاملة في ساحة الطيران مع الحفاظ على سلامة العمليات وموثوقيتها.' },
          application: { en: 'Fully driverless tractors, each with more than ten sensors and cameras, move passenger bags between terminals under remote supervision; a remote operator can step in at once.', ar: 'جرارات بلا سائق بالكامل، مزوّد كل منها بأكثر من عشرة مستشعرات وكاميرات، تنقل أمتعة المسافرين بين المباني تحت إشراف عن بُعد، ويمكن لمشغل عن بُعد التدخل فوراً.' },
          outcomes: [
            { en: 'Deployed after nearly a year of trials covering more than 5,000 test trips.', ar: 'شُغّلت بعد نحو عام من التجارب شملت أكثر من 5,000 رحلة اختبارية.', src: 'changi-atv-2026' },
            { en: 'Two tractors in live operations between Terminals 1 and 4; six more planned for a Terminal 2 route; the fleet is to grow to 24 by 2027.', ar: 'جراران في التشغيل الفعلي بين المبنيين 1 و4، وستة أخرى مخطط لها لمسار في المبنى 2، على أن يرتفع الأسطول إلى 24 بحلول 2027.', src: 'changi-atv-2026' }
          ],
          src: ['changi-atv-2026'] },
        { id: 'changi-turnaround', status: 'pilot', date: '2026-04-15',
          country: { en: 'Singapore', ar: 'سنغافورة' }, org: { en: 'Changi Airport Group', ar: 'مجموعة مطار شانغي' },
          title: { en: 'AI that predicts turnaround delays', ar: 'ذكاء اصطناعي يتنبأ بتأخير خدمة الطائرات' },
          challenge: { en: 'Delays in aircraft turnaround tasks ripple into late departures.', ar: 'التأخر في مهام خدمة الطائرة بين الرحلات ينعكس تأخيراً في الإقلاع.' },
          application: { en: 'Video analytics and AI track aircraft turnaround activities and predict potential departure delays, so ground handlers can redeploy resources in time. The trials support next-generation integrated operations planned for Terminal 5.', ar: 'تتابع تحليلات الفيديو والذكاء الاصطناعي أنشطة خدمة الطائرة وتتنبأ بالتأخير المحتمل في الإقلاع، ليعيد مقدمو الخدمات الأرضية توزيع مواردهم في الوقت المناسب. وتدعم هذه التجارب العمليات المتكاملة من الجيل التالي المخطط لها في المبنى 5.' },
          outcomes: [],
          src: ['changi-t5-2026'] },
        { id: 'caas-atfm', status: 'development', date: '2026-07-22',
          country: { en: 'Singapore', ar: 'سنغافورة' }, org: { en: 'Civil Aviation Authority of Singapore (CAAS)', ar: 'هيئة الطيران المدني في سنغافورة (CAAS)' },
          title: { en: 'AI-enabled air traffic flow management', ar: 'إدارة تدفق الحركة الجوية بالذكاء الاصطناعي' },
          challenge: { en: 'Rising demand for air travel and busier regional airspace.', ar: 'تزايد الطلب على السفر جواً وازدحام الأجواء الإقليمية.' },
          application: { en: 'An AI-enabled air traffic flow management tool to anticipate and analyse gaps between demand and capacity, and to propose recommendations that air navigation service providers can adopt together.', ar: 'أداة لإدارة تدفق الحركة الجوية مدعومة بالذكاء الاصطناعي لاستباق الفجوات بين الطلب والسعة وتحليلها، واقتراح توصيات يمكن لمقدمي خدمات الملاحة الجوية تبنيها معاً.' },
          outcomes: [
            { en: 'In development; since September 2025, CAAS has held daily operational coordination calls with the air traffic authorities of mainland China and Hong Kong.', ar: 'قيد التطوير، ومنذ سبتمبر 2025 تعقد الهيئة اتصالات تنسيق تشغيلي يومية مع سلطات الحركة الجوية في البر الصيني الرئيسي وهونغ كونغ.', src: 'caas-ans-2026' }
          ],
          src: ['caas-ans-2026'] },
        { id: 'yvr-twin', status: 'operational', date: null,
          country: { en: 'Canada', ar: 'كندا' }, org: { en: 'Vancouver Airport Authority', ar: 'هيئة مطار فانكوفر' },
          title: { en: 'An airport digital twin', ar: 'توأم رقمي للمطار' },
          challenge: { en: 'Seeing the whole airport at once to make data-driven decisions, including during irregular operations.', ar: 'رؤية المطار بأكمله في آن واحد لاتخاذ قرارات مبنية على البيانات، بما في ذلك أثناء العمليات غير الاعتيادية.' },
          application: { en: 'A digital twin of the airport that brings operational data together and can simulate scenarios such as flight delays and irregular operations.', ar: 'توأم رقمي للمطار يجمع البيانات التشغيلية ويمكنه محاكاة سيناريوهات مثل تأخر الرحلات والعمليات غير الاعتيادية.' },
          outcomes: [
            { en: 'The airport authority states that the digital twin has been used extensively since 2022.', ar: 'تذكر هيئة المطار أن التوأم الرقمي مستخدم على نطاق واسع منذ عام 2022.', src: 'yvr-twin' }
          ],
          src: ['yvr-twin'] }
      ],
      outlook: [
        { h: 'near', title: { en: 'Predictive operations', ar: 'عمليات تنبؤية' }, text: { en: 'Disruptions forecast hours ahead instead of managed after the fact.', ar: 'التنبؤ بالاضطرابات قبل ساعات بدلاً من إدارتها بعد وقوعها.' } },
        { h: 'mid', title: { en: 'Coordinated turnaround', ar: 'خدمة طائرات منسّقة' }, text: { en: 'Every partner works from one live turnaround plan.', ar: 'يعمل جميع الشركاء وفق خطة حيّة واحدة لخدمة الطائرة.' } },
        { h: 'mid', title: { en: 'Autonomous ground operations', ar: 'عمليات أرضية ذاتية' }, text: { en: 'Driverless vehicles move bags, cargo and equipment under remote supervision.', ar: 'مركبات بلا سائق تنقل الأمتعة والشحن والمعدات تحت إشراف عن بُعد.' } },
        { h: 'long', title: { en: 'Intelligent resource allocation', ar: 'تخصيص ذكي للموارد' }, text: { en: 'Gates, stands, staff and equipment allocated continuously by demand.', ar: 'تخصيص البوابات والمواقف والكوادر والمعدات بشكل مستمر وفق الطلب.' } }
      ]
    },

    /* ================================================================= 04 */
    {
      id: 'logistics', num: '04', icon: 'ship', accent: '#3be3a1', image: 'logistics',
      radar: { sector: 'transportation-logistics' },
      title: { en: 'Transportation & Logistics', ar: 'النقل والخدمات اللوجستية' },
      tagline: { en: 'Intelligent mobility, connected supply chains and optimized operations.', ar: 'تنقّل ذكي وسلاسل إمداد متصلة وعمليات محسّنة.' },
      intro: {
        en: 'From ports to the last mile, AI helps transport networks anticipate disruption and keep goods moving.',
        ar: 'من الموانئ حتى الميل الأخير، يساعد الذكاء الاصطناعي شبكات النقل على توقع الاضطرابات والحفاظ على انسيابية حركة البضائع.'
      },
      stats: [
        { id: 'iata-cargo', viz: 'count', value: 71.7, unit: { en: 'million tonnes', ar: 'مليون طن' },
          label: { en: 'of air cargo expected worldwide in 2026', ar: 'من الشحن الجوي متوقعة حول العالم في 2026' },
          delta: { en: '+0.2% on 2025', ar: '+0.2% مقارنة بعام 2025' }, src: ['iata-2026-06'] },
        { id: 'tuas', viz: 'compare', from: 37.5, to: 65, unit: { en: 'M TEU', ar: 'مليون حاوية نمطية' }, grow: true,
          label: { en: 'Tuas, Singapore’s automated port: capacity at completion in the 2040s, almost double the volume handled in 2021', ar: 'ميناء تواس الآلي في سنغافورة: الطاقة الاستيعابية عند اكتماله في أربعينيات هذا القرن، أي نحو ضعف ما تمت مناولته في 2021' },
          fromLabel: { en: 'Handled in 2021', ar: 'المناولة في 2021' }, toLabel: { en: 'Tuas capacity', ar: 'طاقة تواس' }, src: ['mpa-future'] },
        { id: 'rotterdam', viz: 'year', value: 2030,
          label: { en: 'Port of Rotterdam’s ambition for autonomous navigation within the port, supported by a digital twin', ar: 'طموح ميناء روتردام لتمكين الملاحة الذاتية داخل الميناء، بدعم من توأم رقمي' }, src: ['por-smart'] }
      ],
      today: [
        { id: 'routes', icon: 'route', title: { en: 'Intelligent route optimization', ar: 'التحسين الذكي للمسارات' },
          text: { en: 'Plans routes around traffic, weather and delivery windows.', ar: 'تخطيط المسارات مع مراعاة الحركة المرورية والطقس ومواعيد التسليم.' },
          value: { en: 'Less distance, less fuel.', ar: 'مسافات أقصر ووقود أقل.' } },
        { id: 'eta', icon: 'clock', title: { en: 'Shipment arrival forecasting', ar: 'التنبؤ بمواعيد وصول الشحنات' },
          text: { en: 'Predicts vessel, flight and truck arrival times from live tracking.', ar: 'التنبؤ بمواعيد وصول السفن والرحلات والشاحنات من بيانات التتبع اللحظية.' },
          value: { en: 'Reliable arrival times for planning.', ar: 'مواعيد وصول موثوقة للتخطيط.' } },
        { id: 'fleet', icon: 'truck', title: { en: 'Fleet predictive maintenance', ar: 'الصيانة التنبؤية للأساطيل' },
          text: { en: 'Vehicle sensor data flags faults before breakdowns.', ar: 'تكشف بيانات مستشعرات المركبات الأعطال قبل وقوعها.' },
          value: { en: 'Higher fleet availability.', ar: 'جاهزية أعلى للأسطول.' } },
        { id: 'port', icon: 'crane', title: { en: 'Smart port management', ar: 'الإدارة الذكية للموانئ' },
          text: { en: 'Berth, yard and crane plans adjust to live vessel movements.', ar: 'تتكيف خطط الأرصفة والساحات والرافعات مع حركة السفن اللحظية.' },
          value: { en: 'Shorter time in port for ships.', ar: 'وقت أقصر لبقاء السفن في الميناء.' } },
        { id: 'docs', icon: 'doc', title: { en: 'Cargo document intelligence', ar: 'ذكاء مستندات الشحن' },
          text: { en: 'Reads invoices, manifests and certificates and checks they are consistent.', ar: 'قراءة الفواتير وبيانات الشحن والشهادات والتحقق من اتساقها.' },
          value: { en: 'Faster clearance, fewer errors.', ar: 'تخليص أسرع وأخطاء أقل.' } },
        { id: 'capacity', icon: 'chart', title: { en: 'Demand and capacity forecasting', ar: 'التنبؤ بالطلب والطاقة الاستيعابية' },
          text: { en: 'Forecasts volumes to plan warehouse, fleet and yard capacity.', ar: 'التنبؤ بالأحجام لتخطيط سعة المستودعات والأساطيل والساحات.' },
          value: { en: 'Capacity ready before the peak.', ar: 'طاقة جاهزة قبل الذروة.' } },
        { id: 'infra', icon: 'drone', title: { en: 'Intelligent infrastructure monitoring', ar: 'المراقبة الذكية للبنية التحتية' },
          text: { en: 'Sensors and drones inspect quays, bridges and roads, and AI flags damage.', ar: 'تفحص المستشعرات والطائرات المسيّرة الأرصفة والجسور والطرق، ويرصد الذكاء الاصطناعي الأضرار.' },
          value: { en: 'Maintenance at the right time.', ar: 'صيانة في الوقت المناسب.' } }
      ],
      trends: [
        { id: 'twins', radar: 'maritime-digital-twins', horizon: 'now', icon: 'twin', title: { en: 'Maritime and logistics digital twins', ar: 'التوائم الرقمية البحرية واللوجستية' },
          text: { en: 'Live virtual ports to test plans before committing resources.', ar: 'موانئ افتراضية حيّة لاختبار الخطط قبل تخصيص الموارد.' } },
        { id: 'equipment', radar: 'connected-port-equipment', horizon: 'now', icon: 'crane', title: { en: 'Connected autonomous port equipment', ar: 'معدات الموانئ الذاتية المتصلة' },
          text: { en: 'Automated yard cranes and guided vehicles managed from a control centre.', ar: 'رافعات ساحات آلية ومركبات موجّهة تُدار من مركز تحكم.' } },
        { id: 'disruption', radar: 'supply-chain-disruption-prediction', horizon: 'now', icon: 'radar', title: { en: 'Supply chain disruption prediction', ar: 'التنبؤ باضطرابات سلاسل الإمداد' },
          text: { en: 'Early warnings from weather, congestion and geopolitical signals.', ar: 'إنذارات مبكرة من مؤشرات الطقس والازدحام والأحداث الجيوسياسية.' } },
        { id: 'vtm', radar: 'ai-vessel-traffic', horizon: 'next', icon: 'ship', title: { en: 'AI vessel traffic management', ar: 'إدارة حركة السفن بالذكاء الاصطناعي' },
          text: { en: 'Real-time situational awareness and risk alerts for busy waters.', ar: 'وعي ظرفي لحظي وتنبيهات للمخاطر في المياه المزدحمة.' } },
        { id: 'freight', radar: 'autonomous-freight', horizon: 'next', icon: 'truck', title: { en: 'Autonomous freight', ar: 'الشحن الذاتي' },
          text: { en: 'Driverless trucks, port vehicles and uncrewed vessels in defined corridors.', ar: 'شاحنات ومركبات موانئ وسفن غير مأهولة تعمل في ممرات محددة.' } },
        { id: 'multimodal', radar: 'multimodal-transport', horizon: 'later', icon: 'network', title: { en: 'Intelligent multimodal transport', ar: 'النقل الذكي متعدد الوسائط' },
          text: { en: 'Sea, air, rail and road planned as one network.', ar: 'تخطيط النقل البحري والجوي والسككي والبري كشبكة واحدة.' } }
      ],
      agentic: {
        layout: 'network',
        title: { en: 'Intelligent Logistics Orchestrator', ar: 'منسّق الخدمات اللوجستية الذكي' },
        scenario: { en: 'A vessel is delayed just as a storm warning hits the main road corridor. Agents negotiate a new plan across port, fleet and customers; a supervisor approves it.', ar: 'تتأخر سفينة في الوقت الذي يصدر فيه تحذير من عاصفة على ممر الطرق الرئيسي. يتفاوض الوكلاء على خطة جديدة تشمل الميناء والأسطول والعملاء، ويعتمدها المشرف.' },
        trigger: { x: 120, y: 92, icon: 'ship', label: { en: 'Vessel delay and storm warning', ar: 'تأخر سفينة وتحذير من عاصفة' } },
        orch: { x: 500, y: 92, label: { en: 'Logistics Orchestrator', ar: 'منسّق الخدمات اللوجستية' } },
        agents: [
          { id: 'cargo', x: 130, y: 300, icon: 'doc', name: { en: 'Cargo Intelligence', ar: 'ذكاء الشحنات' },
            role: { en: 'Reads shipment documents and flags time-critical and regulated cargo.', ar: 'يقرأ مستندات الشحن ويحدد الشحنات الحساسة للوقت والخاضعة للتنظيم.' },
            tasks: [{ en: 'Document consistency checks', ar: 'التحقق من اتساق المستندات' }, { en: 'Priority flags for perishable or regulated goods', ar: 'أولوية للبضائع سريعة التلف أو الخاضعة للتنظيم' }],
            value: { en: 'The right cargo moves first.', ar: 'تتحرك الشحنات الأهم أولاً.' } },
          { id: 'capacity', x: 330, y: 400, icon: 'crane', name: { en: 'Capacity Planning', ar: 'تخطيط الطاقة الاستيعابية' },
            role: { en: 'Re-sequences berth, yard and warehouse slots.', ar: 'يعيد ترتيب فترات الأرصفة والساحات والمستودعات.' },
            tasks: [{ en: 'Berth and yard re-planning', ar: 'إعادة تخطيط الأرصفة والساحات' }, { en: 'Warehouse slot balancing', ar: 'موازنة فترات المستودعات' }],
            value: { en: 'No congestion knock-on.', ar: 'تجنّب الازدحام المتتالي.' } },
          { id: 'disruption', x: 500, y: 270, icon: 'radar', name: { en: 'Disruption Management', ar: 'إدارة الاضطرابات' },
            role: { en: 'Assesses the impact of the delay and the weather across the network.', ar: 'يقيّم أثر التأخير والطقس على الشبكة بأكملها.' },
            tasks: [{ en: 'Impact by shipment and customer', ar: 'الأثر على كل شحنة وكل عميل' }, { en: 'Starts re-planning', ar: 'يطلق إعادة التخطيط' }],
            value: { en: 'An early, network-wide view.', ar: 'رؤية مبكرة على مستوى الشبكة.' } },
          { id: 'route', x: 670, y: 400, icon: 'route', name: { en: 'Route Optimization', ar: 'تحسين المسارات' },
            role: { en: 'Finds alternative corridors and delivery windows.', ar: 'يجد ممرات بديلة ومواعيد تسليم بديلة.' },
            tasks: [{ en: 'Avoids the storm corridor', ar: 'يتجنب ممر العاصفة' }, { en: 'Balances time, cost and emissions', ar: 'يوازن بين الوقت والتكلفة والانبعاثات' }],
            value: { en: 'Deliveries stay on time.', ar: 'تبقى عمليات التسليم في موعدها.' } },
          { id: 'fleet', x: 870, y: 300, icon: 'truck', name: { en: 'Fleet Management', ar: 'إدارة الأسطول' },
            role: { en: 'Re-assigns trucks and drivers within maintenance and working-hour rules.', ar: 'يعيد توزيع الشاحنات والسائقين ضمن قواعد الصيانة وساعات العمل.' },
            tasks: [{ en: 'Vehicle and driver matching', ar: 'مواءمة المركبات والسائقين' }, { en: 'Maintenance-aware planning', ar: 'تخطيط يراعي الصيانة' }],
            value: { en: 'A safe, available fleet.', ar: 'أسطول آمن وجاهز.' } }
        ],
        outputs: [
          { id: 'plan', x: 500, y: 505, icon: 'check', label: { en: 'Updated plan and new arrival times for customers', ar: 'خطة محدثة ومواعيد وصول جديدة للعملاء' } }
        ],
        human: { x: 880, y: 92, label: { en: 'Control-room supervisor', ar: 'مشرف غرفة التحكم' }, text: { en: 'Approves the plan before execution.', ar: 'يعتمد الخطة قبل التنفيذ.' } },
        map: [{ id: 'port', x: 130, y: 362, label: { en: 'Port', ar: 'الميناء' } }, { id: 'yard', x: 330, y: 462, label: { en: 'Yard', ar: 'الساحة' } }, { id: 'corridor', x: 500, y: 410, storm: true, label: { en: 'Main corridor', ar: 'الممر الرئيسي' } }, { id: 'warehouse', x: 870, y: 362, label: { en: 'Warehouse', ar: 'المستودع' } }],
        steps: [
          { edges: [['trigger', 'orch']], text: { en: 'A vessel delay and a storm warning arrive at the same time.', ar: 'يصل خبر تأخر سفينة وتحذير من عاصفة في الوقت نفسه.' } },
          { edges: [['orch', 'disruption'], ['orch', 'cargo']], text: { en: 'The disruption agent assesses the impact; the cargo agent flags time-critical shipments.', ar: 'يقيّم وكيل الاضطرابات الأثر، ويحدد وكيل الشحنات الشحنات الحساسة للوقت.' } },
          { edges: [['disruption', 'capacity'], ['cargo', 'capacity']], text: { en: 'The capacity agent re-sequences berth, yard and warehouse slots.', ar: 'يعيد وكيل الطاقة الاستيعابية ترتيب فترات الأرصفة والساحات والمستودعات.' } },
          { edges: [['capacity', 'route'], ['route', 'fleet'], ['fleet', 'route']], text: { en: 'The route and fleet agents negotiate: new corridors, matched with available trucks and drivers.', ar: 'يتفاوض وكيلا المسارات والأسطول: ممرات جديدة تتوافق مع الشاحنات والسائقين المتاحين.' } },
          { edges: [['route', 'plan'], ['capacity', 'plan']], text: { en: 'One updated plan with new arrival times is prepared for customers.', ar: 'تُعدّ خطة محدثة واحدة بمواعيد وصول جديدة للعملاء.' } },
          { edges: [['orch', 'human']], text: { en: 'The control-room supervisor approves the plan before execution.', ar: 'يعتمد مشرف غرفة التحكم الخطة قبل التنفيذ.' } }
        ]
      },
      stories: [
        { id: 'sg-mdt', status: 'pilot', date: '2026-03-05',
          country: { en: 'Singapore', ar: 'سنغافورة' }, org: { en: 'Maritime and Port Authority of Singapore (MPA), with GovTech', ar: 'هيئة البحرية والموانئ في سنغافورة (MPA) بالتعاون مع الوكالة الحكومية للتقنية (GovTech)' },
          title: { en: 'A Maritime Digital Twin of the Port of Singapore', ar: 'توأم رقمي بحري لميناء سنغافورة' },
          challenge: { en: 'Coordinating marine services and incident response across many operators and agencies, often manually.', ar: 'تنسيق الخدمات البحرية والاستجابة للحوادث بين العديد من المشغلين والجهات، وغالباً بصورة يدوية.' },
          application: { en: 'A virtual model of the port that combines real-time and historical port data with simulation and modelling tools, so industry and agencies can test before they invest.', ar: 'نموذج افتراضي للميناء يجمع بيانات الميناء اللحظية والتاريخية مع أدوات المحاكاة والنمذجة، لتختبر الصناعة والجهات قبل أن تستثمر.' },
          outcomes: [
            { en: 'Launched on 24 March 2025.', ar: 'أُطلق في 24 مارس 2025.', src: 'mpa-mdt-2025' },
            { en: 'Two pilots in 2026: supply services and job coordination (from Q1), aiming to reduce vessel idle time; and incident coordination (from Q2), drawing on vessel traffic, weather, drone feeds and plume models.', ar: 'تجربتان في 2026: تنسيق خدمات الإمداد والمهام (اعتباراً من الربع الأول) بهدف تقليل وقت انتظار السفن، وتنسيق الاستجابة للحوادث (اعتباراً من الربع الثاني) بالاستناد إلى بيانات حركة السفن والطقس وبث الطائرات المسيّرة ونماذج انتشار الملوثات.', src: 'mpa-cos-2026' }
          ],
          src: ['mpa-mdt-2025', 'mpa-cos-2026'] },
        { id: 'sg-tuas', status: 'operational', date: null,
          country: { en: 'Singapore', ar: 'سنغافورة' }, org: { en: 'Maritime and Port Authority of Singapore (MPA) and port operators', ar: 'هيئة البحرية والموانئ في سنغافورة (MPA) ومشغلو الموانئ' },
          title: { en: 'Tuas: an automated, intelligent port', ar: 'تواس: ميناء آلي وذكي' },
          challenge: { en: 'Growing container volumes, and the need to consolidate terminals into one more efficient port.', ar: 'تنامي أحجام الحاويات والحاجة إلى دمج المحطات في ميناء واحد أكثر كفاءة.' },
          application: { en: 'Electrified automated yard cranes and automated guided vehicles move containers between yard and wharf, managed remotely from the Tuas Port Control Centre. MPA is also developing a next-generation vessel traffic management system.', ar: 'رافعات ساحات آلية تعمل بالكهرباء ومركبات موجّهة آلياً تنقل الحاويات بين الساحة والرصيف، وتُدار عن بُعد من مركز التحكم في ميناء تواس. وتعمل الهيئة كذلك على تطوير نظام من الجيل التالي لإدارة حركة السفن.' },
          outcomes: [
            { en: 'Officially opened on 1 September 2022; at completion in the 2040s it will handle 65 million TEU, almost double the 37.5 million TEU handled in 2021.', ar: 'افتُتح رسمياً في 1 سبتمبر 2022، وعند اكتماله في أربعينيات هذا القرن ستبلغ طاقته 65 مليون حاوية نمطية، أي نحو ضعف 37.5 مليون حاوية نمطية تمت مناولتها في 2021.', src: 'mpa-future' }
          ],
          src: ['mpa-future'] },
        { id: 'nl-rotterdam', status: 'pilot', date: '2025-11-25',
          country: { en: 'Netherlands', ar: 'هولندا' }, org: { en: 'Port of Rotterdam Authority', ar: 'هيئة ميناء روتردام' },
          title: { en: 'AI for fairway traffic planning, and a port digital twin', ar: 'الذكاء الاصطناعي لتخطيط حركة الممرات الملاحية وتوأم رقمي للميناء' },
          challenge: { en: 'Planning vessel traffic in Europe’s largest port while preparing for autonomous navigation.', ar: 'تخطيط حركة السفن في أكبر موانئ أوروبا مع الاستعداد للملاحة الذاتية.' },
          application: { en: 'A pilot AI model, trained on vessel positions (AIS), visit data, restriction rules and weather, predicts arrival and departure times to advise the Harbour Master. A digital twin of the port, covering infrastructure, ship movements, weather and hydro data, is being developed.', ar: 'نموذج ذكاء اصطناعي تجريبي، دُرّب على مواقع السفن (AIS) وبيانات الزيارات وقواعد القيود والطقس، يتنبأ بمواعيد الوصول والمغادرة لتقديم المشورة لمدير الميناء. ويجري تطوير توأم رقمي للميناء يشمل البنية التحتية وحركة السفن والطقس والبيانات الهيدرولوجية.' },
          outcomes: [
            { en: 'The pilot found AI useful but not able to handle every task: departure times proved harder to predict than expected.', ar: 'وجدت التجربة أن الذكاء الاصطناعي مفيد لكنه لا يستطيع أداء كل المهام، إذ تبيّن أن التنبؤ بمواعيد المغادرة أصعب من المتوقع.', src: 'por-digital-2025' },
            { en: 'The port aims to enable autonomous navigation within the port by 2030; its 2050 vision names better use of AI as an opportunity.', ar: 'يهدف الميناء إلى تمكين الملاحة الذاتية داخله بحلول 2030، وتعدّ رؤيته لعام 2050 تحسين استخدام الذكاء الاصطناعي فرصةً للتطور.', src: 'por-smart' }
          ],
          src: ['por-digital-2025', 'por-smart', 'por-vision-2025'] },
        { id: 'sg-usv', status: 'development', date: '2026-03-05',
          country: { en: 'Singapore', ar: 'سنغافورة' }, org: { en: 'Maritime and Port Authority of Singapore (MPA)', ar: 'هيئة البحرية والموانئ في سنغافورة (MPA)' },
          title: { en: 'Uncrewed surface vessels with AI-enabled sensors', ar: 'سفن سطحية غير مأهولة بمستشعرات ذكية' },
          challenge: { en: 'Patrols, hazard monitoring and hydrographic surveys in busy port waters need a lot of manpower.', ar: 'تتطلب الدوريات ورصد المخاطر والمسوحات الهيدروغرافية في مياه الميناء المزدحمة قوى عاملة كبيرة.' },
          application: { en: 'Uncrewed surface vessels with AI-enabled sensors to support patrols, anomaly detection and hazard monitoring, and to make hydrographic surveys safer and more efficient.', ar: 'سفن سطحية غير مأهولة مزودة بمستشعرات مدعومة بالذكاء الاصطناعي لدعم الدوريات ورصد الحالات غير الاعتيادية والمخاطر، ولجعل المسوحات الهيدروغرافية أكثر أماناً وكفاءة.' },
          outcomes: [
            { en: 'Expanded trials from the second half of 2026; MPA will develop safety standards and operating procedures with industry.', ar: 'توسيع التجارب اعتباراً من النصف الثاني من 2026، وستضع الهيئة معايير السلامة وإجراءات التشغيل بالتعاون مع القطاع.', src: 'mpa-cos-2026' }
          ],
          src: ['mpa-cos-2026'] }
      ],
      outlook: [
        { h: 'near', title: { en: 'Connected logistics ecosystems', ar: 'منظومات لوجستية متصلة' }, text: { en: 'Ports, carriers and customers share one live view of every shipment.', ar: 'تتشارك الموانئ وشركات النقل والعملاء رؤية لحظية واحدة لكل شحنة.' } },
        { h: 'mid', title: { en: 'Adaptive transport networks', ar: 'شبكات نقل متكيّفة' }, text: { en: 'Networks re-plan around disruption automatically, with people in control.', ar: 'شبكات تعيد التخطيط تلقائياً حول الاضطرابات مع بقاء القرار للإنسان.' } },
        { h: 'mid', title: { en: 'Resilient supply chains', ar: 'سلاسل إمداد مرنة' }, text: { en: 'Disruption predicted early and absorbed before customers notice.', ar: 'التنبؤ المبكر بالاضطرابات واستيعابها قبل أن يشعر بها العملاء.' } },
        { h: 'long', title: { en: 'Coordinated autonomous operations', ar: 'عمليات ذاتية منسّقة' }, text: { en: 'Autonomous vessels, vehicles and equipment working as one system.', ar: 'سفن ومركبات ومعدات ذاتية تعمل كمنظومة واحدة.' } }
      ]
    }
  ];

  return { version: 'INDUSTRIES_V1', lastUpdated: '2026-12-02', ui: UI, images: IMAGES, sources: SOURCES, industries: INDUSTRIES };
});
