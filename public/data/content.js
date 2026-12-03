/* =====================================================================
   UNLEASH YOUR AGENT — CONTENT
   Booth content shared by the kiosk (browser) and the API server (Node).
   Edit this file to change tracks, demos, sessions, news and journey rules.
   Collections whose `meta.*IsSample` flag is true are labelled as sample
   content on screen — replace them with approved content and set the flag
   to false before going live.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CFT_CONTENT = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
  meta: {
    product: 'Agentic AI: Unleash Your Agent',
    event: 'GITEX 2026',
    newsIsSample: true,
    sessionsAreSample: true,
    demosAreIllustrative: true
  },
  booth: { name: 'SAS Booth', event: 'GITEX 2026', zones: [
    { id: 'main', label: 'Main Stage', short: 'Stage', x: 20, y: 20, w: 250, h: 120 },
    { id: 'a', label: 'Zone A · AI Lab', short: 'A', x: 290, y: 20, w: 170, h: 120 },
    { id: 'b', label: 'Zone B · Smart Travel', short: 'B', x: 20, y: 160, w: 170, h: 120 },
    { id: 'c', label: 'Zone C · Experience Wall', short: 'C', x: 210, y: 160, w: 120, h: 120 },
    { id: 'd', label: 'Zone D · Innovation Studio', short: 'D', x: 350, y: 160, w: 110, h: 120 }
  ]},

  roles: [
    { id: 'gov', label: 'Government Professional', icon: 'gov', desc: 'Public services & administration' },
    { id: 'tech', label: 'Technology Professional', icon: 'code', desc: 'IT, engineering & development' },
    { id: 'student', label: 'Student', icon: 'tracks', desc: 'School & university learners' },
    { id: 'leader', label: 'Business Leader', icon: 'briefcase', desc: 'Executives & decision-makers' },
    { id: 'security', label: 'Law Enforcement & Security', icon: 'shield', desc: 'Policing, investigation & safety' },
    { id: 'dataai', label: 'Technology, Data & AI', icon: 'analytics', desc: 'IT, engineering & analytics' },
    { id: 'business', label: 'Business & Leadership', icon: 'users', desc: 'Management, strategy & operations' },
    { id: 'educator', label: 'Education & Research', icon: 'book', desc: 'Students, educators & researchers' },
    { id: 'other', label: 'Other', icon: 'user', desc: 'Exploring the future of AI' }
  ],
  experience: [
    { id: 'beginner', label: 'Beginner', icon: 'spark', desc: 'I want to understand AI', level: 0 },
    { id: 'intermediate', label: 'Intermediate', icon: 'layers', desc: 'I already use AI tools', level: 1 },
    { id: 'advanced', label: 'Advanced', icon: 'rocket', desc: 'I build, implement or lead AI solutions', level: 2 }
  ],
  levels: ['Explorer', 'Practitioner', 'Innovator'],
  /* interest categories (the wizard shows one section per category) */
  interestGroups: [
    { id: 'tech', label: 'AI Technologies & Capabilities' },
    { id: 'business', label: 'Business Applications & Impact' }
  ],
  /* ids of the original eight interests are kept so earlier links and saved data stay valid */
  interests: [
    { id: 'agentic', group: 'tech', label: 'Agentic AI & Automation', icon: 'agent', desc: 'Intelligent agents & workflows' },
    { id: 'genai', group: 'tech', label: 'Generative AI', icon: 'spark', desc: 'Text, images, voice & code' },
    { id: 'ml', group: 'tech', label: 'Machine Learning', icon: 'layers', desc: 'Prediction & pattern recognition' },
    { id: 'data', group: 'tech', label: 'Data Analytics', icon: 'data', desc: 'Insights, forecasting & visualization' },
    { id: 'vision', group: 'tech', label: 'Computer Vision', icon: 'eye', desc: 'Image & video intelligence' },
    { id: 'language', group: 'tech', label: 'Language & Speech AI', icon: 'chat', desc: 'Text, voice & understanding' },
    { id: 'automation', group: 'tech', label: 'Intelligent Automation', icon: 'automation', desc: 'AI-powered workflows' },
    { id: 'dataeng', group: 'tech', label: 'Data Engineering', icon: 'stack', desc: 'Data foundations & integration' },
    { id: 'future', group: 'tech', label: 'Emerging Technologies', icon: 'rocket', desc: 'Robotics, quantum & digital twins' },
    { id: 'gov', group: 'business', label: 'Government & Public Services', icon: 'gov', desc: 'Smarter digital public services' },
    { id: 'cyber', group: 'business', label: 'Cybersecurity', icon: 'shield', desc: 'Secure systems & digital protection' },
    { id: 'safety', group: 'business', label: 'Public Safety & Security', icon: 'radar', desc: 'Policing & investigations' },
    { id: 'cx', group: 'business', label: 'Customer Experience', icon: 'cx', desc: 'Personalized customer journeys' },
    { id: 'responsible', group: 'business', label: 'Responsible AI & Governance', icon: 'scale', desc: 'Ethics, trust & regulation' },
    { id: 'strategy', group: 'business', label: 'AI Strategy & Governance', icon: 'bulb', desc: 'Innovation, ethics & responsible AI' },
    { id: 'decision', group: 'business', label: 'Business Decision-Making', icon: 'target', desc: 'Smarter decisions & productivity' },
    { id: 'productivity', group: 'business', label: 'Personal Productivity', icon: 'clock', desc: 'Working smarter with AI' }
  ],

  /* ---------- the cards Start Your AI Journey shows (steps 1 and 2) ----------
     A simpler set of cards over the same categories: every role and interest above stays, with its id, so courses,
     demos, sessions, the rules (SAS-first included), the AI recommender, saved journeys and passports keep working.
     - roleCards: the six roles on screen, in order. The roles not shown (tech, student, leader) stay valid for
       journeys made before; their visible counterparts are in roleMerges.
     - interestCards: the six cards in each interest group, in order.
     - interestMerges: a card that stands for more than one category. Choosing it selects all of them, so the journey
       is built exactly as if the visitor had picked each one. 'future' (Emerging Technologies) is no longer a card;
       its courses are still reached through related tags and the emerging track. */
  roleCards: ['gov', 'dataai', 'business', 'security', 'educator', 'other'],
  roleMerges: { dataai: ['tech'], business: ['leader'], educator: ['student'] },
  interestCards: { tech: ['agentic', 'genai', 'ml', 'data', 'vision', 'dataeng'], business: ['gov', 'safety', 'cyber', 'cx', 'strategy', 'decision'] },
  interestMerges: { agentic: ['automation'], genai: ['language'], strategy: ['responsible'], decision: ['productivity'] },
  /* up to three interests marked "Recommended" on step 2, from the role and AI experience chosen on step 1
     (base when the level has no list of its own). They are only suggestions: nothing is selected for the visitor. */
  recommendedInterests: {
    gov: { base: ['gov', 'agentic', 'strategy'], advanced: ['gov', 'agentic', 'data'] },
    dataai: { base: ['agentic', 'ml', 'dataeng'], beginner: ['agentic', 'genai', 'ml'] },
    business: { base: ['agentic', 'strategy', 'decision'], beginner: ['genai', 'strategy', 'decision'] },
    security: { base: ['agentic', 'vision', 'safety'], beginner: ['safety', 'cyber', 'agentic'] },
    educator: { base: ['genai', 'agentic', 'strategy'], advanced: ['genai', 'ml', 'strategy'] },
    other: { base: ['agentic', 'genai', 'cx'], advanced: ['agentic', 'genai', 'ml'] }
  },

  tracks: [
    { id: 'agentic', title: 'Agentic AI Foundations', icon: 'agent', level: 'Beginner', duration: '4 modules · 3 hrs', colors: ['#1d6dff', '#46d2ff'],
      desc: 'Understand how AI agents perceive, plan, use tools and act — and where they fit in public services.',
      modules: ['What makes AI “agentic”', 'Planning, memory and tool use', 'Human-in-the-loop design', 'Your first agent workflow'],
      outcomes: ['Explain the difference between chatbots and agents', 'Map a process where an agent could assist', 'Identify where human oversight is essential'],
      interests: ['agentic', 'genai', 'automation', 'productivity'],
      path: {
        discover: ['How AI agents differ from chatbots', 'Agent architectures in the real world', 'The multi-agent systems landscape'],
        learn: ['Prompts, tools and memory basics', 'Designing agent workflows with guardrails', 'Orchestration, evaluation and agent ops'],
        practice: ['Build a no-code FAQ agent', 'Prototype a tool-using service agent', 'Stress-test a multi-agent pipeline'],
        innovate: ['Spot one task an agent could assist with', 'Pitch an agent-assisted service pilot', 'Design an agentic operating model'] } },
    { id: 'gov', title: 'AI for Government Services', icon: 'gov', level: 'All levels', duration: '5 modules · 4 hrs', colors: ['#0f8a8a', '#46d2ff'],
      desc: 'Explore how AI can make public services proactive, personalised and paperless — responsibly.',
      modules: ['Proactive & life-event services', 'AI in residency and travel journeys (illustrative)', 'Policy, ethics and accountability', 'Measuring public value', 'Scaling from pilot to platform'],
      outcomes: ['Describe what an AI-enabled public service looks like', 'Apply responsible-AI principles to a service', 'Build a simple value case for an AI pilot'],
      interests: ['gov', 'cx', 'automation', 'strategy'],
      path: {
        discover: ['What AI-enabled public services look like', 'Service-design patterns for AI', 'Global benchmarks in AI-native government'],
        learn: ['Responsible AI principles for the public sector', 'Redesigning a service journey with AI', 'AI governance, risk and procurement'],
        practice: ['Map a customer journey and its pain points', 'Run an AI service-design sprint', 'Build a value case and KPI model'],
        innovate: ['Suggest one improvement to a service you use', 'Propose a proactive-service pilot', 'Lead a cross-entity AI service programme'] } },
    { id: 'cyber', title: 'Cybersecurity in the AI Era', icon: 'shield', level: 'Intermediate', duration: '4 modules · 3.5 hrs', colors: ['#5b3dff', '#46d2ff'],
      desc: 'Learn how AI changes the threat landscape — and how to secure agents, models and data.',
      modules: ['AI-enabled threats & deepfakes', 'Securing LLMs and agents', 'Identity, access and zero trust', 'AI for security operations'],
      outcomes: ['Recognise AI-enabled social engineering', 'Explain prompt injection and how to mitigate it', 'Draft a secure-by-design checklist'],
      interests: ['cyber', 'agentic', 'data', 'safety', 'responsible'],
      path: {
        discover: ['How attackers use AI today', 'Threats unique to AI agents', 'Adversarial ML and model supply chains'],
        learn: ['Recognising deepfakes and AI phishing', 'Prompt injection and agent guardrails', 'Red-teaming and secure-by-design AI'],
        practice: ['Spot-the-deepfake challenge', 'Harden an agent against prompt injection', 'Run an AI red-team exercise'],
        innovate: ['Share one AI-safety habit with your team', 'Draft an AI security checklist for a project', 'Design an AI security operating model'] } },
    { id: 'cx', title: 'Customer Experience with AI', icon: 'cx', level: 'Beginner', duration: '4 modules · 2.5 hrs', colors: ['#c2417a', '#7a4dff'],
      desc: 'Design AI-assisted journeys that feel human — multilingual, accessible and always on.',
      modules: ['Conversational experience design', 'Multilingual & accessible AI', 'Sentiment and feedback intelligence', 'Measuring happiness & effort'],
      outcomes: ['Write a helpful AI conversation flow', 'Design graceful hand-off to people', 'Measure customer effort and satisfaction'],
      interests: ['cx', 'genai', 'gov', 'language'],
      path: {
        discover: ['Where AI improves customer happiness', 'Conversation design fundamentals', 'Emotion-aware, omnichannel experiences'],
        learn: ['Writing helpful AI conversations', 'Designing escalation to human agents', 'Personalisation without compromising privacy'],
        practice: ['Redesign one FAQ as a conversation', 'Prototype a multilingual assistant flow', 'A/B test an AI-assisted journey'],
        innovate: ['Suggest one AI touchpoint for your service', 'Pitch a zero-wait-time service concept', 'Design an AI-first customer charter'] } },
    { id: 'data', title: 'Data & Analytics for Impact', icon: 'data', level: 'Intermediate', duration: '5 modules · 4 hrs', colors: ['#0b8f6a', '#2e8bff'],
      desc: 'Turn data into decisions with analytics, forecasting and trustworthy AI insights.',
      modules: ['Data foundations & quality', 'Dashboards that drive action', 'Forecasting & simulation', 'Data governance and privacy', 'Explaining AI insights'],
      outcomes: ['Read KPIs and dashboards critically', 'Understand how forecasts are built', 'Apply privacy and governance basics'],
      interests: ['data', 'automation', 'gov', 'ml', 'decision', 'dataeng'],
      path: {
        discover: ['How data powers AI decisions', 'From descriptive to predictive analytics', 'Real-time and federated analytics'],
        learn: ['Reading dashboards and KPIs with confidence', 'Forecasting demand with machine learning', 'Data governance, privacy and explainability'],
        practice: ['Explore an open-data dashboard', 'Build a demand-forecast prototype', 'Design a decision-intelligence workflow'],
        innovate: ['Identify one decision data could improve', 'Propose a data product for your team', 'Shape an enterprise data & AI strategy'] } },
    { id: 'emerging', title: 'Emerging Technology & Innovation', icon: 'rocket', level: 'Advanced', duration: '4 modules · 3 hrs', colors: ['#b8862b', '#f4d88f'],
      desc: 'Scan the horizon: quantum, spatial computing, robotics and digital twins for government.',
      modules: ['Horizon-scanning methods', 'Digital twins & smart cities', 'Robotics, IoT & edge AI', 'Quantum-ready thinking'],
      outcomes: ['Build a personal technology radar', 'Assess an emerging technology’s readiness', 'Frame an innovation challenge'],
      interests: ['future', 'genai', 'agentic', 'vision', 'strategy'],
      path: {
        discover: ['The technologies shaping 2030', 'Digital twins and smart-city platforms', 'Convergence: AI, quantum and robotics'],
        learn: ['Foresight and trend-radar basics', 'Evaluating emerging-tech readiness', 'Scenario planning for disruptive tech'],
        practice: ['Build a personal technology radar', 'Run a futures-thinking workshop', 'Prototype a digital-twin scenario'],
        innovate: ['Share one future idea with a colleague', 'Launch an innovation challenge', 'Build an innovation portfolio and lab'] } }
  ],

  demos: [
    { id: 'knowledge', title: 'Agentic Government Knowledge Assistant', icon: 'knowledge', zone: 'a', status: 'Interactive demo', colors: ['#1d6dff', '#46d2ff'],
      keywords: ['knowledge assistant', 'knowledge', 'policy', 'policies', 'procedures', 'citations'],
      overview: 'A multi-agent assistant that finds answers across policies, procedures and service guides, cites its sources and hands over to a human expert when it is unsure.',
      challenge: 'Staff and customers navigate thousands of pages of regulations and service guides. Answers can vary between channels and take time to find.',
      how: ['A retrieval agent searches approved knowledge sources only', 'A reasoning agent drafts an answer and attaches citations', 'A policy agent checks accuracy, tone and permissions', 'Uncertain or sensitive cases are routed to a human expert'],
      benefits: ['Faster, more consistent answers', 'Traceable sources for every response', 'Less time spent searching documents', 'Knowledge stays current as policies change'],
      tracks: ['agentic', 'gov'], tags: ['agentic', 'genai', 'gov', 'automation', 'language', 'productivity'],
      questions: ['How does the knowledge assistant avoid wrong answers?', 'What is Agentic AI?', 'Which learning track covers AI agents?'] },
    { id: 'border', title: 'Intelligent Border Experience', icon: 'passport', zone: 'b', status: 'Concept experience', colors: ['#0f8a8a', '#46d2ff'],
      keywords: ['border', 'travel', 'airport', 'smart gate', 'smart gates', 'biometric', 'identity'],
      overview: 'An illustrative walkthrough of a seamless, privacy-conscious travel journey that combines consent-based digital identity, biometrics and risk analytics.',
      challenge: 'Growing passenger volumes require secure, thorough processing that still feels fast and welcoming for every traveller.',
      how: ['Travellers verify identity digitally with consent', 'Biometric matching at smart gates (concept)', 'Risk analytics flag exceptions for officers', 'Officers stay in control of every decision'],
      benefits: ['Shorter queues and waiting times', 'Officers focus on genuine exceptions', 'Consistent, auditable processing', 'A more welcoming traveller experience'],
      tracks: ['gov', 'cyber', 'data'], tags: ['gov', 'cyber', 'data', 'future', 'vision', 'safety'],
      questions: ['How is privacy protected in the border experience?', 'What sessions cover AI identity?', 'What is the Cybersecurity in the AI Era track?'] },
    { id: 'automation', title: 'AI-Powered Service Automation', icon: 'automation', zone: 'a', status: 'Interactive demo', colors: ['#5b3dff', '#2e8bff'],
      keywords: ['service automation', 'automation', 'documents', 'application', 'applications', 'workflow'],
      overview: 'See how AI agents can pre-check applications, extract data from documents and keep applicants informed — with people approving every outcome.',
      challenge: 'Manual checks of documents and forms create backlogs, and applicants are often asked repeatedly for missing information.',
      how: ['Document AI extracts and validates key fields', 'An agent checks completeness against service rules', 'Proactive notifications explain exactly what is missing', 'Staff review and approve with full context'],
      benefits: ['Fewer incomplete applications', 'Faster processing times', 'Clear, proactive status updates', 'More staff time for complex cases'],
      tracks: ['agentic', 'gov', 'cx'], tags: ['automation', 'agentic', 'gov', 'cx'],
      questions: ['How do AI agents help with service automation?', 'What is the AI for Government Services track?', 'What sessions are happening today?'] },
    { id: 'radar', title: 'Agentic AI: Unleash Your Agent', icon: 'radar', zone: 'c', status: 'Live — you are using it', live: true, colors: ['#b8862b', '#2e8bff'],
      keywords: ['unleash your agent', 'unleash', 'future radar', 'this app', 'this experience', 'this kiosk', 'this screen'],
      overview: 'This experience: a personal guide that curates AI news, demos and learning journeys around your role, experience and interests.',
      challenge: 'Visitors face an overwhelming amount of AI information and few clear starting points.',
      how: ['You share your role, experience and interests — nothing else', 'AI picks real courses for your level from a curated catalogue', 'Every pick is checked against the catalogue; offline rules take over if the AI is unavailable', 'Your passport is saved securely with SAS so its QR code keeps working, and the kiosk clears itself for the next visitor'],
      benefits: ['A personal starting point in under two minutes', 'Real courses matched to your level', 'A take-home passport with a QR code to your courses', 'Privacy by design'],
      tracks: ['agentic', 'emerging', 'cx'], tags: ['agentic', 'genai', 'future', 'cx'],
      questions: ['How does Unleash Your Agent personalise my journey?', 'What is the Agentic AI Passport?', 'Is my data stored?'] },
    { id: 'studio', title: 'AI Innovation Studio', icon: 'bulb', zone: 'd', status: 'Hands-on workshop', colors: ['#c2417a', '#f4a35b'],
      keywords: ['innovation studio', 'studio', 'co-creation', 'ideas', 'idea', 'prototype'],
      overview: 'A co-creation space where visitors sketch AI-enabled service ideas and test them with simulated agents.',
      challenge: 'Good ideas often stall somewhere between inspiration and a testable prototype.',
      how: ['Pick a challenge card and a target user', 'Combine AI capability cards into a concept', 'Simulate the concept in a guided agent walkthrough', 'Leave with a one-page concept canvas'],
      benefits: ['Ideas tested in minutes, not months', 'A shared language for business and tech', 'Human-centred AI concepts', 'A pipeline of innovation ideas'],
      tracks: ['emerging', 'agentic', 'cx'], tags: ['future', 'genai', 'agentic', 'cx', 'strategy'],
      questions: ['Can I build my own AI agent at the booth?', 'What is the Emerging Technology & Innovation track?', 'When is the next workshop?'] },
    { id: 'analytics', title: 'Smart Government Analytics', icon: 'analytics', zone: 'c', status: 'Illustrative dashboard', colors: ['#0b8f6a', '#46d2ff'],
      keywords: ['analytics', 'dashboard', 'forecast', 'forecasting', 'simulation', 'demand'],
      overview: 'An illustrative command view showing how forecasting and simulation can help plan capacity and service demand. Uses synthetic data only.',
      challenge: 'Seasonal peaks and major events make it hard to plan staff and resources ahead of time.',
      how: ['Historical and real-time signals are combined (synthetic in this demo)', 'Forecast models predict demand by channel', 'What-if simulation tests staffing scenarios', 'Explainable insights show why a forecast changed'],
      benefits: ['Proactive capacity planning', 'Data-driven decisions', 'Transparent, explainable forecasts', 'Better service levels at peak times'],
      tracks: ['data', 'gov'], tags: ['data', 'gov', 'automation', 'decision', 'ml', 'dataeng'],
      questions: ['How does AI forecasting work?', 'What is the Data & Analytics for Impact track?', 'Which session covers data and analytics?'] }
  ],

  /* Running order of the day. `time` is the local start time used when SCHEDULE_MODE=fixed;
     in SCHEDULE_MODE=relative (demo) times are generated around "now" so a session is always live. */
  sessions: [
    { id: 's-keynote', time: '10:00', title: 'Opening Keynote: The Agentic Government Vision', type: 'Keynote', zone: 'main', host: 'SAS Leadership Team', mins: 45,
      keywords: ['keynote', 'opening', 'vision'], tags: ['gov', 'agentic', 'future', 'strategy'], track: 'gov', demo: 'radar',
      desc: 'An opening look at how agentic AI could shape the next generation of residency and travel services — proactive, personalised and trusted.',
      agenda: ['Why “agentic” matters for public services', 'Principles: human oversight, privacy, transparency', 'What visitors can explore at the booth today'] },
    { id: 's-public', time: '11:00', title: 'Agentic AI for Public Services', type: 'Talk', zone: 'main', host: 'AI Innovation Team', mins: 45,
      keywords: ['public services', 'agentic ai for public'], tags: ['agentic', 'gov', 'automation', 'decision'], track: 'agentic', demo: 'knowledge',
      desc: 'How teams of AI agents can assist with research, pre-checks and follow-ups — and where people must stay in the loop.',
      agenda: ['From chatbots to agents: what changes', 'Illustrative walkthrough: a knowledge assistant', 'Guardrails, evaluation and accountability'] },
    { id: 's-identity', time: '12:00', title: 'AI Identity & Border Experience', type: 'Showcase', zone: 'b', host: 'Smart Travel Programme', mins: 45,
      keywords: ['ai identity', 'identity & border', 'identity session'], tags: ['gov', 'cyber', 'data', 'vision', 'safety'], track: 'gov', demo: 'border',
      desc: 'A guided look at concepts for seamless, privacy-conscious travel using digital identity, biometrics and risk analytics.',
      agenda: ['The traveller journey, reimagined', 'Consent, privacy and security by design', 'Live Q&A at the Smart Travel zone'] },
    { id: 's-firstagent', time: '13:00', title: 'Building Your First AI Agent', type: 'Workshop', zone: 'd', host: 'Innovation Studio Coaches', mins: 45, seats: 12,
      keywords: ['first agent', 'first ai agent', 'build', 'building', 'own ai agent'], tags: ['agentic', 'genai', 'automation', 'productivity'], track: 'agentic', demo: 'studio',
      desc: 'A hands-on, no-code workshop: design a simple agent, give it tools and guardrails, and test it on a real-world scenario.',
      agenda: ['Agent anatomy: goal, tools, memory', 'Build a FAQ agent in 20 minutes', 'Test, break and improve it'] },
    { id: 's-future', time: '14:00', title: 'Future of Government Innovation', type: 'Panel', zone: 'main', host: 'Innovation & Foresight Panel', mins: 45,
      keywords: ['future of government', 'innovation panel', 'panel'], tags: ['future', 'gov', 'agentic', 'strategy'], track: 'emerging', demo: 'studio',
      desc: 'A panel discussion on the technologies, skills and operating models that will define government services by 2030.',
      agenda: ['Signals on the horizon', 'Skills for an AI-native workforce', 'Audience questions'] },
    { id: 's-trust', time: '15:00', title: 'Trust by Design: Securing AI Agents', type: 'Talk', zone: 'main', host: 'Cyber & AI Assurance Team', mins: 45,
      keywords: ['trust', 'securing', 'security', 'secure'], tags: ['cyber', 'agentic', 'responsible', 'safety'], track: 'cyber', demo: 'knowledge',
      desc: 'Prompt injection, data leakage and deepfakes: practical patterns for keeping AI agents safe and accountable.',
      agenda: ['The AI threat landscape', 'Guardrails and red-teaming', 'A secure-by-design checklist'] },
    { id: 's-data', time: '16:00', title: 'Data to Decisions: Forecasting Service Demand', type: 'Showcase', zone: 'c', host: 'Data & Analytics Team', mins: 45,
      keywords: ['data to decisions', 'forecasting', 'demand', 'data and analytics'], tags: ['data', 'gov', 'automation', 'decision', 'ml'], track: 'data', demo: 'analytics',
      desc: 'An illustrative look at how forecasting and simulation can help plan for peaks — using synthetic data.',
      agenda: ['Signals that predict demand', 'What-if staffing simulation', 'Explaining forecasts to decision-makers'] },
    { id: 's-cx', time: '17:00', title: 'Designing Human-Centred AI Conversations', type: 'Workshop', zone: 'd', host: 'Customer Experience Lab', mins: 45, seats: 16,
      keywords: ['conversation', 'conversations', 'human-centred', 'human centred'], tags: ['cx', 'genai', 'gov', 'language'], track: 'cx', demo: 'automation',
      desc: 'Write AI conversations that are clear, inclusive and multilingual, and know when to hand over to a person.',
      agenda: ['Principles of helpful AI conversations', 'Redesign a real FAQ', 'Escalation and empathy'] }
  ],

  news: [
    { id: 'n1', cat: 'events', featured: true, title: 'Unleash Your Agent: what’s on at the SAS booth at GITEX 2026', days: 0, mins: 3, track: 'agentic',
      summary: 'Agentic AI comes to life across the SAS booth: interactive demos in the AI Lab and Smart Travel zones, the Experience Wall, no-code workshops in the Innovation Studio and a full day of talks on the Main Stage.',
      points: ['Five zones, from interactive demos to hands-on workshops', 'Main Stage talks and panels run through the day', 'Every visitor can leave with a personal Agentic AI Passport'] },
    { id: 'n2', cat: 'events', title: 'Main Stage keynote sets out the Agentic Government vision', days: 0, mins: 3, track: 'agentic',
      summary: 'The SAS Leadership Team opens the Main Stage programme with a look at how agentic AI could shape the next generation of residency and travel services: proactive, personalised and trusted.',
      points: ['Where AI agents add value in public services', 'Why people stay in control of consequential decisions', 'What to explore next around the booth'] },
    { id: 'n3', cat: 'agentic', title: 'Zone A: a knowledge assistant that cites its sources and knows when to ask a person', days: 0, mins: 4, track: 'gov',
      summary: 'The Agentic Government Knowledge Assistant in the AI Lab finds answers across policies, procedures and service guides, attaches citations and hands over to a human expert when it is unsure.',
      points: ['Searches approved knowledge sources only', 'Every answer comes with its citations', 'Sensitive or uncertain cases go to a person'] },
    { id: 'n4', cat: 'gov', title: 'Zone A: watch AI agents pre-check an application, with staff approving every outcome', days: 0, mins: 3, track: 'gov',
      summary: 'The AI-Powered Service Automation demo shows document AI extracting key fields, an agent checking completeness against service rules and clear messages telling applicants exactly what is missing.',
      points: ['Key fields extracted and checked automatically', 'Applicants told exactly what is missing', 'Staff review and approve with full context'] },
    { id: 'n5', cat: 'research', title: 'Trust by Design: keeping AI agents safe, a Main Stage talk today', days: 0, mins: 4, track: 'cyber',
      summary: 'The Cyber & AI Assurance Team covers prompt injection, data leakage and deepfakes, with practical patterns for keeping AI agents safe and accountable.',
      points: ['Treat retrieved content as untrusted input', 'Give an agent only the permissions its task needs', 'Log and review every tool an agent uses'] },
    { id: 'n6', cat: 'research', title: 'AI Learning Paths: find the right SAS courses for your role at the booth', days: 0, mins: 3, track: 'agentic',
      summary: 'Explore AI Destinations brings together curated SAS learning paths by role, from AI fundamentals to building intelligent agents. Browse them on any kiosk, or ask the AI Copilot where to start.',
      points: ['Learning paths matched to your role', 'Real SAS courses for every level', 'Ask the AI Copilot for a recommendation'] },
    { id: 'n7', cat: 'emerging', title: 'Zone D: turn an idea into a tested AI concept in the Innovation Studio', days: 0, mins: 3, track: 'emerging',
      summary: 'In the AI Innovation Studio, visitors pick a challenge card, combine AI capability cards into a concept and test it in a guided agent walkthrough, then leave with a one-page concept canvas.',
      points: ['Start from a real service challenge', 'Test your concept with simulated agents', 'Take home a one-page concept canvas'] },
    { id: 'n8', cat: 'emerging', title: 'Zone B: walk through a concept for seamless, privacy-conscious travel', days: 0, mins: 3, track: 'emerging',
      summary: 'The Intelligent Border Experience is an illustrative journey that combines consent-based digital identity, biometrics and risk analytics, with officers in control of every decision.',
      points: ['Identity verified digitally, with consent', 'Risk analytics flag exceptions for officers', 'An illustrative concept, not a live system'] },
    { id: 'n9', cat: 'gov', title: 'Zone C: plan for peak demand with forecasting and what-if simulation', days: 0, mins: 3, track: 'gov',
      summary: 'Smart Government Analytics on the Experience Wall shows how forecasting and simulation can help plan capacity for seasonal peaks and major events. The dashboard uses synthetic data only.',
      points: ['Demand forecast by channel', 'What-if scenarios for staffing', 'Explainable insights, built on synthetic data'] },
    { id: 'n10', cat: 'emerging', title: 'Fekra: shape your idea for AI into a proposal before you leave the booth', days: 0, mins: 3, track: 'emerging',
      summary: 'Describe a challenge in your organisation and Fekra helps you turn it into a structured innovation proposal, with research on similar initiatives, that you can save or download as a PDF.',
      points: ['Start from a real challenge in your organisation', 'AI helps structure and research the proposal', 'Save it or download it as a PDF'] },
    { id: 'n11', cat: 'events', title: 'Visitor guide: getting the most from the SAS booth at GITEX 2026', days: 0, mins: 3, track: 'agentic',
      summary: 'A short Unleash Your Agent guide to the SAS booth: start with a demo, join a session, then build your personal journey.',
      points: ['Begin at the Experience Wall (Zone C)', 'Join a hands-on workshop in Zone D', 'Collect your Agentic AI Passport before you leave'] },
    { id: 'n12', cat: 'events', title: 'Innovation Studio workshop: build your first AI agent, no coding needed', days: 0, mins: 2, track: 'agentic',
      summary: 'A hands-on, no-code workshop in Zone D: design a simple agent, give it tools and guardrails, and test it on a real-world scenario. Groups are small, so check the Live Sessions screen for times.',
      points: ['No coding experience needed', 'Small groups for hands-on time', 'Test your agent on a real-world scenario'] },
    { id: 'n13', cat: 'agentic', title: 'Your Agentic AI Passport: a personal learning journey in under two minutes', days: 0, mins: 2, track: 'cx',
      summary: 'Answer three quick questions in My AI Journey and your AI agent recommends real SAS courses for your level. The QR code on your passport takes the journey home with you.',
      points: ['Three quick questions, under two minutes', 'Real courses matched to your level', 'A QR code to take your journey home'] }
  ],
  newsCats: [
    { id: 'all', label: 'All' }, { id: 'agentic', label: 'Agentic AI', icon: 'agent' }, { id: 'gov', label: 'Government AI', icon: 'gov' },
    { id: 'research', label: 'Research & Publications', icon: 'layers' }, { id: 'emerging', label: 'Emerging Tech', icon: 'rocket' }, { id: 'events', label: 'Events & Conferences', icon: 'calendar' }
  ],

  /* Deterministic journey rules */
  rules: {
    interestToTrack: {
      agentic: { agentic: 3, emerging: 1 }, genai: { agentic: 2, cx: 1, emerging: 1 }, ml: { data: 3, emerging: 1 }, data: { data: 3, gov: 1 },
      vision: { emerging: 2, data: 1, cyber: 1 }, language: { cx: 2, agentic: 1, emerging: 1 }, automation: { agentic: 2, gov: 1, data: 1 },
      dataeng: { data: 3, agentic: 1 }, future: { emerging: 3, agentic: 1 },
      gov: { gov: 3, cx: 1 }, cyber: { cyber: 3 }, safety: { cyber: 2, gov: 1, data: 1 }, cx: { cx: 3, gov: 1 },
      responsible: { gov: 2, cyber: 2 }, strategy: { emerging: 2, gov: 1, agentic: 1 }, decision: { data: 2, gov: 1, emerging: 1 }, productivity: { agentic: 2, cx: 1 }
    },
    roleBoost: {
      gov: { gov: 2 }, tech: { agentic: 1, cyber: 1, data: 1 }, student: { agentic: 1, emerging: 1 }, leader: { emerging: 1, cx: 1, gov: 1 },
      security: { cyber: 2, gov: 1 }, dataai: { data: 2, agentic: 1 }, business: { cx: 1, data: 1, agentic: 1 }, educator: { emerging: 1, agentic: 1, gov: 1 },
      other: { agentic: 1 }
    },
    /* technical or non-technical profile of each persona (SAS-first matching keeps technical courses away from non-technical beginners) */
    roleProfile: { gov: 'business', tech: 'technical', student: 'mixed', leader: 'business', security: 'business', dataai: 'technical', business: 'business', educator: 'mixed', other: 'business' },
    /* industry-specific courses are only considered when the persona and enough specific interests point to that industry
       (the questionnaire has no industry question, so generic interests such as Data Analytics never unlock them alone) */
    industryFit: {
      banking: { roles: ['security', 'business', 'leader', 'student', 'educator', 'dataai'], interests: ['safety', 'responsible', 'cyber', 'decision'], min: 2 },
      insurance: { roles: ['business', 'leader', 'student', 'educator'], interests: ['decision', 'responsible'], min: 2 },
      healthcare: { roles: ['dataai', 'educator'], interests: ['dataeng', 'responsible', 'decision'], min: 3 },
      marketing: { roles: ['business', 'leader', 'tech', 'dataai'], interests: ['cx', 'dataeng', 'automation'], min: 2, require: ['cx'] },
      energy: { roles: ['dataai', 'tech', 'educator'], interests: ['ml', 'decision', 'future'], min: 3 }
    },
    stageExperience: { discover: 'demo', learn: 'session', practice: 'demo', innovate: 'session' },
    nextSteps: {
      gov: { discover: 'Visit the {demo} demo and note one process in your department it could simplify.', learn: 'Join “{session}” and capture two ideas to share with your team.', practice: 'Apply the {course} to one real service journey this month.', innovate: 'Submit one AI idea to your entity’s innovation programme using the AI Use-Case Canvas.' },
      tech: { discover: 'Ask the {demo} team how the architecture keeps humans in control.', learn: 'Attend “{session}” and benchmark the approach against your current stack.', practice: 'Complete the {course} and publish a short internal tech note.', innovate: 'Prototype a 30-day proof of concept in {track}.' },
      student: { discover: 'Explore the {demo} demo and write down three questions to research.', learn: 'Attend “{session}” and connect with one speaker or mentor.', practice: 'Turn the {course} into a portfolio project.', innovate: 'Enter a student innovation challenge with an idea from {track}.' },
      leader: { discover: 'See the {demo} demo and identify one outcome that matters to your customers.', learn: 'Attend “{session}” with a focus on value, risk and governance.', practice: 'Ask your team to run the {course} on a priority process.', innovate: 'Sponsor a 90-day AI pilot in {track} with clear success measures.' },
      security: { discover: 'See the {demo} demo and note how it keeps evidence, privacy and human judgement intact.', learn: 'Attend “{session}” and list two safeguards your unit would need before using AI.', practice: 'Work through the {course} with one real investigation or safety workflow in mind.', innovate: 'Propose a supervised AI pilot in {track} with clear accountability and audit trails.' },
      dataai: { discover: 'Ask the {demo} team which data and models sit behind it.', learn: 'Attend “{session}” and compare the approach with your own modelling stack.', practice: 'Complete the {course} and reproduce one technique on your own data.', innovate: 'Ship a small, measurable model or agent in {track} within 60 days.' },
      business: { discover: 'See the {demo} demo and spot one task in your function it could speed up.', learn: 'Join “{session}” and note one quick win for your team.', practice: 'Use the {course} to automate or improve one recurring task this month.', innovate: 'Pitch one AI use case in {track} to your manager with its expected benefit.' },
      educator: { discover: 'Explore the {demo} demo and collect one example to use in your studies, teaching or research.', learn: 'Attend “{session}” and turn its key ideas into study notes, a short lesson or a reading list.', practice: 'Turn the {course} into a portfolio project, an activity for your learners or a research exercise.', innovate: 'Start a small student, teaching or research project on {track}.' },
      other: { discover: 'Start with the {demo} demo to see AI in action.', learn: 'Join “{session}” for a practical introduction.', practice: 'Try the {course} at your own pace.', innovate: 'Share one AI idea that could improve your community or workplace.' }
    }
  },

  avatars: [
    { id: 'orbit', name: 'Orbit', c1: '#1b6dff', c2: '#46d2ff', pattern: 'orbits' },
    { id: 'prism', name: 'Prism', c1: '#7a4dff', c2: '#46d2ff', pattern: 'tri' },
    { id: 'circuit', name: 'Circuit', c1: '#0bb39b', c2: '#7af0ff', pattern: 'circuit' },
    { id: 'aurora', name: 'Aurora', c1: '#d8b15b', c2: '#ff9a62', pattern: 'waves' },
    { id: 'pulse', name: 'Pulse', c1: '#ff4d8a', c2: '#9a6bff', pattern: 'rings' },
    { id: 'nova', name: 'Nova', c1: '#2e8bff', c2: '#f4d88f', pattern: 'hex' }
  ],

  askTopics: [
    { title: 'Agentic AI basics', icon: 'agent', qs: ['What is Agentic AI?', 'How is Agentic AI different from Generative AI?', 'What are the latest AI developments in government?'] },
    { title: 'At the booth', icon: 'pin', qs: ['What demos are available at the SAS booth?', 'What sessions are happening today?', 'Where is the Innovation Studio?'] },
    { title: 'Learning', icon: 'tracks', qs: ['Which learning track is right for me?', 'I am a government employee — where should I start?', 'Tell me about the Cybersecurity in the AI Era track'] },
    { title: 'Your journey', icon: 'journey', qs: ['What is the Agentic AI Passport?', 'How does Unleash Your Agent personalise my journey?', 'Is my data stored?'] }
  ],
  defaultSuggestions: ['What are the latest AI developments in government?', 'What demos are available at the SAS booth?', 'What is Agentic AI?', 'Which learning track is right for me?', 'What sessions are happening today?']
  };
});
