-- Content seed for Zenlabs. Apply after the schema migration.

-- Seed content mirrored from lib/zenlabs-data.ts.
-- ON CONFLICT DO NOTHING: re-running never overwrites edits made in the database.

BEGIN;

INSERT INTO venture (slug, name, kind, category, stage, summary, detail, metric, cta_label, image_url, fallback_image, icon, sort_order)
VALUES
  (
    'bulig', 'Bulig.ai', 'platform', 'Enterprise ERP & AI', 'Commercial',
    'Unified cloud ERP, inventory velocity engine, and contextual AI copilot tailored for Philippine MSMEs, multi-branch retailers, and distribution firms.',
    'Unified cloud ERP, inventory velocity engine, and contextual AI copilot tailored for Philippine MSMEs, multi-branch retailers, and distribution firms.',
    '₱120M+ Processed', 'View Product Deep Dive', NULL, NULL, 'ecosystem', 10
  ),
  (
    'zenterra', 'ZENTERRA', 'venture', 'Agri-Tech & Food Resilience', 'Incubation',
    'AI-powered community agriculture, intelligent growing systems, and food resilience.',
    'AI-powered agricultural market intelligence, predictive crop scheduling, and decentralized logistics matching farmgate producers with institutional buyers.',
    '+22% Farmer Margins', 'Partner with Zenterra', NULL, '/images/venture_zenterra.jpg', 'zenterra', 20
  ),
  (
    'buildwise', 'BUILDWISE AI', 'venture', 'Construction Intelligence', 'Beta',
    'Technology-enabled construction management.',
    'Intelligent project costing, Bill of Quantities (BOQ) parsing, contractor resource tracking, and real-time site expenditure telemetry for general contractors.',
    '12% Margin Preservation', 'Explore Buildwise AI', NULL, '/images/venture_buildwise.jpg', 'buildwise', 30
  ),
  (
    'zencare', 'ZENCARE', 'venture', 'Healthcare Systems', 'Pilot',
    'Digital healthcare and clinic management solutions.',
    'Interoperable electronic medical records (EMR), PhilHealth e-claims automation, and queue optimization for regional outpatient clinics and rural health units.',
    '35,000+ Records Managed', 'Explore ZenCare', NULL, '/images/venture_zencare.jpg', 'zencare', 40
  ),
  (
    'madbox', 'MadBox', 'platform', 'Retail Media & DOOH', 'Active',
    'Programmatic digital out-of-home (DOOH) advertising network, edge-computed foot-traffic audience analytics, and localized commercial screen management.',
    'Programmatic digital out-of-home (DOOH) advertising network, edge-computed foot-traffic audience analytics, and localized commercial screen management.',
    '1.8M Monthly Impressions', 'Inquire Inventory', NULL, NULL, 'ecosystem', 50
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO insight (slug, category, read_time, title, summary, outcome, topic, sort_order, published_at)
VALUES
  (
    'panay-inventory-reconciliation',
    'Retail & Multi-Branch Operations',
    'Field Note · Iloilo & Roxas',
    'Cutting Weekly Inventory Reconciliation Time by 85% Across 8 Panay Branches',
    'How transitioning from fragmented spreadsheets to edge-synced ERP ledgers with Bulig.ai eliminated 18 hours of weekly managerial reconciliation overhead.',
    '85% Variance Reduction', 'automation', 10, '2026-09-12'
  ),
  (
    'people-centered-ai-adoption',
    'Practical AI Adoption',
    'Executive Brief · Visayas MSMEs',
    'Why People-Centered Change Management Outperforms Tool-First AI Rollouts',
    'Lessons from 140+ regional digitization engagements on aligning leadership, frontline teams, and BIR-ready compliance workflows before writing code.',
    '140+ MSMEs Digitized', 'change', 20, '2026-10-03'
  ),
  (
    'telemetry-ocr-margin-protection',
    'Agri-Supply & Construction',
    'Venture Case · Western Visayas',
    'Turning Field Telemetry & OCR Into Margin Protection for Cooperatives and Contractors',
    'Real-world results from Zenterra crop intake routing and Buildwise AI delivery receipt verification in intermittent-connectivity environments.',
    '+22% Farmer Margins · 12% Site Savings', 'ai', 30, '2026-11-08'
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO case_study (slug, sector, title, challenge, solution, outcome, sort_order)
VALUES
  (
    'panay-retail-group',
    'Retail & Food Chain',
    'Multi-Branch Panay Retail Group',
    '18 manual managerial hours lost each week reconciling inventory variances across 8 branches in Iloilo and Roxas City.',
    'Bulig.ai automated stock ledger with edge-based offline sync and predictive branch transfer warnings.',
    '85% Variance Reduction', 10
  ),
  (
    'agri-commodity-cooperative',
    'Agriculture & Supply Chain',
    'Regional Agri-Commodity Cooperative',
    'Severe farmgate price volatility and uncoordinated freight logistics caused 24% harvest spoilage during monsoons.',
    'Zenterra predictive commodity intake engine paired with SMS pre-booking dispatch routing for local farmers.',
    '+22% Farmer Margins', 20
  ),
  (
    'visayas-general-contractor',
    'Construction Management',
    'Visayas General Contractor',
    'Cost slippage on commercial builds caused by delayed supplier pricing changes and unmonitored site material scrap.',
    'BuildWise AI automated BOQ line-item audit and on-site photo OCR verification of delivery receipts.',
    '12% Margin Saved', 30
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO academy_track (slug, title, description, sort_order)
VALUES
  (
    'executive-ai-briefing',
    'Executive AI Briefing',
    'High-level strategic roadmaps, compliance, governance, and capital allocation frameworks for CEOs, Board Directors, and LGU leaders.',
    10
  ),
  (
    'applied-ai-automation-bootcamp',
    'Applied AI & Automation Bootcamp',
    'Hands-on workflow building, prompt patterns, API orchestration, and low-code integrations for mid-level operations staff.',
    20
  ),
  (
    'msme-cloud-erp-modernization',
    'MSME Cloud & ERP Modernization',
    'Step-by-step guidance for legacy teams transitioning from paper ledgers and fragmented spreadsheets to modern cloud databases.',
    30
  )
ON CONFLICT (slug) DO NOTHING;

INSERT INTO partner (slug, name, subtitle, sort_order)
VALUES
  ('dost', 'DOST', 'Dept. of Science & Tech', 10),
  ('iloilo-business-club', 'Iloilo Business Club', 'Regional Business Network', 20),
  ('wvsu-binhi', 'WVSU BINHI', 'Tech Business Incubator', 30),
  ('huawei-cloud', 'Huawei Cloud', 'AI Partner Network', 40),
  ('ibm-skillsbuild', 'IBM SkillsBuild', 'Regional Initiative', 50)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO impact_metric (label, value, sort_order)
VALUES
  ('MSMEs Digitized', '140+', 10),
  ('Volume Processed', '₱120M+', 20),
  ('Studio Ventures', '5', 30),
  ('LGUs & Co-ops', '18+', 40),
  ('System Uptime', '99.9%', 50)
ON CONFLICT (label) DO NOTHING;

INSERT INTO site_setting (key, value)
VALUES
  ('contact', '{"email":"zeno@zenlabs.me","city":"Iloilo City","responseHours":24}'::jsonb)
ON CONFLICT (key) DO NOTHING;

COMMIT;
