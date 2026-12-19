export const TARGET_REGIONS = [
  {
    code: "USA",
    label: "United States",
    headline: "USA – United States",
    note: "Enterprise-grade engineering and AI operations for global organizations in the U.S.",
    image: require("../assets/images/regions/region-usa.jpg"),
    alt: "Statue of Liberty and New York skyline at dusk",
    objectPosition: "72% center",
    deliveryNote:
      "EST, CST, and PST time-zone aligned engineering teams delivering production software, cloud architectures, and 24/7 AI voice operations across the United States.",
    services: [
      { title: "Web Development Services", to: "/web-development" },
      { title: "AI-Powered Calling Solutions", to: "/services/ai-powered-calling-solutions" },
      { title: "Playwright Automation Testing", to: "/services/playwright-automation-testing" },
      { title: "Medical Coding & Billing RCM", to: "/services/medical-coding" },
    ],
  },
  {
    code: "UK",
    label: "United Kingdom",
    headline: "UK – United Kingdom",
    note: "GCC-based delivery, enterprise software and SAP solutions for UK businesses.",
    image: require("../assets/images/regions/region-uk.jpg"),
    alt: "Big Ben, Westminster and London skyline at twilight",
    objectPosition: "74% center",
    deliveryNote:
      "GCC-based engineering pods paired with GDPR-conscious delivery frameworks, enterprise SAP consulting, and dedicated technical support for UK enterprises.",
    services: [
      { title: "SAP FICO & S/4HANA Finance", to: "/services/sap-fico" },
      { title: "Oracle HCM Fusion", to: "/services/oracle-hcm-fusion" },
      { title: "App Development Services", to: "/app-development" },
      { title: "Tosca Automation Testing", to: "/services/tosca-automation-testing" },
    ],
  },
  {
    code: "UAE",
    label: "United Arab Emirates",
    headline: "UAE – United Arab Emirates",
    note: "Digital transformation, ERP and intelligent automation for enterprises in the UAE.",
    image: require("../assets/images/regions/region-uae.jpg"),
    alt: "Burj Khalifa and Dubai skyline at dusk",
    objectPosition: "74% center",
    deliveryNote:
      "End-to-end digital transformation across Dubai and Abu Dhabi covering SAP S/4HANA supply chain, mobile ecosystems, and intelligent multilingual automation.",
    services: [
      { title: "SAP SD, MM & EWM Logistics", to: "/services/sap-ewm" },
      { title: "AI/ML-Based Calling Services", to: "/services/ai-ml-based-calling-services" },
      { title: "App Development Services", to: "/app-development" },
      { title: "Oracle HCM Fusion", to: "/services/oracle-hcm-fusion" },
    ],
  },
  {
    code: "QATAR",
    label: "Qatar",
    headline: "Qatar",
    note: "Enterprise and SAP cloud, workforce systems for Qatar-based organizations.",
    image: require("../assets/images/regions/region-qatar.jpg"),
    alt: "Doha skyline and waterfront architecture at twilight",
    objectPosition: "72% center",
    deliveryNote:
      "Enterprise SAP Cloud upgrades, Oracle HCM workforce systems, and healthcare revenue cycle delivery supporting fast-growing organizations in Qatar.",
    services: [
      { title: "SAP HANA & ABAP Engineering", to: "/services/sap-hana" },
      { title: "Oracle HCM Fusion", to: "/services/oracle-hcm-fusion" },
      { title: "Medical Billing Services", to: "/services/medical-billing" },
      { title: "Web Development Services", to: "/web-development" },
    ],
  },
  {
    code: "CANADA",
    label: "Canada",
    headline: "Canada",
    note: "Full-stack platforms, mobile and SAP/ERP solutions for Canadian enterprises.",
    image: require("../assets/images/regions/region-canada.jpg"),
    alt: "CN Tower and Toronto waterfront skyline at twilight",
    objectPosition: "73% center",
    deliveryNote:
      "Full-stack web platforms, iOS and Android applications, SAP ERP consulting, and 24/7 customer operations tailored for Canadian organizations.",
    services: [
      { title: "Web Development Services", to: "/web-development" },
      { title: "App Development Services", to: "/app-development" },
      { title: "SAP FICO & MM Consulting", to: "/services/sap-fico" },
      { title: "24/7 Voice & Chat BPO Support", to: "/services/customer-support-voice-and-chat-process" },
    ],
  },
  {
    code: "AUSTRALIA",
    label: "Australia",
    headline: "Australia",
    note: "APAC-aligned software engineering, SAP cloud solutions and AI automation for Australian enterprises.",
    image: require("../assets/images/regions/region-australia.jpg"),
    alt: "Sydney Opera House and Sydney Harbour waterfront skyline",
    objectPosition: "50% 42%",
    modalObjectPosition: "50% 45%",
    twilightTint: true,
    deliveryNote:
      "AEST-aligned engineering teams delivering full-stack web & mobile apps, SAP S/4HANA cloud consulting, Playwright QA, and 24/7 AI voice operations across Australia.",
    services: [
      { title: "Web Development Services", to: "/web-development" },
      { title: "App Development Services", to: "/app-development" },
      { title: "SAP HANA & Cloud Solutions", to: "/services/sap-hana" },
      { title: "AI-Powered Calling Solutions", to: "/services/ai-powered-calling-solutions" },
    ],
  },
];

