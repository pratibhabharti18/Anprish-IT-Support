import type {
  BlogPost,
  FaqItem,
  MediaItem,
  ProjectItem,
  ServiceItem,
  SiteSettings,
} from '../types/cms';

export const BRAND_IMAGES = {
  hero: '/src/assets/images/hero_it_infrastructure_1797182083005.jpg',
  ogCard: '/src/assets/images/og_anprish_brand_1797182082459.jpg',
  cybersecurity: '/src/assets/images/service_cybersecurity_1797182084331.jpg',
  cloudNetwork: '/src/assets/images/service_cloud_network_1797182085095.jpg',
  enterpriseOffice: '/src/assets/images/project_enterprise_office_1797182084380.jpg',
  teamCollab: '/src/assets/images/about_team_collaboration_1797182084029.jpg',
} as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  companyName: 'Anprish Technology',
  tagline: 'Innovate with Purpose. Connect with Trust. Grow Together.',
  supportEmail: 'workwithpratibhabharti@gmail.com',
  salesEmail: 'workwithpratibhabharti@gmail.com',
  infoEmail: 'workwithpratibhabharti@gmail.com',
  phoneDisplay: '+91 93360 27467',
  whatsappNumber: '919336027467',
  officeLocation: 'Pan-India Service Delivery · Registered Office Address (Editable in Admin Settings)',
  businessHours: 'Monday – Saturday, 9:00 AM – 7:00 PM IST · Priority SLA for AMC Clients',
  registrationNotice: 'Business Registration & GSTIN: Editable in Admin Website Settings',
  publicVisible: true,
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'srv-it-support',
    slug: 'it-support',
    title: 'IT Support Services',
    category: 'IT Support',
    shortSummary:
      'Responsive L1/L2 desktop, laptop, hardware, and software troubleshooting for Windows and macOS business teams.',
    overview:
      'Day-to-day technical disruptions slow down employees and erode operational productivity. Anprish Technology provides structured IT Support Services tailored for Indian SMEs, startups, and corporate offices—combining rapid remote diagnostics with scheduled on-site engineering.',
    problemsSolved: [
      'Frequent workstation slowdowns, OS crashes, and driver conflicts',
      'Unresolved printer, scanner, and office peripheral connectivity faults',
      'Software licensing confusion and inconsistent endpoint configurations',
      'Delayed internal ticket resolution when no dedicated IT engineer is on payroll',
    ],
    keyFeatures: [
      'Desktop and laptop hardware & OS troubleshooting (Windows 10/11 & macOS)',
      'Software installation, profile migration, and productivity suite setup',
      'Peripheral, IP printer, biometric, and conference room AV configuration',
      'Structured ticket tracking with documented root-cause resolution',
    ],
    businessBenefits: [
      'Minimized employee downtime with predictable response workflows',
      'Lower operational overhead compared to maintaining a full-time in-house bench',
      'Consistent workstation standardization across office and hybrid staff',
    ],
    approachSteps: [
      '01. Ticket Intake & Triage — Rapid classification of hardware, OS, or application issues.',
      '02. Remote or On-Site Diagnostics — Encrypted remote session or dispatched field engineer.',
      '03. Verified Resolution & Hardening — Fix root cause, apply updates, and verify user workflow.',
      '04. Asset Documentation — Update device health history to prevent repeat faults.',
    ],
    seoTitle: 'IT Support Services for Businesses in India | Anprish Technology',
    seoDescription:
      'Reliable desktop, laptop, Windows, macOS, hardware, and software IT support services for SMEs, startups, and corporate teams across India.',
    featured: true,
    active: true,
    sortOrder: 1,
    imageUrl: BRAND_IMAGES.hero,
  },
  {
    id: 'srv-managed-it',
    slug: 'managed-it',
    title: 'Managed IT Services',
    category: 'Managed IT',
    shortSummary:
      'Continuous infrastructure monitoring, preventive maintenance, patch management, endpoint control, and IT asset governance.',
    overview:
      'Reactive break-fix support keeps businesses trapped in recurring outages. Our Managed IT Services shift your organization to proactive monitoring, automated OS and third-party patching, standardized endpoint governance, and structured helpdesk support.',
    problemsSolved: [
      'Unexpected server or workstation downtime discovered only after staff report failures',
      'Unpatched operating systems and browsers exposing endpoints to known vulnerabilities',
      'Untracked laptops, software seats, and expiring warranty/license renewals',
      'Lack of unified IT reporting for leadership and finance teams',
    ],
    keyFeatures: [
      '24/7 IT infrastructure health and resource utilization monitoring',
      'Scheduled preventive maintenance and automated patch management',
      'Centralized endpoint management and policy enforcement',
      'Full lifecycle IT asset management and helpdesk support',
    ],
    businessBenefits: [
      'Predictable monthly IT operating expenses with defined service scope',
      'Significantly fewer emergency incidents through early anomaly detection',
      'Complete visibility over company hardware and software inventory',
    ],
    approachSteps: [
      '01. Infrastructure Discovery — Audit all workstations, servers, networks, and licenses.',
      '02. Monitoring & Policy Onboarding — Deploy lightweight telemetry agents and patch schedules.',
      '03. Proactive Operations — Execute monthly maintenance windows and helpdesk resolution.',
      '04. Quarterly Technology Reviews — Share asset health, ticket trends, and upgrade guidance.',
    ],
    seoTitle: 'Managed IT Services & Infrastructure Monitoring | Anprish Technology',
    seoDescription:
      'Proactive Managed IT Services including infrastructure monitoring, patch management, endpoint governance, IT asset tracking, and helpdesk support.',
    featured: true,
    active: true,
    sortOrder: 2,
    imageUrl: BRAND_IMAGES.cloudNetwork,
  },
  {
    id: 'srv-remote-support',
    slug: 'remote-support',
    title: 'Remote IT Support',
    category: 'IT Support',
    shortSummary:
      'Fast, encrypted remote technical assistance for distributed offices, hybrid teams, and multi-city operations.',
    overview:
      'Modern businesses operate across head offices, branch locations, and remote homes. Anprish Technology delivers instant, permission-based Remote IT Support using encrypted session tools so technical issues are resolved in minutes without waiting for travel.',
    problemsSolved: [
      'Remote employees blocked by VPN, email, or application errors',
      'Multi-branch teams without local IT personnel on site',
      'Slow turnaround times for routine configuration or software issues',
      'Unsecured screen-sharing practices creating compliance exposure',
    ],
    keyFeatures: [
      'Encrypted, user-consented remote desktop troubleshooting',
      'Email client, VPN, and SaaS authentication diagnostics',
      'Operating system optimization, malware cleanup, and driver updates',
      'Direct escalation path to on-site engineers for physical hardware faults',
    ],
    businessBenefits: [
      'Immediate engineering engagement regardless of employee location',
      'Zero technician travel delays for software and configuration faults',
      'Audit-logged remote sessions protecting corporate data privacy',
    ],
    approachSteps: [
      '01. Support Request — User submits issue via portal, email, or support line.',
      '02. Consented Session — Engineer initiates time-bound encrypted remote access.',
      '03. Live Troubleshooting — Resolve issue while explaining preventive steps.',
      '04. Closure Confirmation — Verify application stability with the employee.',
    ],
    seoTitle: 'Remote IT Support for Hybrid & Multi-Branch Teams | Anprish Technology',
    seoDescription:
      'Fast, encrypted remote IT technical support for Windows, macOS, VPN, Microsoft 365, and business software across India and globally.',
    featured: false,
    active: true,
    sortOrder: 3,
    imageUrl: BRAND_IMAGES.hero,
  },
  {
    id: 'srv-onsite-support',
    slug: 'onsite-support',
    title: 'On-Site IT Support',
    category: 'IT Support',
    shortSummary:
      'Hands-on field engineering for hardware deployment, workstation upgrades, structured cabling, and office IT moves.',
    overview:
      'When physical hardware replacement, rack cabling, or new office setup is required, remote tools cannot replace skilled hands on site. Anprish Technology dispatches experienced field engineers for scheduled maintenance visits, urgent hardware recovery, and office infrastructure rollouts.',
    problemsSolved: [
      'Physical workstation, SSD/RAM upgrade, and motherboard diagnostics',
      'New employee desk provisioning and conference room hardware setup',
      'Office relocations and server rack reorganization',
      'Local network switch, access point, and router replacements',
    ],
    keyFeatures: [
      'Scheduled and emergency on-site technical dispatch',
      'Workstation assembly, component upgrades, and hardware vendor coordination',
      'Printer, NAS, biometric, and boardroom AV installation',
      'Office IT relocation and structured desk cabling',
    ],
    businessBenefits: [
      'Seamless handling of physical IT tasks without distracting internal managers',
      'Clean, labeled hardware installations built for long-term serviceability',
      'Coordinated warranty RMA tracking with OEM vendors',
    ],
    approachSteps: [
      '01. Site Assessment — Confirm hardware inventory, floor layout, and access requirements.',
      '02. Engineer Dispatch — Field specialist arrives with calibrated diagnostic tools.',
      '03. Execution & Testing — Complete physical work and stress-test connectivity.',
      '04. Handover Checklist — Sign off tested desks, racks, and asset serial logs.',
    ],
    seoTitle: 'On-Site IT Support & Field Engineering | Anprish Technology',
    seoDescription:
      'Dedicated on-site IT support engineers for workstation deployments, hardware repairs, structured cabling, and office IT setup.',
    featured: false,
    active: true,
    sortOrder: 4,
    imageUrl: BRAND_IMAGES.enterpriseOffice,
  },
  {
    id: 'srv-network-infra',
    slug: 'network-infrastructure',
    title: 'Network and Infrastructure',
    category: 'Networking',
    shortSummary:
      'Enterprise LAN/WAN design, business-grade Wi-Fi coverage, firewall configuration, VPNs, and managed switching.',
    overview:
      'Unstable Wi-Fi, IP conflicts, and unmanaged switches disrupt cloud apps, VoIP calls, and file sharing. Anprish Technology architects structured LAN/WAN networks, enterprise Wi-Fi grids, VLAN segmentation, and encrypted site-to-site or remote VPNs.',
    problemsSolved: [
      'Wi-Fi dead zones, frequent disconnects, and congested office bandwidth',
      'Flat, unsegmented networks exposing guest traffic to internal servers',
      'Unreliable multi-branch connectivity and slow remote VPN access',
      'Messy, undocumented patch panels causing lengthy outage diagnostics',
    ],
    keyFeatures: [
      'Structured Cat6/fiber LAN/WAN design and rack dressing',
      'Enterprise mesh Wi-Fi planning with guest/corporate SSID isolation',
      'Next-gen firewall setup, VLAN segmentation, and IPSec/SSL VPNs',
      'Managed router/switch configuration and continuous link monitoring',
    ],
    businessBenefits: [
      'Consistent high-throughput connectivity for cloud apps and video calls',
      'Clean separation between corporate data, IoT devices, and guest Wi-Fi',
      'Secure remote access for traveling executives and distributed staff',
    ],
    approachSteps: [
      '01. RF & Topology Survey — Map floor coverage, user density, and ISP handoffs.',
      '02. Architecture Blueprint — Define VLANs, firewall rules, and redundant uplinks.',
      '03. Rack & Endpoint Rollout — Configure switches, APs, and labeled patch runs.',
      '04. Failover & Load Verification — Test ISP failover, VPN throughput, and monitoring alerts.',
    ],
    seoTitle: 'Business Network & Wi-Fi Infrastructure Setup | Anprish Technology',
    seoDescription:
      'LAN/WAN setup, enterprise Wi-Fi infrastructure, firewall configuration, VPN solutions, and managed switches by Anprish Technology.',
    featured: true,
    active: true,
    sortOrder: 5,
    imageUrl: BRAND_IMAGES.cloudNetwork,
  },
  {
    id: 'srv-server-mgmt',
    slug: 'server-management',
    title: 'Server Management',
    category: 'Infrastructure',
    shortSummary:
      'Windows Server and Linux administration, Active Directory, virtualization, storage RAID health, and backup verification.',
    overview:
      'On-premise and hybrid servers host critical ERP, Tally, file repositories, and identity services. Anprish Technology manages Windows Server and Linux environments—covering Active Directory governance, Hyper-V/VMware virtualization, RAID storage monitoring, and verified disaster recovery.',
    problemsSolved: [
      'Server disk exhaustion, degraded RAID arrays, and silent backup failures',
      'Unorganized file share permissions and unmanaged Active Directory accounts',
      'Outdated server operating systems missing critical security patches',
      'Slow application performance caused by unoptimized VM resource allocation',
    ],
    keyFeatures: [
      'Windows Server & Linux administration, Active Directory, and Group Policy',
      'Hyper-V / VMware / KVM virtualization management and capacity planning',
      'Automated off-site and local backup scheduling with restore drills',
      'Hardware health, UPS integration, and event log monitoring',
    ],
    businessBenefits: [
      'Reliable access to core accounting, ERP, and shared document systems',
      'Verified recovery capability in the event of hardware fault or data loss',
      'Strict role-based access control over sensitive departmental folders',
    ],
    approachSteps: [
      '01. Server Health Audit — Inspect RAID arrays, backups, AD policies, and event logs.',
      '02. Hardening & Patch Plan — Apply maintenance windows and restrict administrative ports.',
      '03. Backup & Restore Drill — Verify recovery point and recovery time objectives.',
      '04. Continuous Telemetry — Monitor CPU, memory, storage, and service uptime.',
    ],
    seoTitle: 'Server Management & Active Directory Support | Anprish Technology',
    seoDescription:
      'End-to-end Windows and Linux server management, virtualization, storage monitoring, and verified backup solutions.',
    featured: false,
    active: true,
    sortOrder: 6,
    imageUrl: BRAND_IMAGES.cloudNetwork,
  },
  {
    id: 'srv-cybersecurity',
    slug: 'cybersecurity',
    title: 'Cybersecurity Solutions',
    category: 'Cybersecurity',
    shortSummary:
      'Endpoint protection, managed antivirus, email phishing defense, firewall hardening, audits, and immutable backups.',
    overview:
      'Ransomware, business email compromise, and credential theft target SMEs just as aggressively as large enterprises. Anprish Technology implements layered Cybersecurity Solutions—securing endpoints, hardening email authentication (SPF/DKIM/DMARC), auditing vulnerabilities, and enforcing immutable backups.',
    problemsSolved: [
      'Ransomware and malware infections spread through unguarded laptops',
      'Phishing, spoofing, and invoice fraud targeting finance and leadership inboxes',
      'Weak password hygiene and missing multi-factor authentication (MFA)',
      'Lack of tested, air-gapped or immutable backups for rapid recovery',
    ],
    keyFeatures: [
      'Centralized EDR/antivirus deployment and policy enforcement',
      'Email security hardening (MFA, SPF, DKIM, DMARC, anti-phishing rules)',
      'Firewall rule audits, port hardening, and vulnerability assessments',
      '3-2-1 backup strategy and disaster recovery planning',
    ],
    businessBenefits: [
      'Substantially reduced exposure to ransomware and account takeover',
      'Stronger client and partner trust through disciplined security posture',
      'Practical security controls aligned with your actual business risk profile',
    ],
    approachSteps: [
      '01. Security Gap Assessment — Review endpoints, identity, email DNS, and firewall rules.',
      '02. Quick-Win Hardening — Enforce MFA, patch critical exposure, and lock admin access.',
      '03. Layered Defense Rollout — Deploy managed EDR, email filtering, and immutable backups.',
      '04. Ongoing Threat Review — Track alerts, review logs, and train staff on phishing awareness.',
    ],
    seoTitle: 'Cybersecurity Solutions, Endpoint & Email Security | Anprish Technology',
    seoDescription:
      'Protect your business with managed endpoint security, email phishing protection, firewall management, security assessments, and disaster recovery.',
    featured: true,
    active: true,
    sortOrder: 7,
    imageUrl: BRAND_IMAGES.cybersecurity,
  },
  {
    id: 'srv-m365',
    slug: 'microsoft-365',
    title: 'Microsoft 365 Support',
    category: 'Cloud & Microsoft',
    shortSummary:
      'Microsoft 365 tenant administration, Exchange Online, SharePoint, OneDrive, licensing, and seamless email migration.',
    overview:
      'Many organizations pay for Microsoft 365 licenses while using only basic email—missing built-in collaboration, SharePoint governance, and security controls. Anprish Technology manages end-to-end Microsoft 365 administration, zero-downtime migrations, and user lifecycle management.',
    problemsSolved: [
      'Legacy IMAP/POP or fragmented email systems losing messages and calendars',
      'Unmanaged SharePoint and OneDrive permissions leaking internal documents',
      'Overpaying for unused or mismatched Microsoft 365 license tiers',
      'Employee onboarding and offboarding leaving orphaned mailboxes active',
    ],
    keyFeatures: [
      'Microsoft 365 tenant administration and Exchange Online configuration',
      'SharePoint document libraries, Microsoft Teams, and OneDrive governance',
      'Zero-data-loss email migration from cPanel, Google Workspace, or legacy servers',
      'License optimization, MFA enforcement, and mailbox backup setup',
    ],
    businessBenefits: [
      'Right-sized licensing costs eliminating wasted monthly seats',
      'Clean, searchable corporate document storage accessible across devices',
      'Fast, compliant employee onboarding and offboarding workflows',
    ],
    approachSteps: [
      '01. Tenant & License Audit — Map active mailboxes, aliases, and license usage.',
      '02. Security & DNS Alignment — Configure Conditional Access, MFA, and SPF/DKIM/DMARC.',
      '03. Phased Migration / Structuring — Move mail and organize SharePoint permissions.',
      '04. Ongoing Administration — Handle user changes, shared mailboxes, and escalations.',
    ],
    seoTitle: 'Microsoft 365 Support & Administration | Anprish Technology',
    seoDescription:
      'Dedicated Microsoft 365 administration, Exchange Online, SharePoint, OneDrive setup, license optimization, and email migration services.',
    featured: true,
    active: true,
    sortOrder: 8,
    imageUrl: BRAND_IMAGES.enterpriseOffice,
  },
  {
    id: 'srv-cloud',
    slug: 'cloud-solutions',
    title: 'Cloud Solutions',
    category: 'Cloud & Microsoft',
    shortSummary:
      'Cloud architecture, AWS/Azure/GCP workload migration, cost governance, identity access, and automated cloud backups.',
    overview:
      'Moving workloads to the cloud without proper architecture often leads to unexpected billing spikes and misconfigured permissions. Anprish Technology designs pragmatic Cloud Solutions across AWS, Microsoft Azure, and Google Cloud—prioritizing reliability, cost clarity, and security.',
    problemsSolved: [
      'Aging on-premise servers creating single points of failure for remote staff',
      'Unpredictable cloud bills from oversized instances and orphaned storage',
      'Manual deployment workflows and lack of automated off-site snapshots',
      'Complex hybrid identity synchronization between office and cloud apps',
    ],
    keyFeatures: [
      'Cloud readiness assessment and phased workload migration',
      'Virtual machine, managed database, and object storage provisioning',
      'Cloud cost optimization, tagging, and budget alerting',
      'Automated snapshot policies and cross-region disaster recovery',
    ],
    businessBenefits: [
      'Reliable remote access to business applications from anywhere',
      'Transparent monthly cloud expenditure without wasted compute resources',
      'Scalable capacity aligned to seasonal or operational growth',
    ],
    approachSteps: [
      '01. Workload Evaluation — Identify applications suited for cloud vs. hybrid hosting.',
      '02. Architecture & Cost Modeling — Design resilient topology with budget guardrails.',
      '03. Staged Migration — Execute pilot testing and cutover with rollback safety.',
      '04. Managed Cloud Ops — Monitor availability, backups, and monthly cost efficiency.',
    ],
    seoTitle: 'Cloud Solutions & Migration Services | Anprish Technology',
    seoDescription:
      'Practical cloud migration, Azure and AWS infrastructure management, cost optimization, and automated cloud backup solutions.',
    featured: false,
    active: true,
    sortOrder: 9,
    imageUrl: BRAND_IMAGES.cloudNetwork,
  },
  {
    id: 'srv-web-dev',
    slug: 'website-development',
    title: 'Website Development',
    category: 'Development',
    shortSummary:
      'Fast, mobile-first business websites, e-commerce platforms, technical SEO architecture, and CMS-driven web portals.',
    overview:
      'Your website is often the first commercial touchpoint for prospective clients and partners. Anprish Technology engineers fast, secure, mobile-responsive corporate websites and e-commerce storefronts built on modern web standards—with clean SEO architecture and conversion-ready lead workflows.',
    problemsSolved: [
      'Outdated, slow websites that lose credibility on mobile devices',
      'Template sites with bloated plugins and recurring security vulnerabilities',
      'Contact forms that fail silently or lack CRM and email integration',
      'Poor search visibility due to missing semantic structure and metadata',
    ],
    keyFeatures: [
      'Custom corporate website design and responsive front-end engineering',
      'E-commerce storefront and payment gateway integration',
      'Technical SEO foundation, OpenGraph social cards, and performance tuning',
      'Admin CMS controls for updating pages, blogs, and case studies',
    ],
    businessBenefits: [
      'Stronger brand trust and higher inbound enquiry conversion rates',
      'Fast page load speeds across desktop and mobile networks',
      'Full ownership of clean, maintainable, scalable source code',
    ],
    approachSteps: [
      '01. Discovery & Information Architecture — Align pages and CTAs to buyer journeys.',
      '02. UI/UX & Component Engineering — Build responsive interfaces with clean brand systems.',
      '03. Backend, CMS & SEO Wiring — Connect forms, email notifications, and metadata.',
      '04. QA & Launch Readiness — Verify mobile layouts, SSL, speed, and analytics.',
    ],
    seoTitle: 'Commercial Website & E-Commerce Development | Anprish Technology',
    seoDescription:
      'Custom business website development, e-commerce platforms, technical SEO, and CMS portals built for performance and lead conversion.',
    featured: true,
    active: true,
    sortOrder: 10,
    imageUrl: BRAND_IMAGES.enterpriseOffice,
  },
  {
    id: 'srv-custom-software',
    slug: 'custom-software',
    title: 'Custom Software Development',
    category: 'Development',
    shortSummary:
      'Custom web applications, internal operations portals, database systems, API integrations, and workflow automation.',
    overview:
      'When off-the-shelf spreadsheets and disconnected tools bottleneck operations, purpose-built software creates measurable leverage. Anprish Technology builds custom web applications, role-based portals, API integrations, and database systems tailored to your business rules.',
    problemsSolved: [
      'Manual spreadsheet reconciliation across sales, inventory, and billing teams',
      'Disconnected SaaS tools requiring repetitive manual data entry',
      'Lack of role-based internal portals for staff, vendors, or clients',
      'Legacy desktop databases inaccessible to branch or field personnel',
    ],
    keyFeatures: [
      'Full-stack TypeScript / React / Node.js web application development',
      'Relational and cloud database modeling with strict access control',
      'REST/Webhook API integrations (ERP, CRM, WhatsApp, email, payments)',
      'Automated reporting, CSV/PDF exports, and approval workflows',
    ],
    businessBenefits: [
      'Eliminates repetitive manual work and reduces human data-entry errors',
      'Centralizes operational records in a single secure web interface',
      'Adapts to your exact business workflows rather than forcing workarounds',
    ],
    approachSteps: [
      '01. Process Mapping — Document current bottlenecks, user roles, and data entities.',
      '02. Architecture & Schema Design — Define secure APIs, database models, and UI flows.',
      '03. Iterative Delivery — Ship working modules in transparent weekly milestones.',
      '04. Deployment & Support — Train your team and provide ongoing maintenance.',
    ],
    seoTitle: 'Custom Software & Web Application Development | Anprish Technology',
    seoDescription:
      'Tailored web applications, database systems, API integrations, and business process automation engineered by Anprish Technology.',
    featured: false,
    active: true,
    sortOrder: 11,
    imageUrl: BRAND_IMAGES.teamCollab,
  },
  {
    id: 'srv-digital-marketing',
    slug: 'digital-marketing',
    title: 'Digital Marketing',
    category: 'Digital Growth',
    shortSummary:
      'Search engine optimization (SEO), Google Ads management, social media marketing, content strategy, and conversion optimization.',
    overview:
      'Great technology and services need consistent, qualified visibility to drive pipeline. Anprish Technology delivers transparent Digital Marketing services—combining technical and on-page SEO, targeted Google Ads campaigns, B2B/B2C social presence, and landing page optimization.',
    problemsSolved: [
      'Low organic search rankings for high-intent local and commercial keywords',
      'Ad budgets wasted on broad, irrelevant search clicks without conversion tracking',
      'Inconsistent social media messaging that fails to build buyer confidence',
      'Website traffic arriving without clear conversion paths or analytics',
    ],
    keyFeatures: [
      'Technical & local SEO audits, keyword strategy, and on-page optimization',
      'Google Search & Display Ads campaign architecture with conversion tracking',
      'LinkedIn, Instagram, and corporate social media management',
      'Content marketing and landing page conversion optimization',
    ],
    businessBenefits: [
      'Measurable inbound lead flow backed by real conversion tracking',
      'Lower customer acquisition cost through intent-driven search targeting',
      'Consistent brand authority across search engines and social channels',
    ],
    approachSteps: [
      '01. Channel & Funnel Audit — Analyze search visibility, competitors, and tracking gaps.',
      '02. Campaign & Content Blueprint — Prioritize high-intent commercial keywords and offers.',
      '03. Execution & Conversion Tracking — Launch optimized pages, ads, and content.',
      '04. Monthly Performance Reporting — Review qualified leads, CPL, and next optimizations.',
    ],
    seoTitle: 'SEO, Google Ads & Digital Marketing Services | Anprish Technology',
    seoDescription:
      'Data-driven SEO, Google Ads management, content marketing, and website conversion optimization for growing businesses.',
    featured: false,
    active: true,
    sortOrder: 12,
    imageUrl: BRAND_IMAGES.teamCollab,
  },
  {
    id: 'srv-it-amc',
    slug: 'it-amc-maintenance',
    title: 'IT AMC and Maintenance',
    category: 'Managed IT',
    shortSummary:
      'Comprehensive and non-comprehensive Annual Maintenance Contracts (AMC) for office desktops, servers, networks, and IT assets.',
    overview:
      'Annual Maintenance Contracts give businesses peace of mind with guaranteed preventive checkups and priority engineering support. Anprish Technology offers flexible IT AMC plans covering workstations, servers, printers, firewalls, and office networking across India.',
    problemsSolved: [
      'Unpredictable per-visit repair bills straining IT budgets',
      'Accumulated dust, thermal throttling, and neglected firmware updates',
      'Slow response during urgent workstation or network failures',
      'Lack of consolidated asset health and maintenance logs',
    ],
    keyFeatures: [
      'Scheduled preventive hardware and software health checkups',
      'Priority remote and on-site breakdown support under defined SLAs',
      'Comprehensive (parts-inclusive options) and non-comprehensive AMC plans',
      'OS optimization, antivirus updates, and asset lifecycle reporting',
    ],
    businessBenefits: [
      'Extended hardware lifespan and fewer sudden component failures',
      'Fixed annual budgeting with zero surprise diagnostic fees',
      'Single accountable engineering partner for your entire office IT stack',
    ],
    approachSteps: [
      '01. Asset Inventory Audit — Catalog every laptop, desktop, server, and network device.',
      '02. Baseline Tune-Up — Resolve pre-existing faults, clean hardware, and standardize OS.',
      '03. Preventive Visits & Remote Care — Execute scheduled maintenance and rapid ticket support.',
      '04. Annual Lifecycle Advisory — Recommend timely upgrades before aging assets fail.',
    ],
    seoTitle: 'Corporate IT AMC & Preventive Maintenance | Anprish Technology',
    seoDescription:
      'Reliable IT Annual Maintenance Contracts (AMC) for office computers, servers, networks, and peripherals across India.',
    featured: true,
    active: true,
    sortOrder: 13,
    imageUrl: BRAND_IMAGES.hero,
  },
];

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-multi-branch-network',
    slug: 'multi-branch-office-network-security',
    title: 'Multi-Floor Office Network & Firewall Modernization Blueprint',
    clientSector: 'Corporate & Professional Services',
    serviceCategory: 'Network and Infrastructure',
    summary:
      'Reference implementation architecture for segmenting corporate Wi-Fi, VoIP, and guest access across a multi-floor office with centralized firewall governance.',
    challenge:
      'Growing teams frequently outgrow consumer routers—suffering Wi-Fi drop-offs in meeting rooms, unsegmented guest access on corporate LANs, and unreliable remote VPN sessions.',
    solution:
      'Structured Cat6 cabling to a dressed core rack, managed PoE+ switching with dedicated VLANs (Corporate, Voice, Guest, Management), dual-WAN firewall failover, and ceiling-mounted business access points.',
    outcome:
      'Delivers deterministic LAN throughput, isolated guest traffic, automated ISP failover, and documented rack port mapping for rapid diagnostics.',
    deliverables: [
      'RF Coverage Heatmapping & Rack Design',
      'VLAN & Next-Gen Firewall Policy Setup',
      'Encrypted SSL/IPSec Remote VPN Access',
      'Labeled Patch Panel & Port Documentation',
    ],
    imageUrl: BRAND_IMAGES.cloudNetwork,
    featured: true,
    published: true,
  },
  {
    id: 'proj-m365-security-rollout',
    slug: 'microsoft-365-migration-security-baseline',
    title: 'Zero-Downtime Microsoft 365 & Endpoint Hardening Rollout',
    clientSector: 'SMEs & Consulting Firms',
    serviceCategory: 'Cloud & Cybersecurity',
    summary:
      'Standardized migration from fragmented POP/IMAP mail servers into governed Microsoft 365 tenants with SharePoint permissions and MFA enforcement.',
    challenge:
      'Organizations running legacy cPanel or local PST mail files face recurring sync corruption, zero centralized document control, and heightened phishing risk.',
    solution:
      'Staged mailbox migration, SPF/DKIM/DMARC DNS alignment, SharePoint departmental libraries, MFA enforcement, and centralized endpoint antivirus deployment.',
    outcome:
      'Unified corporate communication, secure external sharing rules, automated mailbox archiving, and simplified employee onboarding.',
    deliverables: [
      'Exchange Online Migration & DNS Authentication',
      'SharePoint & OneDrive Permission Matrix',
      'MFA & Conditional Access Baseline',
      'Endpoint Protection Policy Rollout',
    ],
    imageUrl: BRAND_IMAGES.enterpriseOffice,
    featured: true,
    published: true,
  },
  {
    id: 'proj-custom-ops-portal',
    slug: 'custom-operations-lead-portal',
    title: 'Custom Web Portal & Automated Business Lead Workflow',
    clientSector: 'B2B Services & Distribution',
    serviceCategory: 'Custom Software & Web',
    summary:
      'Full-stack corporate web platform integrated with role-based administrative management, structured enquiry capture, and automated email confirmations.',
    challenge:
      'Service businesses relying on static brochure sites lose enquiries in shared inboxes and lack structured tracking across quotes, client accounts, and billing.',
    solution:
      'Modern responsive web storefront paired with a cloud database backend, anti-bot form verification, transactional email triggers, and a role-based operations console.',
    outcome:
      'Single source of truth for inbound leads, instant customer acknowledgement, searchable client history, and clean CSV export for finance and management.',
    deliverables: [
      'Responsive Corporate Web Frontend & Technical SEO',
      'Role-Based Admin Operations Console',
      'Anti-Spam Lead Capture & Email Automation',
      'Structured Database & Audit Exports',
    ],
    imageUrl: BRAND_IMAGES.cybersecurity,
    featured: true,
    published: true,
  },
];

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-ransomware-checklist',
    slug: 'essential-cybersecurity-checklist-for-indian-smes',
    title: 'Essential Cybersecurity & Backup Checklist for Growing Businesses',
    category: 'Cybersecurity',
    excerpt:
      'Practical steps every SME leadership team should implement—from MFA and email DNS records to immutable 3-2-1 backups.',
    content: `Small and mid-sized businesses are increasingly targeted by automated phishing and credential-stuffing campaigns because attackers assume enterprise controls are absent. Fortunately, strong baseline security does not require an enterprise budget—it requires disciplined execution.\n\n1. Enforce Multi-Factor Authentication (MFA) Everywhere\nStart with Microsoft 365, Google Workspace, banking portals, and VPNs. Even if an employee password is exposed in a third-party breach, MFA blocks unauthorized sign-ins.\n\n2. Authenticate Your Domain Email (SPF, DKIM, DMARC)\nWithout properly published SPF, DKIM, and DMARC records, attackers can spoof your domain name to send fraudulent payment requests to clients or staff.\n\n3. Standardize Endpoint Protection & Patching\nUnmanaged personal antivirus tools leave blind spots. Centralized endpoint management ensures OS security updates and threat definitions stay current across every office and remote laptop.\n\n4. Implement a Tested 3-2-1 Backup Strategy\nMaintain three copies of critical data across two storage media, with at least one immutable off-site backup. Most importantly, perform scheduled test restores so you know recovery actually works before an incident occurs.`,
    author: 'Anprish Engineering Desk',
    readTime: '5 min read',
    publishedDate: '2026-11-18',
    coverImage: BRAND_IMAGES.cybersecurity,
    seoTitle: 'Essential Cybersecurity Checklist for Indian SMEs | Anprish Technology',
    seoDescription:
      'Actionable cybersecurity and backup checklist covering MFA, SPF/DKIM/DMARC, patch management, and ransomware resilience for growing businesses.',
    published: true,
  },
  {
    id: 'blog-amc-vs-breakfix',
    slug: 'managed-it-amc-vs-break-fix-support',
    title: 'Managed IT & AMC vs. Break-Fix Support: What Works Best for Your Office?',
    category: 'Managed IT',
    excerpt:
      'Understand the operational and financial trade-offs between calling technicians only when things break versus proactive IT maintenance.',
    content: `Many growing offices start with ad-hoc "break-fix" IT support—calling a local technician whenever a laptop crashes or Wi-Fi drops. While that feels inexpensive early on, hidden productivity losses mount quickly once a team grows past 10 to 15 workstations.\n\nThe Hidden Cost of Break-Fix\nWhen a technician is only paid when equipment fails, there is zero structural incentive to prevent failures. Unpatched systems, cluttered startup configurations, failing SSDs, and undocumented network cables lead to recurring emergencies during critical client deadlines.\n\nHow Proactive Managed IT & AMC Changes the Equation\nUnder a structured Managed IT or Annual Maintenance Contract (AMC), your IT partner conducts scheduled preventive health checks, automates security patching, monitors server storage, and maintains an accurate asset inventory.\n\nKey Questions Before Choosing a Plan\n• How many employees rely on uninterrupted cloud, ERP, or email access?\n• Do you have remote or hybrid staff requiring rapid encrypted remote assistance?\n• Are regular hardware audits and backup verification currently documented?\n\nIf downtime across even a few staff members costs more than a predictable monthly support retainer, transitioning to Managed IT or an office AMC quickly pays for itself.`,
    author: 'Anprish Operations Team',
    readTime: '4 min read',
    publishedDate: '2026-11-04',
    coverImage: BRAND_IMAGES.hero,
    seoTitle: 'Managed IT & AMC vs Break-Fix Support | Anprish Technology',
    seoDescription:
      'Compare reactive break-fix IT repairs with proactive Managed IT Services and Annual Maintenance Contracts for corporate offices.',
    published: true,
  },
  {
    id: 'blog-m365-governance',
    slug: 'organizing-sharepoint-and-onedrive-for-business-teams',
    title: 'Structuring Microsoft 365, SharePoint, and OneDrive for Clean Team Governance',
    category: 'Cloud & Microsoft',
    excerpt:
      'Avoid file sprawl and accidental external sharing by separating personal OneDrive storage from departmental SharePoint libraries.',
    content: `Organizations migrating to Microsoft 365 frequently upload their entire office file server into a single user's OneDrive folder. When that employee leaves or changes roles, sharing links break and permissions become tangled.\n\nOneDrive vs. SharePoint: The Clear Rule\n• Use OneDrive for individual working drafts and personal work documents.\n• Use SharePoint (and Microsoft Teams) for departmental, project, and company-wide files that must outlive individual team members.\n\nDesign Permissions Around Roles, Not Individuals\nCreate clean security groups (Finance, HR, Operations, Leadership) and assign permissions at the library level rather than customizing hundreds of individual sub-folders.\n\nProtect Offboarding & Compliance\nWith centralized Microsoft 365 administration, departing employee access can be revoked in minutes while transferring mailbox archives and OneDrive data cleanly to their manager.`,
    author: 'Anprish Cloud Practice',
    readTime: '4 min read',
    publishedDate: '2026-10-22',
    coverImage: BRAND_IMAGES.enterpriseOffice,
    seoTitle: 'Structuring Microsoft 365, SharePoint & OneDrive | Anprish Technology',
    seoDescription:
      'Best practices for structuring SharePoint libraries, OneDrive governance, and role-based permissions in Microsoft 365.',
    published: true,
  },
];

