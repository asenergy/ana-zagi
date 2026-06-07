/**
 * Bundled legal content for A.N.A Zagi (CMMP).
 *
 * Source of truth: `CMMP Legal Documents.pdf` (repo root), effective 2 June 2026,
 * Nigeria (NDPR 2019 / NDPA 2023). Bundled in-app so the documents are available
 * offline and can gate first launch without a network round-trip.
 *
 * Bump LEGAL_VERSION whenever the documents change materially — the consent gate
 * re-prompts when the accepted version no longer matches (Privacy Policy §10 /
 * Terms §11).
 */

export const LEGAL_VERSION = '2026-06-02';
export const LEGAL_EFFECTIVE_DATE = '2 June 2026';
export const LEGAL_CONTACT = 'anazagi.investments@gmail.com';
export const LEGAL_COMPANY = 'A.N.A Zagi Investment and General Services Limited';

export type LegalSection = {
  heading: string;
  /** Each entry is a paragraph; lines starting with "• " render as bullets. */
  body: string[];
};

export type LegalDoc = {
  id: 'privacy' | 'terms' | 'data';
  /** Short label for the segmented tab. */
  tabLabel: string;
  title: string;
  effectiveDate: string;
  sections: LegalSection[];
};

const PRIVACY_POLICY: LegalDoc = {
  id: 'privacy',
  tabLabel: 'Privacy',
  title: 'Privacy Policy',
  effectiveDate: LEGAL_EFFECTIVE_DATE,
  sections: [
    {
      heading: '1. Who We Are',
      body: [
        `This Privacy Policy explains how ${LEGAL_COMPANY} ('we', 'us', or 'our') collects, uses, stores, and protects your personal information when you use the CMMP mobile and web application ('the Platform'). We are committed to protecting your privacy in accordance with the Nigeria Data Protection Regulation (NDPR) 2019 and the Nigeria Data Protection Act (NDPA) 2023.`,
        `• Company Name: ${LEGAL_COMPANY}`,
        '• Platform Name: CMMP (Construction Project Monitoring & Management Platform)',
        '• Country: Nigeria',
        `• Data Controller: ${LEGAL_COMPANY}`,
        `• Contact Email: ${LEGAL_CONTACT}`,
      ],
    },
    {
      heading: '2. Information We Collect',
      body: [
        '2.1 Information You Provide Directly',
        '• Full name and email address (account registration)',
        '• Phone number (optional, for notifications)',
        '• Professional details: company name, contractor registration number (if applicable)',
        '• Project data: titles, descriptions, progress updates, and associated files',
        '• Photos and videos uploaded to project updates',
        '• Messages sent through the in-app project chat',
        '• Cost estimation inputs (house type, floor area, state)',
        '2.2 Information Collected Automatically',
        '• Device type, operating system, and app version',
        '• IP address and approximate location (city-level, if permitted)',
        '• Usage data: features accessed, session duration, error logs',
        '• Push notification tokens (for sending project alerts)',
        '2.3 Information We Do NOT Collect',
        '• Payment card details (handled directly by Paystack; we receive only transaction confirmations)',
        '• Biometric data',
        '• Government-issued ID numbers',
      ],
    },
    {
      heading: '3. How We Use Your Information',
      body: [
        'We process your personal data only for lawful, specific purposes:',
        '• Create and manage your account — name, email, phone (contract performance)',
        '• Deliver platform features (chat, updates, dashboard) — project data, messages, uploads (contract performance)',
        '• Send project notifications and alerts — email, push token (legitimate interest)',
        '• Process subscription payments — email passed to Paystack (contract performance)',
        '• Improve platform performance — usage logs, error data (legitimate interest)',
        '• Comply with legal obligations — any relevant data (legal obligation)',
        '• Respond to support requests — name, email, issue details (legitimate interest)',
        'We do not sell, rent, or trade your personal data to third parties for marketing purposes under any circumstances.',
      ],
    },
    {
      heading: '4. How We Store and Protect Your Data',
      body: [
        '• All data is stored on secure cloud servers (AWS or equivalent) with physical and logical access controls',
        '• Data in transit is encrypted using TLS 1.2 or higher',
        '• Data at rest is encrypted using AES-256',
        '• Access to user data is restricted to authorised personnel only, on a need-to-know basis',
        '• We conduct regular security reviews and vulnerability assessments',
        '• In the event of a data breach affecting your rights, we will notify you and the Nigeria Data Protection Commission (NDPC) within 72 hours',
      ],
    },
    {
      heading: '5. Data Retention',
      body: [
        'We retain your personal data for as long as your account is active or as required to provide services. Specifically:',
        '• Account data — retained for the life of the account + 12 months after deletion request',
        '• Project data — retained for 24 months after project completion, then archived or deleted',
        '• Chat messages — retained for 12 months, then permanently deleted',
        '• Usage logs — retained for 6 months, then aggregated and anonymized',
        '• Payment records — retained for 7 years (legal/tax obligation)',
        'When you delete your account, we will remove your personal data within 30 days, except where retention is required by law.',
      ],
    },
    {
      heading: '6. Sharing Your Information',
      body: [
        'We may share your data only in the following limited circumstances:',
        'Service providers — we use trusted third-party providers to operate the platform. Each is bound by data processing agreements:',
        '• Paystack — payment processing (Paystack Privacy Policy applies)',
        '• Cloudinary or AWS S3 — media file storage and delivery',
        '• Firebase (Google) — push notification delivery',
        '• DigitalOcean / AWS — cloud hosting infrastructure',
        'Legal obligations — we may disclose data when required by a Nigerian court order, law enforcement request, or applicable law.',
        'Business transfers — in the event of a merger, acquisition, or sale of assets, user data may be transferred. You will be notified via email before such a transfer occurs and given the option to delete your account.',
      ],
    },
    {
      heading: '7. Your Rights Under the NDPR and NDPA',
      body: [
        'As a data subject, you have the following rights:',
        '• Right to access — request a copy of the personal data we hold about you',
        '• Right to rectification — request correction of inaccurate or incomplete data',
        "• Right to erasure — request deletion of your data ('right to be forgotten')",
        '• Right to data portability — receive your data in a machine-readable format',
        '• Right to object — object to processing based on legitimate interest',
        '• Right to withdraw consent — where processing is based on consent, you may withdraw at any time',
        '• Right to complain — lodge a complaint with the Nigeria Data Protection Commission (NDPC)',
        `To exercise any of these rights, contact us at: ${LEGAL_CONTACT}. We will respond within 30 days.`,
      ],
    },
    {
      heading: '8. Cookies and Tracking',
      body: [
        'The CMMP mobile application does not use browser cookies. The web version uses only essential session cookies required for authentication and security. We do not use advertising or tracking cookies.',
      ],
    },
    {
      heading: "9. Children's Privacy",
      body: [
        'CMMP is not intended for users under the age of 16. We do not knowingly collect personal data from minors. If we become aware that a user is under 16, we will immediately delete their account and associated data.',
      ],
    },
    {
      heading: '10. Changes to This Privacy Policy',
      body: [
        'We may update this Privacy Policy from time to time. Where changes are material, we will notify you by email and through an in-app notice at least 14 days before the changes take effect. Your continued use of the Platform after the effective date constitutes acceptance of the updated policy.',
      ],
    },
    {
      heading: '11. Contact Us',
      body: [
        'For any privacy-related queries or to exercise your rights:',
        `• Email: ${LEGAL_CONTACT}`,
        `• Company: ${LEGAL_COMPANY}`,
        '• Address: Nigeria',
        '• Regulator: Nigeria Data Protection Commission (NDPC) — ndpc.gov.ng',
      ],
    },
  ],
};

