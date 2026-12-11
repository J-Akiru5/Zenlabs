export const STITCH_ASSETS = {
  corporateLogo:
    '/images/logo/zenlabs-logo.png',
  platformLogo:
    'https://lh3.googleusercontent.com/aida/AEtjO1UdU36Ndgp2uKdy4KQndCX4YimxB169w_TUO9TkWyOQQMKihw8yWjdB_7F-SlPgEg_RS59aihBRbIm9RQmO3GVcGATTnizkJxV9kn6ryjnsUn3Z31fE92U1PdN5Q74ELrJhxx1f8_78XuN5Dkr7noBQMcIMi_2HmGIRQxfsGTM47OYH-qvvmvbHFhbJGhFnEZEQHGlSiVLE9zOPjus_V148QW8Y3CECeKK8lDBYFLTVnxLZqaPlVz3kJ4fFxMiphuGtYGm52YR3PQ',
  heroEcosystem:
    'https://lh3.googleusercontent.com/aida/ALJJyrC2E3n_sz9Z5pPM5Ro59qezDt5XZPKFfJKiEenQBp_DjHVGJ0UwBR0fD72Bg1a6yBZJQcwo2VcV0ctJ50VzmdjfzKzSc1GlOY5KVwZNUSK90ZI0WZo8jt8a8kX9AgG1uV0HaPrG2bgIr7FG5VDlUXlrBXkbYANf0HT70DNS8s0-s_zCRjutkv9zXXO72E-CaPJRFrOT2In5OqNMnaNp5Xhfk7DFHyJuf_B5QvrBsEsd7g0Vj67OQZ9L_g',
  ventureBuildwise:
    'https://lh3.googleusercontent.com/aida/ALJJyrCo2kgJg9V75Ikj3G1R8efnsDZWevbEimbYWqMgdrWC0Zx3fH8oz64jqCG-bhPffw0J_6Rj1iVirkcAIbAWS8f1A6n_uo_1rVAqLhR3ylOeKmx3AYbr86hZdJF26oHbhZqImJ4_xzroKKDNaG7n8zTREuPkfab2KjbhgIiHNk15Loykl2XOkxdAtxekB91rBitMppWBF7vqph8eMZAfyiHixqQpIX38E0aTxXSGXAvvJdf9Jz4V-vy7PRJ-3w',
  ventureZencare:
    'https://lh3.googleusercontent.com/aida/ALJJyrB5rDzOPN5JumAKKfE3zMFWuWwpppXLwwdea3hSVlYCSC_GeGJBRJC2wNqLceglbODsP9yqMAi1K8H4NX7AiaWuEbe-Gg4JLImHUppEWziIjRlc9SXU0wES9W67JGR_vswJQnj8NLh4mQc3CWJA2YJuTUKYK0iFh36gXjgqAY8yCuCCzQl7_8SGY0wKNXs3z47z_jdCLj5WNBw1SGekxrRwqsoHp3R-n4srMwc5EE2V5hd7f2JNOEiOi_8',
  partnerTeachaid:
    '/images/partners/teachaid.png',
  partnerFrontlearners:
    '/images/partners/frontlearners.png',
};

export const LOCAL_FALLBACK_ASSETS = {
  heroEcosystem: '/images/hero_ecosystem.jpg',
  ventureBuildwise: '/images/venture_buildwise.jpg',
  ventureZencare: '/images/venture_zencare.jpg',
};

export interface DisciplineColumn {
  id: string;
  title: string;
  description: string;
  icon: 'strategy' | 'automation' | 'ai';
  items: string[];
}

export const CORE_DISCIPLINES: DisciplineColumn[] = [
  {
    id: '01',
    title: 'BUSINESS STRATEGY & ADVISORY',
    description:
      'Help organizations understand where they are, where they want to go, and how technology can help them get there.',
    icon: 'strategy',
    items: [
      'Business process assessment',
      'Digital readiness assessment',
      'Business model innovation',
      'Operational improvement',
      'Technology strategy',
      'Digital transformation roadmaps',
    ],
  },
  {
    id: '02',
    title: 'DIGITAL TRANSFORMATION & BUSINESS AUTOMATION',
    description:
      'Redesign business processes and operating models through integrated digital systems.',
    icon: 'automation',
    items: [
      'Enterprise Resource Planning (ERP)',
      'Business management systems',
      'Sales and inventory management',
      'Financial and management reporting',
      'Workflow automation',
      'Systems integration',
      'Custom software development',
    ],
  },
  {
    id: '03',
    title: 'ARTIFICIAL INTELLIGENCE & DATA INTELLIGENCE',
    description: 'Turn emerging AI capabilities into practical business advantages.',
    icon: 'ai',
    items: [
      'AI-powered business applications',
      'AI agents and business assistants',
      'Intelligent document processing and OCR',
      'Data analytics and business intelligence',
      'Predictive analytics',
      'AI-enabled decision support',
      'Process automation',
    ],
  },
];