export const DEFAULT_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'What types of businesses does Anprish Technology support?',
    answer:
      'We support small and medium-sized businesses (SMEs), startups, corporate offices, professional service firms, and growing enterprises across India—with scalable remote delivery capabilities for international teams.',
    category: 'General',
    serviceSlug: '',
    published: true,
    sortOrder: 1,
  },
  {
    id: 'faq-2',
    question: 'Do you provide both remote IT support and on-site engineering visits?',
    answer:
      'Yes. Software, OS, Microsoft 365, email, and VPN issues are resolved rapidly via encrypted remote sessions, while hardware troubleshooting, office networking, cabling, and server rack work are handled by on-site engineers.',
    category: 'IT Support',
    serviceSlug: 'it-support',
    published: true,
    sortOrder: 2,
  },
  {
    id: 'faq-3',
    question: 'How does your IT AMC (Annual Maintenance Contract) work?',
    answer:
      'Our IT AMC begins with a complete asset inventory and baseline tune-up across your desktops, laptops, servers, and networking gear. We then perform scheduled preventive maintenance alongside priority remote and on-site breakdown support.',
    category: 'Managed IT',
    serviceSlug: 'it-amc-maintenance',
    published: true,
    sortOrder: 3,
  },
  {
    id: 'faq-4',
    question: 'Can you migrate our existing company emails to Microsoft 365 without losing data?',
    answer:
      'Yes. We execute staged, zero-data-loss migrations from cPanel/IMAP, Google Workspace, or legacy Exchange servers to Microsoft 365, including full SPF, DKIM, and DMARC DNS configuration.',
    category: 'Cloud & Microsoft',
    serviceSlug: 'microsoft-365',
    published: true,
    sortOrder: 4,
  },
  {
    id: 'faq-5',
    question: 'How do you protect business data during remote support or cybersecurity audits?',
    answer:
      'Every remote session requires explicit user consent and runs over encrypted channels. Our cybersecurity engagements follow least-privilege access principles, MFA enforcement, and documented configuration sign-offs.',
    category: 'Cybersecurity',
    serviceSlug: 'cybersecurity',
    published: true,
    sortOrder: 5,
  },
  {
    id: 'faq-6',
    question: 'Do you build custom business websites and internal web applications?',
    answer:
      'Yes. Beyond IT infrastructure, our engineering team develops fast corporate websites, e-commerce platforms, custom database web applications, API integrations, and SEO/digital growth programs.',
    category: 'Development',
    serviceSlug: 'website-development',
    published: true,
    sortOrder: 6,
  },
];