const TERMS_OF_SERVICE: LegalDoc = {
  id: 'terms',
  tabLabel: 'Terms',
  title: 'Terms of Service',
  effectiveDate: LEGAL_EFFECTIVE_DATE,
  sections: [
    {
      heading: '1. Acceptance of Terms',
      body: [
        `By downloading, installing, or using the CMMP application, you agree to be bound by these Terms of Service ('Terms'). If you do not agree, you must not use the Platform. These Terms constitute a legally binding agreement between you and ${LEGAL_COMPANY}. You must be at least 18 years old and legally capable of entering contracts under Nigerian law to use the Platform.`,
      ],
    },
    {
      heading: '2. The Platform',
      body: [
        'CMMP is a construction project monitoring and management platform that enables contractors, clients, and project stakeholders to communicate, document, and track construction projects. The Platform includes:',
        '• Project creation and management tools',
        '• Site update posting (text, images, video)',
        '• In-app project chat',
        '• Material and labour cost estimation tools',
        '• Subscription-based access management',
      ],
    },
    {
      heading: '3. User Accounts',
      body: [
        '3.1 Registration — You must provide accurate, current, and complete information when creating an account. You are responsible for maintaining the confidentiality of your login credentials and for all activity that occurs under your account.',
        '3.2 Account Types',
        '• Contractor — primary paying user. Can create projects, post updates, invite clients, and use the cost calculator.',
        '• Client — invited user. Can view project updates, communicate via project chat, and track progress.',
        '• Admin — platform operator (A.N.A Zagi staff). Manages the platform and user accounts.',
        `3.3 Account Security — You must immediately notify us at ${LEGAL_CONTACT} if you become aware of any unauthorised access to your account. We are not liable for any loss arising from your failure to keep credentials secure.`,
      ],
    },
    {
      heading: '4. Subscriptions and Payments',
      body: [
        '4.1 Subscription Plans — Access to paid features requires an active subscription. Pricing and features for each tier are as published on the Platform at the time of subscription.',
        '4.2 Billing',
        '• Subscriptions are billed monthly in advance',
        "• Payment is processed through Paystack. By subscribing, you agree to Paystack's terms",
        '• All prices are in Nigerian Naira (NGN) and inclusive of applicable taxes',
        '• Failed payments will result in a 7-day grace period before suspension of paid features',
        '4.3 Cancellations and Refunds',
        '• You may cancel your subscription at any time through your account settings',
        '• Upon cancellation, your subscription remains active until the end of the current billing period',
        '• No refunds are issued for partial months, except where required by law',
        '• Refunds for billing errors will be processed within 14 business days',
      ],
    },
    {
      heading: '5. User Conduct',
      body: [
        'You agree not to use the Platform to:',
        '• Upload or share false, misleading, or fabricated project information',
        '• Harass, intimidate, or threaten other users',
        '• Upload content that is defamatory, obscene, or unlawful',
        '• Impersonate any person or entity',
        '• Attempt to gain unauthorised access to any part of the Platform',
        '• Use automated bots or scrapers to extract data from the Platform',
        '• Upload malware, viruses, or any malicious code',
        '• Violate any applicable Nigerian or international law',
        'Violation of these rules may result in immediate suspension or permanent termination of your account without refund.',
      ],
    },
    {
      heading: '6. Intellectual Property',
      body: [
        `6.1 Our Property — The Platform, including its design, code, trademarks, logos, and content created by A.N.A Zagi, is owned by ${LEGAL_COMPANY} and protected by Nigerian and international intellectual property laws. You may not copy, modify, or distribute any part of the Platform without our prior written consent.`,
        '6.2 Your Content — You retain ownership of all content you upload to the Platform (photos, updates, messages). By uploading content, you grant us a limited, non-exclusive, royalty-free licence to store, display, and transmit that content solely for the purpose of providing the Platform services to you. We do not claim ownership of your project data.',
      ],
    },
    {
      heading: '7. Limitation of Liability',
      body: [
        'To the maximum extent permitted by Nigerian law:',
        '• A.N.A Zagi is not liable for any indirect, incidental, or consequential losses arising from your use of the Platform',
        '• We do not guarantee that the Platform will be uninterrupted, error-free, or secure at all times',
        '• Our total liability to you for any claim arising from these Terms shall not exceed the subscription fees you paid in the 3 months preceding the claim',
        '• We are not responsible for the accuracy of contractor-provided project updates or cost estimates generated by the calculator',
      ],
    },
    {
      heading: '8. Indemnity',
      body: [
        'You agree to indemnify and hold harmless A.N.A Zagi, its directors, employees, and agents from any claims, damages, or expenses (including legal fees) arising from your breach of these Terms, your use of the Platform, or your violation of any third-party rights.',
      ],
    },
    {
      heading: '9. Termination',
      body: [
        'We reserve the right to suspend or terminate your account at any time if you violate these Terms. You may terminate your account at any time through account settings or by contacting us. Upon termination, your access to paid features will cease and your data will be handled as described in the Privacy Policy.',
      ],
    },
    {
      heading: '10. Disputes and Governing Law',
      body: [
        '• These Terms are governed by the laws of the Federal Republic of Nigeria',
        '• Any disputes shall first be resolved through good-faith negotiation between the parties',
        '• If unresolved within 30 days, disputes shall be submitted to arbitration under the Arbitration and Conciliation Act (Cap A18, LFN 2004)',
        '• The seat of arbitration shall be Lagos, Nigeria',
      ],
    },
    {
      heading: '11. Changes to These Terms',
      body: [
        'We may modify these Terms at any time. We will notify you of material changes at least 14 days in advance via email and in-app notification. Continued use of the Platform after the effective date of changes constitutes acceptance.',
      ],
    },
    {
      heading: '12. Contact',
      body: [
        `• Email: ${LEGAL_CONTACT}`,
        `• Company: ${LEGAL_COMPANY}`,
        '• Address: Nigeria',
      ],
    },
  ],
};