export const CHANGE_MANAGEMENT_CAPABILITIES = [
  'Organizational readiness assessment',
  'Change impact assessment',
  'Stakeholder engagement',
  'Leadership alignment',
  'Change communication',
  'Workforce capability development',
  'Digital literacy and AI adoption',
  'User training and onboarding',
  'Adoption monitoring',
  'Continuous improvement',
];

export const SUSTAINABILITY_PILLARS = [
  {
    title: 'TECHNOLOGY SUSTAINABILITY',
    description: 'Maintainable, scalable, upgradeable, and interoperable systems.',
    icon: 'package' as const,
  },
  {
    title: 'ECONOMIC SUSTAINABILITY',
    description: 'Digital investments that deliver measurable value and remain financially viable.',
    icon: 'banknote' as const,
  },
  {
    title: 'ORGANIZATIONAL SUSTAINABILITY',
    description: 'People, governance, knowledge, and internal capabilities that sustain transformation.',
    icon: 'building' as const,
  },
  {
    title: 'RESPONSIBLE DIGITALIZATION',
    description: 'Secure, ethical, inclusive, accessible, and resource-conscious technology adoption.',
    icon: 'shield' as const,
  },
];

export const TRANSFORMATION_STAGES = [
  {
    num: '01',
    name: 'DISCOVER',
    description:
      'Understand the organization, its people, processes, challenges, and opportunities.',
  },
  {
    num: '02',
    name: 'ASSESS',
    description: 'Evaluate business needs, digital maturity, and organizational readiness.',
  },
  {
    num: '03',
    name: 'DESIGN',
    description:
      'Develop the strategy, operating model, technology architecture, and change roadmap.',
  },
  {
    num: '04',
    name: 'BUILD',
    description:
      'Develop and integrate appropriate digital solutions, AI applications, and automation.',
  },
  {
    num: '05',
    name: 'TRANSFORM',
    description:
      'Prepare stakeholders, manage organizational change, train users, and enable adoption.',
  },
  {
    num: '06',
    name: 'SUSTAIN',
    description:
      'Establish governance, maintenance, continuous improvement, and long-term ownership.',
  },
  {
    num: '07',
    name: 'SCALE',
    description:
      'Expand successful solutions, optimize performance, and create new opportunities.',
  },
];

export interface VentureCardItem {
  id: string;
  category: string;
  name: string;
  stage: 'Commercial' | 'Incubation' | 'Beta' | 'Pilot' | 'Active';
  description: string;
  detailedDescription: string;
  metric: string;
  ctaLabel: string;
  image?: string;
  fallbackImage?: string;
  fallbackIcon: 'buildwise' | 'zencare' | 'ecosystem';
}

export const CORPORATE_VENTURES: VentureCardItem[] = [
  {
    id: 'buildwise',
    category: 'Construction Intelligence',
    name: 'BUILDWISE AI',
    stage: 'Beta',
    description: 'Technology-enabled construction management.',
    detailedDescription:
      'Intelligent project costing, Bill of Quantities (BOQ) parsing, contractor resource tracking, and real-time site expenditure telemetry for general contractors.',
    metric: '12% Margin Preservation',
    ctaLabel: 'Explore Buildwise AI',
    image: STITCH_ASSETS.ventureBuildwise,
    fallbackImage: LOCAL_FALLBACK_ASSETS.ventureBuildwise,
    fallbackIcon: 'buildwise',
  },
  {
    id: 'zencare',
    category: 'Healthcare Systems',
    name: 'ZENCARE',
    stage: 'Pilot',
    description: 'Digital healthcare and clinic management solutions.',
    detailedDescription:
      'Interoperable electronic medical records (EMR), PhilHealth e-claims automation, and queue optimization for regional outpatient clinics and rural health units.',
    metric: '35,000+ Records Managed',
    ctaLabel: 'Explore ZenCare',
    image: STITCH_ASSETS.ventureZencare,
    fallbackImage: LOCAL_FALLBACK_ASSETS.ventureZencare,
    fallbackIcon: 'zencare',
  },
];

export const CORPORATE_INSIGHTS = [
  {
    category: 'Practical AI Adoption',
    readTime: 'Executive Brief Â· Visayas MSMEs',
    title: 'Why People-Centered Change Management Outperforms Tool-First AI Rollouts',
    summary:
      'Lessons from 140+ regional digitization engagements on aligning leadership, frontline teams, and BIR-ready compliance workflows before writing code.',
    outcome: '140+ MSMEs Digitized',
    topic: 'change',
  },
  {
    category: 'Agri-Supply & Construction',
    readTime: 'Venture Case Â· Western Visayas',
    title: 'Turning Field Telemetry & OCR Into Margin Protection for Cooperatives and Contractors',
    summary:
      'Real-world results from Zenterra crop intake routing and Buildwise AI delivery receipt verification in intermittent-connectivity environments.',
    outcome: '+22% Farmer Margins Â· 12% Site Savings',
    topic: 'ai',
  },
];