export const SERVICES_CATALOG = [
  {
    slug: "web-development-services",
    route: "/web-development",
    category: "Core Digital & AI",
    title: "Web Development Services",
    tagline:
      "High-performance web applications, enterprise portals, and e-commerce systems built for speed, security, and conversion.",
    overview:
      "At Flamingoaura Private Limited, we engineer custom web platforms tailored for ambitious organizations across the USA, UK, UAE, Qatar, and Canada. From modern React and Next.js interfaces to resilient backend APIs and technical SEO, every build is optimized for Core Web Vitals, accessibility, and multi-region scalability.",
    deliverables: [
      "Custom React, Next.js & responsive web architecture",
      "Enterprise portals, SaaS dashboards & secure REST/GraphQL APIs",
      "E-commerce storefronts with payment gateway & inventory integration",
      "Technical SEO, performance optimization & ongoing maintenance",
    ],
    highlights: ["99.9% Uptime Architecture", "Core Web Vitals Tuned", "WCAG & Mobile First"],
  },
  {
    slug: "app-development-services",
    route: "/app-development",
    category: "Core Digital & AI",
    title: "App Development Services",
    tagline:
      "Native iOS, Android, and cross-platform Flutter / React Native apps engineered for seamless user engagement.",
    overview:
      "We design and ship production mobile ecosystems that connect your customers and workforce on iOS and Android. Serving businesses across the USA, UK, UAE, Qatar, and Canada, our mobile engineering practice pairs intuitive UI/UX design with encrypted cloud backends, offline-ready synchronization, and continuous release management.",
    deliverables: [
      "Native iOS & Android and cross-platform Flutter / React Native apps",
      "Intuitive UI/UX design systems & interactive prototyping",
      "Scalable cloud backends, push notifications & real-time sync",
      "App Store / Play Store deployment & long-term lifecycle support",
    ],
    highlights: ["iOS & Android", "Flutter & React Native", "Secure Cloud Sync"],
  },
  {
    slug: "ai-powered-calling-solutions",
    route: "/services/ai-powered-calling-solutions",
    category: "Core Digital & AI",
    title: "AI-Powered Calling Solutions",
    tagline:
      "24/7 intelligent inbound and outbound AI voice agents for lead qualification, appointment booking, and support.",
    overview:
      "Transform customer communication with low-latency AI calling agents designed for global businesses in the USA, UK, UAE, Qatar, and Canada. Our conversational voice pipelines handle high-volume inbound inquiries, outbound follow-ups, CRM logging, and real-time analytics around the clock—reducing wait times while improving conversion rates.",
    deliverables: [
      "24/7 inbound & outbound AI voice agents with natural turn-taking",
      "Automated lead qualification, reminders & appointment scheduling",
      "Live CRM/ERP webhook integration & structured call transcripts",
      "Real-time call sentiment, conversion & quality analytics dashboards",
    ],
    highlights: ["24/7 Autonomous Ops", "Sub-Second Voice Latency", "CRM Synced"],
  },
  {
    slug: "oracle-hcm-fusion",
    route: "/services/oracle-hcm-fusion",
    category: "Finance and ERP Services",
    title: "Oracle HCM Fusion",
    tagline:
      "End-to-end Oracle Fusion Cloud Human Capital Management implementation, payroll, talent, and workforce support.",
    overview:
      "Our Finance and ERP specialists help global enterprises across the USA, UK, UAE, Qatar, and Canada unify HR, payroll, talent acquisition, and workforce analytics on Oracle HCM Fusion. We handle greenfield rollouts, module configuration, fast-formulas, OTBI reporting, and post-go-live managed support.",
    deliverables: [
      "Core HR, Global Payroll, Absence & Time & Labor configuration",
      "Talent Management, Onboarding & Performance Workflows",
      "Data migration, HDL/HSDL integrations & custom OTBI/BIP reports",
      "Quarterly Oracle release testing & continuous functional support",
    ],
    highlights: ["Global Payroll Ready", "OTBI & HDL Experts", "Release Management"],
  },
  {
    slug: "sap-sd",
    route: "/services/sap-sd",
    category: "SAP Services",
    title: "SAP SD (Sales and Distribution)",
    tagline:
      "Streamlined Order-to-Cash (O2C) processes covering sales orders, dynamic pricing, shipping, and automated billing.",
    overview:
      "Accelerate revenue operations with certified SAP SD consulting for enterprises in the USA, UK, UAE, Qatar, and Canada. We design and optimize end-to-end Order-to-Cash workflows—including complex pricing procedures, credit management, delivery scheduling, and FICO/MM cross-module integration.",
    deliverables: [
      "Order-to-Cash blueprint, sales document & pricing configuration",
      "Availability check (ATP), shipping, route & billing automation",
      "Intercompany sales, rebates & tax determination setup",
      "Seamless integration with SAP FICO, MM, and EWM",
    ],
    highlights: ["Order-to-Cash", "ECC & S/4HANA", "Cross-Module Sync"],
  },
  {
    slug: "sap-mm",
    route: "/services/sap-mm",
    category: "SAP Services",
    title: "SAP MM (Materials Management)",
    tagline:
      "Precision Procure-to-Pay (P2P) workflows for purchasing, inventory control, MRP, and vendor evaluation.",
    overview:
      "Optimize supply chains and procurement governance with our SAP MM practice supporting clients in the USA, UK, UAE, Qatar, and Canada. We configure automated purchase requisitions, vendor evaluation scorecards, physical inventory, and invoice verification aligned with S/4HANA best practices.",
    deliverables: [
      "Procure-to-Pay process design, release strategies & PO automation",
      "Inventory management, batch tracking & stock valuation setup",
      "Vendor master governance & automated supplier evaluation",
      "Tight integration with SAP FICO, SD, and EWM warehouse ops",
    ],
    highlights: ["Procure-to-Pay", "Inventory Visibility", "S/4HANA Ready"],
  },
  {
    slug: "sap-fico",
    route: "/services/sap-fico",
    category: "SAP Services",
    title: "SAP FICO (Financial Accounting and Controlling)",
    tagline:
      "Multi-currency general ledger, AP/AR, asset accounting, cost centers, and real-time profitability reporting.",
    overview:
      "Deliver audit-ready financial control across multi-entity operations in the USA, UK, UAE, Qatar, and Canada. Our SAP FICO consultants implement General Ledger, Accounts Payable/Receivable, Bank Accounting, Cost Center Accounting, and COPA profitability analysis with automated compliance.",
    deliverables: [
      "General Ledger, AP/AR, Asset Accounting & Bank Reconciliation",
      "Cost Center, Profit Center, Internal Orders & COPA setup",
      "Multi-currency, VAT/GST & regional statutory tax compliance",
      "Automated month-end close & financial reporting dashboards",
    ],
    highlights: ["Multi-Entity Finance", "Audit-Ready Ledger", "COPA Analytics"],
  },
  {
    slug: "sap-ewm",
    route: "/services/sap-ewm",
    category: "SAP Services",
    title: "SAP EWM (Extended Warehouse Management)",
    tagline:
      "High-volume warehouse automation spanning inbound putaway, wave picking, RF scanning, and yard management.",
    overview:
      "Modernize distribution centers across the USA, UK, UAE, Qatar, and Canada with SAP EWM. We configure storage bin structures, putaway and picking strategies, RF mobile device workflows, wave management, and slotting to maximize warehouse throughput and inventory accuracy.",
    deliverables: [
      "Inbound, outbound, cross-docking & internal warehouse flows",
      "RF framework, barcode/handheld UI & pick-pack-ship optimization",
      "Yard management, labor management & wave planning",
      "Integration with SAP S/4HANA MM, SD, and automated conveyors",
    ],
    highlights: ["RF & Mobile Picking", "High Throughput", "Yard & Wave Ops"],
  },
  {
    slug: "worksoft-certify",
    route: "/services/worksoft-certify",
    category: "Software Testing and Automation",
    title: "Worksoft Certify",
    tagline:
      "Codeless, business-process-first test automation for SAP S/4HANA, Fiori, and enterprise ERP landscapes.",
    overview:
      "Eliminate manual regression bottlenecks across SAP and enterprise applications for teams in the USA, UK, UAE, Qatar, and Canada. Our Worksoft Certify engineers build reusable, codeless end-to-end test suites covering O2C, P2P, and R2R flows that run unattended in CI/CD pipelines.",
    deliverables: [
      "Codeless end-to-end automation for SAP GUI, Fiori & web apps",
      "Reusable process libraries for S/4HANA upgrades & support packs",
      "Test data management & automated execution scheduling",
      "Detailed audit evidence & defect triage reporting",
    ],
    highlights: ["SAP Certified Flows", "Zero-Code Maintenance", "Upgrade Safe"],
  },
  {
    slug: "tricentis-tosca",
    route: "/services/tricentis-tosca",
    category: "Software Testing and Automation",
    title: "Tricentis Tosca",
    tagline:
      "Model-based, scriptless end-to-end enterprise testing across web, mobile, API, and ERP systems.",
    overview:
      "Achieve risk-based test coverage without brittle scripts. Serving engineering leaders across the USA, UK, UAE, Qatar, and Canada, our Tricentis Tosca specialists build resilient model-based modules, synthetic test data pipelines, and distributed execution grids.",
    deliverables: [
      "Model-based UI, API, SAP & database test automation",
      "Risk-based test optimization & Vision AI object recognition",
      "CI/CD integration with Azure DevOps, Jenkins & GitHub Actions",
      "Service virtualization for isolated integration testing",
    ],
    highlights: ["Scriptless Models", "Risk-Based QA", "CI/CD Integrated"],
  },
  {
    slug: "panaya",
    route: "/services/panaya",
    category: "Software Testing and Automation",
    title: "Panaya",
    tagline:
      "Change impact analysis and guided test management for SAP ECC, S/4HANA, and Oracle ERP upgrades.",
    overview:
      "De-risk major ERP upgrades and rollouts across the USA, UK, UAE, Qatar, and Canada. Using Panaya's change intelligence, we pinpoint exact custom code and business process impacts, streamline UAT execution, and track defect resolution with full traceability.",
    deliverables: [
      "Code & business-process change impact analysis for ERP upgrades",
      "Guided UAT test script planning & evidence capture",
      "Defect lifecycle tracking & release readiness sign-off",
      "Accelerated S/4HANA & Oracle Cloud transition validation",
    ],
    highlights: ["Impact Intelligence", "Guided UAT", "Faster ERP Upgrades"],
  },
  {
    slug: "api-testing",
    route: "/services/api-testing",
    category: "Software Testing and Automation",
    title: "API Testing",
    tagline:
      "Automated functional, contract, security, and load validation for REST, GraphQL, and SOAP APIs.",
    overview:
      "Protect the integration backbone of your digital products across the USA, UK, UAE, Qatar, and Canada. We build automated API verification suites validating schemas, authentication, edge-case payloads, latency SLAs, and microservice contracts before code reaches production.",
    deliverables: [
      "Automated REST, GraphQL & SOAP functional & regression suites",
      "Schema contract validation, auth & security boundary checks",
      "Load, stress & latency benchmarking under peak traffic",
      "Automated CI/CD quality gates with clear failure diagnostics",
    ],
    highlights: ["REST / SOAP / GraphQL", "Contract & Load QA", "Shift-Left CI"],
  },
  {
    slug: "playwright-automation-testing",
    route: "/services/playwright-automation-testing",
    category: "Software Testing and Automation",
    title: "Playwright Automation Testing",
    tagline:
      "Fast, reliable, flake-free cross-browser end-to-end automation for modern React, Next.js, and SaaS web apps.",
    overview:
      "Ship web releases with confidence across Chromium, Firefox, and WebKit. Our QA engineers serve product teams in the USA, UK, UAE, Qatar, and Canada with parallelized Playwright test architectures, visual regression checks, API mocking, and rich trace-viewer diagnostics.",
    deliverables: [
      "Cross-browser TypeScript Playwright automation frameworks",
      "Parallel CI execution with video, trace & screenshot artifacts",
      "Responsive mobile viewport & accessibility regression checks",
      "Hybrid UI + API setup for rapid, deterministic test runs",
    ],
    highlights: ["Chromium / WebKit / Firefox", "Zero-Flake Auto-Wait", "5x Faster Releases"],
  },
  {
    slug: "medical-coding",
    route: "/services/medical-coding",
    category: "Healthcare Services",
    title: "Medical Coding",
    tagline:
      "Certified, audit-accurate ICD-10-CM, CPT, and HCPCS medical coding for clinics, hospitals, and RCM partners.",
    overview:
      "Maximize compliance and reduce claim denials with Flamingoaura's certified medical coding teams supporting healthcare providers across the USA, UK, UAE, Qatar, and Canada. Our specialists apply current ICD-10, CPT, and HCPCS standards with multi-tier quality audits and HIPAA-conscious workflows.",
    deliverables: [
      "Accurate ICD-10-CM, CPT & HCPCS coding across multi-specialties",
      "Chart review, modifier validation & CCI edit compliance",
      "Multi-stage QA auditing targeting 98%+ coding accuracy",
      "Fast turnaround aligned with provider EHR & billing schedules",
    ],
    highlights: ["ICD-10 / CPT / HCPCS", "98%+ Accuracy Focus", "Compliance First"],
  },
  {
    slug: "medical-billing",
    route: "/services/medical-billing",
    category: "Healthcare Services",
    title: "Medical Billing",
    tagline:
      "End-to-end revenue cycle management covering claim scrubbing, submission, payment posting, and denial recovery.",
    overview:
      "Accelerate collections and shrink accounts receivable days. Serving healthcare practices and RCM groups in the USA, UK, UAE, Qatar, and Canada, we manage eligibility verification, clean claim submission, ERA/EOB posting, denial appeals, and patient billing support.",
    deliverables: [
      "Patient eligibility verification & clean claim scrubbing",
      "Electronic claim submission, ERA/EOB payment posting & reconciliation",
      "Root-cause denial management & timely payer follow-up",
      "Transparent AR aging & revenue cycle performance reporting",
    ],
    highlights: ["Clean Claim Rate", "Denial Recovery", "Faster AR Cycles"],
  },
  {
    slug: "customer-support-voice-chat",
    route: "/services/customer-support-voice-chat",
    category: "BPO Services",
    title: "Customer Support – Voice and Chat Process",
    tagline:
      "Dedicated 24/7 inbound/outbound voice support and live chat teams trained to represent your brand.",
    overview:
      "Deliver responsive, empathetic customer care around the clock for customers in the USA, UK, UAE, Qatar, and Canada. Our trained omnichannel agents handle technical helpdesk, order support, billing inquiries, and retention workflows across voice, live chat, and email ticketing.",
    deliverables: [
      "24/7 inbound & outbound voice support aligned to regional accents & hours",
      "Real-time live chat, WhatsApp & multi-channel ticket resolution",
      "KPI-driven SLAs for CSAT, First Contact Resolution & AHT",
      "Scalable team ramp-up with dedicated QA monitoring",
    ],
    highlights: ["24/7 Omnichannel", "High CSAT Focus", "SLA Governed"],
  },
  {
    slug: "ai-ml-calling-services",
    route: "/services/ai-ml-calling-services",
    category: "BPO Services",
    title: "AI/ML-Based Calling Services",
    tagline:
      "Machine-learning powered automated calling campaigns for customer outreach, reminders, surveys, and qualification.",
    overview:
      "Scale outbound and inbound voice outreach effortlessly across the USA, UK, UAE, Qatar, and Canada. Combining human-in-the-loop oversight with AI/ML conversational models, we automate appointment confirmations, lead follow-ups, feedback surveys, and smart escalation to live agents.",
    deliverables: [
      "High-concurrency AI/ML outbound & inbound calling workflows",
      "Smart intent detection with instant warm transfer to human agents",
      "Multilingual voice support & regional time-zone compliance",
      "Real-time campaign analytics, call recordings & CRM outcomes",
    ],
    highlights: ["AI + Human Handoff", "High Concurrency", "Actionable Insights"],
  },
];

export function findServiceByNameOrSlug(nameOrSlug) {
  if (!nameOrSlug) return null;
  const target = String(nameOrSlug).trim().toLowerCase();
  return (
    SERVICES_CATALOG.find(
      (s) => s.slug === target || s.title.toLowerCase() === target
    ) || null
  );
}

export function getServiceTargetRoute(nameOrSlug) {
  const found = findServiceByNameOrSlug(nameOrSlug);
  return found ? found.route : "/services";
}