export const DEFAULT_MEDIA: MediaItem[] = [
  {
    id: 'media-hero',
    title: 'Operations & Server Corridor Hero',
    url: BRAND_IMAGES.hero,
    altText: 'Modern corporate IT operations desk and glass server corridor',
    category: 'Hero',
    publicVisible: true,
  },
  {
    id: 'media-og',
    title: 'Anprish OpenGraph Social Card',
    url: BRAND_IMAGES.ogCard,
    altText: 'Anprish Technology navy and electric blue geometric network backdrop',
    category: 'Brand',
    publicVisible: true,
  },
  {
    id: 'media-cyber',
    title: 'Cybersecurity Operations Desk',
    url: BRAND_IMAGES.cybersecurity,
    altText: 'Cybersecurity monitoring desk with network defense visualization',
    category: 'Services',
    publicVisible: true,
  },
  {
    id: 'media-network',
    title: 'Structured Server & Fiber Rack',
    url: BRAND_IMAGES.cloudNetwork,
    altText: 'Structured fiber cabling inside modern server rack',
    category: 'Infrastructure',
    publicVisible: true,
  },
  {
    id: 'media-office',
    title: 'Modern Corporate Workspace',
    url: BRAND_IMAGES.enterpriseOffice,
    altText: 'Clean corporate office workstations and video conference room',
    category: 'Projects',
    publicVisible: true,
  },
  {
    id: 'media-team',
    title: 'IT Engineering Collaboration',
    url: BRAND_IMAGES.teamCollab,
    altText: 'Indian IT engineers reviewing infrastructure diagrams together',
    category: 'About',
    publicVisible: true,
  },
];