export const PLATFORM_VENTURES: VentureCardItem[] = [
  ...CORPORATE_VENTURES,
  {
    id: 'madbox',
    category: 'Retail Media & DOOH',
    name: 'MadBox',
    stage: 'Active',
    description:
      'Programmatic digital out-of-home (DOOH) advertising network, edge-computed foot-traffic audience analytics, and localized commercial screen management.',
    detailedDescription:
      'Programmatic digital out-of-home (DOOH) advertising network, edge-computed foot-traffic audience analytics, and localized commercial screen management.',
    metric: '1.8M Monthly Impressions',
    ctaLabel: 'Inquire Inventory',
    fallbackIcon: 'ecosystem',
  },
];

export const IMPLEMENTATION_STAGES = [
  {
    num: '01',
    title: 'Assess',
    description: 'Audit manual time sinkholes, paper documentation, and legacy database silos.',
    output: 'Audit Report & ROI',
  },
  {
    num: '02',
    title: 'Prioritize',
    description:
      'Rank operational processes by payback period, feasibility, and immediate margin impact.',
    output: 'Priority Matrix',
  },
  {
    num: '03',
    title: 'Build',
    description:
      'Develop tailored AI pipelines, fine-tuned OCR extractors, and automated logic layers.',
    output: 'Tested Staging Model',
  },
  {
    num: '04',
    title: 'Deploy',
    description:
      'Production rollout accompanied by ZenLabs Academy training for zero operational shock.',
    output: '100% Team Onboarding',
  },
  {
    num: '05',
    title: 'Improve',
    description:
      'Continuous accuracy benchmark reviews, process tuning, and capability expansions.',
    output: 'Weekly Operational SLAs',
  },
];

export const ENTERPRISE_AI_APPLICATIONS = [
  {
    title: 'AI Business Assistants',
    description:
      'Trained on internal policies, vendor masterfiles, and company SOPs for instant retrieval.',
  },
  {
    title: 'Document & Invoice OCR',
    description:
      'Automated ingestion of printed receipts, supplier Delivery Receipts (DRs), and purchase invoices.',
  },
  {
    title: 'BIR & Financial Automation',
    description: 'Reconcile bank statements, ledger entries, and government tax returns in minutes.',
  },
  {
    title: 'Omni-Channel Customer AI',
    description:
      '24/7 localized Facebook Messenger, WhatsApp & Viber ordering agents that close sales.',
  },
  {
    title: 'Predictive Supply Chain',
    description:
      'Demand forecasting that factors in sea-freight delays, weather disruptions, and harvest cycles.',
  },
  {
    title: 'Workflow Orchestration',
    description:
      'Connecting legacy software, spreadsheets, and modern APIs with automated event queues.',
  },
  {
    title: 'Decision Support Systems',
    description:
      'Executive cockpit providing simulated what-if financial projections and inventory rebalances.',
  },
  {
    title: 'Legacy Modernization',
    description:
      'Transform desktop spreadsheets and aging local databases into high-availability cloud systems.',
  },
];

export const IMPACT_METRICS = [
  { value: '140+', label: 'MSMEs Digitized' },
  { value: 'â‚±120M+', label: 'Volume Processed' },
  { value: '5', label: 'Studio Ventures' },
  { value: '18+', label: 'LGUs & Co-ops' },
  { value: '99.9%', label: 'System Uptime' },
];

export const FIELD_CASE_STUDIES = [
  {
    sector: 'Agriculture & Supply Chain',
    title: 'Regional Agri-Commodity Cooperative',
    challenge:
      'Severe farmgate price volatility and uncoordinated freight logistics caused 24% harvest spoilage during monsoons.',
    solution:
      'Zenterra predictive commodity intake engine paired with SMS pre-booking dispatch routing for local farmers.',
    outcome: '+22% Farmer Margins',
  },
  {
    sector: 'Construction Management',
    title: 'Visayas General Contractor',
    challenge:
      'Cost slippage on commercial builds caused by delayed supplier pricing changes and unmonitored site material scrap.',
    solution:
      'BuildWise AI automated BOQ line-item audit and on-site photo OCR verification of delivery receipts.',
    outcome: '12% Margin Saved',
  },
];

export const ACADEMY_TRACKS = [
  {
    title: 'Executive AI Briefing',
    description:
      'High-level strategic roadmaps, compliance, governance, and capital allocation frameworks for CEOs, Board Directors, and LGU leaders.',
  },
  {
    title: 'Applied AI & Automation Bootcamp',
    description:
      'Hands-on workflow building, prompt patterns, API orchestration, and low-code integrations for mid-level operations staff.',
  },
  {
    title: 'MSME Cloud & ERP Modernization',
    description:
      'Step-by-step guidance for legacy teams transitioning from paper ledgers and fragmented spreadsheets to modern cloud databases.',
  },
];

export const ECOSYSTEM_PARTNERS = [
  { name: 'DOST', subtitle: 'Dept. of Science & Tech' },
  { name: 'Iloilo Business Club', subtitle: 'Regional Business Network' },
  { name: 'WVSU BINHI', subtitle: 'Tech Business Incubator' },
  { name: 'Huawei Cloud', subtitle: 'AI Partner Network' },
  { name: 'IBM SkillsBuild', subtitle: 'Regional Initiative' },
];