const DATA_POLICY: LegalDoc = {
  id: 'data',
  tabLabel: 'Data',
  title: 'Data Policy',
  effectiveDate: LEGAL_EFFECTIVE_DATE,
  sections: [
    {
      heading: 'Overview',
      body: [
        `This Data Policy supplements our Privacy Policy and provides a more detailed technical and operational description of how ${LEGAL_COMPANY} handles data within the CMMP platform. It is intended for transparency with users, partners, and enterprise clients.`,
      ],
    },
    {
      heading: '1. Data Classification',
      body: [
        'All data processed by CMMP is classified into the following categories:',
        '• Personal Data — data that identifies or can identify an individual (name, email, phone number)',
        '• Project Data — data generated in the course of using CMMP features (updates, messages, photos, videos)',
        '• Financial Data — payment and subscription records (transaction IDs, billing dates)',
        '• Usage Data — anonymized platform interaction data (session logs, feature usage counts)',
        '• System Data — technical operational data (error logs, server performance)',
      ],
    },
    {
      heading: '2. Data Processing Principles',
      body: [
        'All data processing at A.N.A Zagi is governed by the following NDPR-aligned principles:',
        '• Lawfulness, fairness, and transparency — we process data only with a lawful basis and are transparent about how it is used',
        '• Purpose limitation — data is collected for specified, explicit, and legitimate purposes and not processed further in ways incompatible with those purposes',
        '• Data minimisation — we collect only the data that is necessary for the purpose',
        '• Accuracy — we take reasonable steps to keep personal data accurate and up to date',
        '• Storage limitation — data is not kept longer than necessary (see retention schedule in Privacy Policy)',
        '• Integrity and confidentiality — data is processed with appropriate security measures',
        '• Accountability — A.N.A Zagi is responsible for and can demonstrate compliance with these principles',
      ],
    },
    {
      heading: '3. Data Flows',
      body: [
        '3.1 Data Inputs',
        '• User-submitted data: entered directly by users during registration and platform use',
        '• System-generated data: automatically created by platform operations (logs, timestamps)',
        '• Third-party data: received from Paystack upon payment confirmation (no card data transmitted to us)',
        '3.2 Data Storage Locations',
        '• User account data — primary database (PostgreSQL on cloud server; Nigeria region preferred, otherwise EU-GDPR compliant region)',
        '• Media files (photos/video) — Cloudinary CDN or AWS S3 (encrypted at rest)',
        '• Chat messages — primary database with 12-month rolling retention',
        '• Session tokens — Redis in-memory cache (not persisted to disk)',
        '• Backups — encrypted daily snapshots retained for 30 days',
        '3.3 Data in Transit',
        '• All API communications use HTTPS (TLS 1.2+)',
        '• Mobile app to server communications are certificate-pinned to prevent man-in-the-middle attacks',
        '• Socket.io connections (real-time chat) use WSS (WebSocket Secure)',
      ],
    },
    {
      heading: '4. Access Controls',
      body: [
        '• Admin — full platform access, restricted to named A.N.A Zagi staff; access is logged and audited',
        '• Contractor — access to own projects and projects they are members of only',
        '• Client — read-only access to projects they have been explicitly invited to',
        '• Cross-project access — strictly forbidden; users cannot access data from projects they are not members of',
        '• Database access — direct database access is restricted to 2 named engineers; all queries logged',
      ],
    },
    {
      heading: '5. Third-Party Sub-processors',
      body: [
        'We use the following sub-processors to deliver our services. Each has been assessed for data protection compliance:',
        '• Paystack — payment processing (email address, subscription amount)',
        '• Cloudinary / S3 — media storage and CDN (project images and videos)',
        '• Firebase (FCM) — push notifications (device push tokens, notification content)',
        '• DigitalOcean / AWS — cloud hosting infrastructure (all platform data, encrypted)',
        '• Google Analytics — anonymized usage analytics (anonymized, aggregated usage data only)',
        'We will update this list whenever a new sub-processor is added and will notify affected users.',
      ],
    },
    {
      heading: '6. Security Measures',
      body: [
        '6.1 Technical Measures',
        '• AES-256 encryption at rest for all stored personal data',
        '• TLS 1.2+ encryption for all data in transit',
        '• Certificate pinning on mobile applications',
        '• Bcrypt password hashing (minimum 12 rounds)',
        '• JWT tokens with 24-hour expiry and secure refresh flow',
        '• Input validation and parameterised queries to prevent SQL injection',
        '• Rate limiting on all authentication endpoints',
        '6.2 Organisational Measures',
        '• Access to personal data is granted on a need-to-know basis only',
        '• All staff with data access receive data protection training annually',
        '• A named Data Protection Officer (DPO) is responsible for NDPR compliance',
        '• Vendor contracts include data processing agreements (DPAs)',
        '• Annual penetration testing and quarterly vulnerability scans',
      ],
    },
    {
      heading: '7. Incident Response',
      body: [
        'In the event of a data breach:',
        '• Incident is escalated to the DPO and engineering lead within 1 hour of discovery',
        '• Impact assessment completed within 24 hours',
        '• NDPC notified within 72 hours if the breach poses a risk to individuals',
        '• Affected users notified by email within 72 hours, including: nature of breach, data affected, and steps taken',
        '• Full incident report completed within 14 days',
        '• Corrective measures implemented and documented',
      ],
    },
    {
      heading: '8. Cross-Border Data Transfers',
      body: [
        'Where data is processed or stored outside Nigeria (e.g., on AWS EU servers), we ensure:',
        '• Transfers are only to countries with adequate data protection levels, or',
        '• Appropriate safeguards are in place (Standard Contractual Clauses or equivalent), and',
        '• Such transfers are disclosed in this policy and in our sub-processor list',
      ],
    },
    {
      heading: '9. Data Subject Request Process',
      body: [
        `Users may submit data requests (access, deletion, portability, correction) to ${LEGAL_CONTACT}. Our process:`,
        '• Step 1: Request received — we acknowledge receipt within 2 business days',
        '• Step 2: Identity verification — we verify your identity to prevent unauthorised requests',
        '• Step 3: Processing — request is processed within 30 days (extendable to 60 days for complex requests with notice)',
        '• Step 4: Response — we fulfil the request or explain any lawful reason we cannot',
        '• Step 5: Record — all requests are logged for compliance purposes',
      ],
    },
    {
      heading: '10. Data Policy Review',
      body: [
        'This Data Policy is reviewed:',
        '• Annually as standard',
        '• Following any significant change to our data processing activities',
        '• Following any security incident',
        '• Upon changes to applicable Nigerian data protection law',
        'The current version of this Data Policy is always available within the CMMP application and at our public website.',
      ],
    },
  ],
};

export const LEGAL_DOCS: LegalDoc[] = [PRIVACY_POLICY, TERMS_OF_SERVICE, DATA_POLICY];
