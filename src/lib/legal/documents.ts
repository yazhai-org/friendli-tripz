export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
}

export interface LegalDocumentDefinition {
  key: string;
  title: string;
  slug: string;
  description: string;
  version: string;
  effectiveDate: string;
  lastUpdated: string;
  isMandatory: boolean;
  reviewStatus: 'Draft – legal review required' | 'Reviewed' | 'Approved';
  relatedSlugs: string[];
  sections: LegalSection[];
}

export const BUSINESS_LEGAL_CONTACT = {
  brand: 'FriendliTripz',
  proprietorPlaceholder: '[INSERT FULL LEGAL NAME AS PER PAN]',
  legalStructure: 'Sole proprietorship (registration not yet completed)',
  email: 'friendlitripz@gmail.com',
  phone: '8925624911',
  address: '24, Anna Nagar, 60 Velampalayam (Post), Modakkurichi (Taluk), Erode, Tamil Nadu, India',
  grievanceOfficerStatus: 'Grievance Officer details pending appointment',
};

export const LEGAL_DOCUMENTS: LegalDocumentDefinition[] = [
  {
    key: 'privacy-policy',
    title: 'Privacy Policy',
    slug: '/privacy-policy',
    description: 'How FriendliTripz collects, uses, shares, retains, and protects personal data for enquiries, bookings, and travel assistance.',
    version: '1.0 (Draft)',
    effectiveDate: '[DD MONTH YYYY]',
    lastUpdated: '03 December 2026',
    isMandatory: true,
    reviewStatus: 'Draft – legal review required',
    relatedSlugs: ['/terms-and-conditions', '/cookie-policy', '/grievance-policy'],
    sections: [
      {
        id: 'who-we-are',
        heading: '1. Who we are',
        paragraphs: [
          'FriendliTripz is a travel booking facilitation and customer-support brand operated by [PROPRIETOR FULL LEGAL NAME], sole proprietor, at 24, Anna Nagar, 60 Velampalayam (Post), Modakkurichi (Taluk), Erode, Tamil Nadu, India.',
          'Contact: friendlitripz@gmail.com | 8925624911. Grievance Officer: [NAME, DESIGNATION, EMAIL, PHONE — COMPLETE BEFORE GO-LIVE].',
        ],
      },
      {
        id: 'information-we-collect',
        heading: '2. Information we collect',
        paragraphs: [
          'Depending on the service requested, we may collect name, phone number, email, billing/contact address, passenger names and ages where required, travel dates and routes, hotel preferences, booking references/PNR, identity/document details only where strictly required by the supplier or law, payment status and transaction reference (not card PIN, CVV or OTP), communications, support requests, accessibility/assistance requests voluntarily provided, and technical data such as IP address, device/browser details, cookies and security logs.',
        ],
      },
      {
        id: 'purposes-and-lawful-basis',
        heading: '3. Purposes and lawful basis',
        paragraphs: [
          'We use information to respond to enquiries, obtain quotes, make and manage bookings, issue confirmations, communicate schedule or supplier changes, collect and reconcile payments, process cancellations/refunds, prevent fraud, provide customer support and safety check-ins requested by you, meet legal/accounting obligations, improve security and respond to lawful requests.',
          'Optional marketing, optional location tracking and optional saved preferences are used only after a separate affirmative choice where required.',
        ],
      },
      {
        id: 'supplier-and-service-provider-sharing',
        heading: '4. Supplier and service-provider sharing',
        paragraphs: [
          'We share only information reasonably needed to fulfil the requested service with the relevant bus operator, hotel/property, authorised rail booking provider/IRCTC channel, B2B inventory platform, payment gateway/bank, technology/hosting provider, messaging provider, accountant/auditor, insurer if selected, or competent authority where legally required.',
          'The supplier may process information under its own privacy notice. We do not authorise suppliers to use booking data for unrelated marketing unless you separately consent or the supplier has another lawful basis.',
        ],
      },
      {
        id: 'payments',
        heading: '5. Payments',
        paragraphs: [
          'Payments are processed through [PAYMENT GATEWAY / BANK / APPROVED METHOD]. FriendliTripz may receive transaction status, amount, payer reference and settlement/refund status. We do not request or store your card PIN, CVV, UPI PIN, net-banking password or OTP. Never share these credentials with anyone claiming to be FriendliTripz.',
        ],
      },
      {
        id: 'retention',
        heading: '6. Retention',
        paragraphs: [
          'We retain booking, invoice, accounting, complaint and consent records for [RETENTION PERIOD] or longer where tax, consumer, limitation, audit or other law requires. Enquiry data not converted into a booking is deleted or anonymised after [PERIOD], unless a dispute or legal requirement requires retention. Set a documented deletion schedule before launch.',
        ],
      },
      {
        id: 'security-and-incidents',
        heading: '7. Security and incidents',
        paragraphs: [
          'We use access controls, least-privilege permissions, encryption in transit where supported, secure payment providers, backups, audit logs and staff/partner confidentiality obligations. No internet transmission is guaranteed to be completely secure. If a personal-data breach occurs, we will assess it and provide notices to affected individuals and authorities as required by applicable law.',
        ],
      },
      {
        id: 'your-choices-and-rights',
        heading: '8. Your choices and rights',
        paragraphs: [
          'You may request access to, correction of, updating or deletion of personal data, withdraw consent for optional processing, opt out of promotional messages, and raise a grievance using the contact details above, subject to legal retention and other applicable limits. We will verify identity proportionately before acting.',
        ],
      },
      {
        id: 'children-and-third-party-passengers',
        heading: '9. Children and third-party passengers',
        paragraphs: [
          'Bookings for minors must be made by a parent/guardian or a person legally authorised to act for them. A person booking for another passenger confirms that they have authority to provide the passenger’s information and have informed that passenger of this notice. Do not submit another person’s identity documents unless required for the booking and authorised.',
        ],
      },
      {
        id: 'cookies-and-analytics',
        heading: '10. Cookies and analytics',
        paragraphs: [
          'We may use essential cookies for login, security and booking functionality and, if enabled, optional analytics/advertising cookies. Provide a cookie banner/preferences control before activating non-essential cookies where consent is required. Cookie vendors and actual cookie names: [INSERT AFTER TECHNICAL AUDIT].',
        ],
      },
      {
        id: 'cross-border-processing',
        heading: '11. Cross-border processing',
        paragraphs: [
          'Some cloud, email, analytics or supplier systems may process data outside India. Before enabling such vendors, document their locations, safeguards, contractual terms and any restrictions under applicable Indian law.',
        ],
      },
      {
        id: 'changes-and-contact',
        heading: '12. Changes and contact',
        paragraphs: [
          'We may update this notice to reflect changes in services or law. The updated version and effective date will be posted here. Contact: friendlitripz@gmail.com / 8925624911. Grievance Officer details: [COMPLETE].',
        ],
      },
    ],
  },
  {
    key: 'terms-and-conditions',
    title: 'Terms & Conditions / User Agreement',
    slug: '/terms-and-conditions',
    description: 'Master user agreement governing FriendliTripz website use, booking facilitation, payments, cancellations, and dispute resolution.',
    version: '1.0 (Draft)',
    effectiveDate: '[DD MONTH YYYY]',
    lastUpdated: '03 December 2026',
    isMandatory: true,
    reviewStatus: 'Draft – legal review required',
    relatedSlugs: ['/privacy-policy', '/cancellation-refund', '/payment-policy', '/booking-disclaimer'],
    sections: [
      {
        id: 'contracting-party',
        heading: '1. Contracting party and acceptance',
        paragraphs: [
          'These terms govern use of FriendliTripz websites, forms, support channels and booking facilitation services. The contracting provider is [PROPRIETOR FULL LEGAL NAME], sole proprietor trading as FriendliTripz (“FriendliTripz”, “we”, “us”). By submitting an enquiry, requesting a booking or making payment after being shown these terms, you agree to them. A booking made for another traveller must be communicated to that traveller.',
        ],
      },
      {
        id: 'our-role',
        heading: '2. Our role',
        paragraphs: [
          'FriendliTripz acts as a disclosed booking agent/facilitator. We help search, quote, reserve and coordinate travel services from independent suppliers and third-party booking platforms. Unless a written booking document expressly states otherwise, we do not own or operate buses, trains, hotels or other transport/accommodation facilities. The underlying travel or stay contract is also subject to the named supplier’s conditions.',
        ],
      },
      {
        id: 'services-and-availability',
        heading: '3. Services and availability',
        paragraphs: [
          'Displayed schedules, fares, rooms, seat/berth status and amenities are subject to live supplier inventory and final supplier confirmation. An enquiry, quote, payment initiation, screenshot or provisional reference is not a confirmed booking. A booking is confirmed only when FriendliTripz issues a confirmation containing a valid supplier/booking reference or expressly states confirmation in writing.',
        ],
      },
      {
        id: 'prices-fees-and-taxes',
        heading: '4. Prices, fees and taxes',
        paragraphs: [
          'Before payment, we will disclose the supplier price, FriendliTripz service/convenience fee, payment or platform charges if any, applicable taxes and total payable amount. Quotes are valid until [QUOTE VALIDITY] unless otherwise stated. No tax amount will be described as GST collected by FriendliTripz unless legally registered and authorised to collect it. Supplier taxes may be included in the supplier price.',
        ],
      },
      {
        id: 'payment-and-settlement',
        heading: '5. Payment and settlement',
        paragraphs: [
          'The customer pays through the payment methods displayed at checkout or in an official invoice/payment link. FriendliTripz receives payment for the booking facilitation transaction and settles the supplier through the approved contractual/payment arrangement. Pay only to the verified business account/payment link shown on FriendliTripz’s official channel. Never pay an employee’s or individual’s personal account. Booking may remain pending until payment and supplier confirmation are both verified.',
        ],
      },
      {
        id: 'booking-details-and-duties',
        heading: '6. Booking details and customer duties',
        paragraphs: [
          'You must provide accurate passenger names, contact details, travel dates, route, hotel occupancy and other required details. Review every confirmation immediately. Notify us promptly of errors. You are responsible for valid identity, permits, visas, health requirements, check-in/boarding times, baggage limits and supplier rules applicable to your trip.',
        ],
      },
      {
        id: 'cancellation-changes-refunds',
        heading: '7. Cancellation, changes and refunds',
        paragraphs: [
          'Cancellation and amendment rights depend on the supplier’s rules disclosed before purchase and applicable law. FriendliTripz will receive and manage the customer’s cancellation/refund request, communicate with the supplier, calculate any disclosed permitted deductions, and process the amount due through the original payment route where practicable. We will not retain amounts that are legally refundable. See the separate Cancellation & Refund Policy and the specific booking voucher.',
        ],
      },
      {
        id: 'supplier-and-friendlitripz-responsibility',
        heading: '8. Supplier service responsibility and FriendliTripz responsibility',
        paragraphs: [
          'The supplier is responsible for operating the transport or providing the accommodation, subject to law and its contract. FriendliTripz remains responsible for its own representations, booking errors, payment handling, failure to pass on correct information, customer communications, refund processing obligations and other duties imposed by law. Nothing here excludes liability that cannot lawfully be excluded.',
        ],
      },
      {
        id: 'conduct-and-prohibited-use',
        heading: '9. Conduct and prohibited use',
        paragraphs: [
          'You must not submit false identity or payment details, misuse another person’s account, attempt unauthorised access, resell tickets where prohibited, harass staff/suppliers, use the platform for fraud, or interfere with system security. We may suspend access where reasonably necessary for security, legal compliance or investigation, while preserving applicable consumer rights.',
        ],
      },
      {
        id: 'force-majeure',
        heading: '10. Force majeure and disruptions',
        paragraphs: [
          'Events outside reasonable control may affect travel, including severe weather, natural disasters, public emergencies, strikes, government restrictions, infrastructure failures or supplier shutdowns. We will communicate material updates and facilitate available alternatives or refunds under supplier rules and applicable law. Force majeure does not automatically extinguish statutory refund or consumer rights.',
        ],
      },
      {
        id: 'intellectual-property',
        heading: '11. Intellectual property and website use',
        paragraphs: [
          'FriendliTripz names, original content, logos and website materials are protected to the extent permitted by law. Supplier names, logos, photographs and descriptions remain owned by their respective rights holders and are used only with permission or lawful authority.',
        ],
      },
      {
        id: 'complaints-governing-law',
        heading: '12. Complaints, governing law and disputes',
        paragraphs: [
          'Contact friendlitripz@gmail.com or 8925624911. Grievance Officer: [APPOINTED NAME/DESIGNATION/CONTACT]. Complaints will be acknowledged within 48 hours and addressed within one month where the Consumer Protection (E-Commerce) Rules, 2020 apply. Indian law governs. Courts/consumer commissions having jurisdiction under applicable law may hear disputes; this clause does not remove any consumer’s statutory right to approach a competent forum.',
        ],
      },
      {
        id: 'changes-and-severability',
        heading: '13. Changes and severability',
        paragraphs: [
          'We may revise these terms prospectively by posting a new version and effective date. Booking-specific terms already accepted will not be changed retrospectively to remove accrued rights. If any provision is invalid, the remaining provisions continue to the extent lawful.',
        ],
      },
    ],
  },
  {
    key: 'cancellation-refund',
    title: 'Cancellation & Refund Policy',
    slug: '/cancellation-refund',
    description: 'Transparent cancellation rules, refund calculation formula, supplier failure handling, and refund status tracking.',
    version: '1.0 (Draft)',
    effectiveDate: '[DD MONTH YYYY]',
    lastUpdated: '03 December 2026',
    isMandatory: true,
    reviewStatus: 'Draft – legal review required',
    relatedSlugs: ['/terms-and-conditions', '/payment-policy', '/grievance-policy'],
    sections: [
      {
        id: 'before-booking',
        heading: '1. Before booking',
        paragraphs: [
          'Every quote/checkout must show: supplier name; cancellation deadline; supplier cancellation fee or percentage; FriendliTripz fee and whether it is refundable; taxes/other deductions; no-show rule; amendment rule; refund method; and any supplier-specific exception. If the supplier has not provided a reliable rule, do not promise a fixed refund.',
        ],
      },
      {
        id: 'customer-cancellation',
        heading: '2. Customer cancellation',
        paragraphs: [
          'Submit a cancellation request to friendlitripz@gmail.com or 8925624911 and provide the booking reference, passenger/guest name and reason. The effective cancellation time is when the request is received by FriendliTripz, subject to supplier cut-off rules and the booking terms. We will promptly transmit the request and confirm the supplier’s cancellation status.',
        ],
      },
      {
        id: 'refund-calculation',
        heading: '3. Refund calculation',
        paragraphs: [
          'Refund due = amount actually paid − disclosed supplier cancellation charges − disclosed and lawful non-refundable third-party charges actually incurred − disclosed FriendliTripz fee only where lawful, clearly agreed and genuinely earned.',
          'No deduction may be invented after booking or used to defeat mandatory consumer rights. Where the supplier refunds the full amount, FriendliTripz will pass on the full amount due, less only lawful and pre-disclosed fees.',
        ],
      },
      {
        id: 'refund-responsibility-and-timelines',
        heading: '4. Refund responsibility and timelines',
        paragraphs: [
          'FriendliTripz is the customer’s refund contact and will process the approved refund to the original payment method where supported. We will initiate the refund within [X] business days after the refund amount is verified and funds are available/settled, and provide a transaction reference. The bank, card issuer, UPI provider or payment gateway may take additional time to credit the account.',
          'Publish a realistic verified timeline after agreeing it with the payment provider; do not use an indefinite "when supplier pays" clause to avoid responsibility.',
        ],
      },
      {
        id: 'supplier-cancellation-or-failure',
        heading: '5. Supplier cancellation or failure',
        paragraphs: [
          'If a supplier cancels or fails to provide the confirmed service, FriendliTripz will notify the customer, seek an available alternative if the customer agrees, or process the refund due under supplier terms and applicable law. Where the failure is caused by FriendliTripz’s own act or error, FriendliTripz will address the resulting refund/remedy in accordance with law.',
        ],
      },
      {
        id: 'no-show-late-arrival',
        heading: '6. No-show, late arrival and partial use',
        paragraphs: [
          'No-show, late arrival, early departure, unused hotel nights, missed bus/train or partially used bookings are governed by the specific supplier policy and applicable law. We will disclose the rule before purchase. Contact us immediately if a supplier has marked a passenger absent incorrectly.',
        ],
      },
      {
        id: 'failed-duplicate-pending-payment',
        heading: '7. Failed, duplicate or pending payment',
        paragraphs: [
          'If money is debited but no booking is confirmed, contact us with the transaction reference. We will verify gateway/bank status and either complete the booking with your consent if still available at the quoted price, or initiate reversal/refund. Duplicate collections will be investigated and refunded if confirmed.',
        ],
      },
      {
        id: 'refund-status-and-escalation',
        heading: '8. Refund status and escalation',
        paragraphs: [
          'We will provide status updates on request. If a refund is delayed beyond the timeline stated in the booking confirmation, raise a complaint at friendlitripz@gmail.com. Grievance Officer: [COMPLETE]. Nothing in this policy limits statutory rights.',
        ],
      },
    ],
  },
  {
    key: 'payment-policy',
    title: 'Payment, Fees & Invoice Policy',
    slug: '/payment-policy',
    description: 'Line-item price disclosure, official payment channels, GST status notice, and payment security.',
    version: '1.0 (Draft)',
    effectiveDate: '[DD MONTH YYYY]',
    lastUpdated: '03 December 2026',
    isMandatory: false,
    reviewStatus: 'Draft – legal review required',
    relatedSlugs: ['/terms-and-conditions', '/cancellation-refund', '/booking-disclaimer'],
    sections: [
      {
        id: 'price-breakdown',
        heading: '1. Line-item price breakdown',
        paragraphs: [
          'Before the customer confirms, FriendliTripz will display a line-item breakdown: (a) supplier base fare/room amount; (b) supplier taxes and fees; (c) FriendliTripz facilitation/service fee; (d) payment gateway charge if lawfully passed on and disclosed; (e) applicable taxes; and (f) total amount. Do not add a fee after the customer has accepted the total.',
        ],
      },
      {
        id: 'official-payment-channels',
        heading: '2. Official payment channels and security',
        paragraphs: [
          'Payments must be made only using the official payment link, bank account or payment method stated on FriendliTripz’s verified website/invoice. FriendliTripz will never ask for UPI PIN, OTP, card PIN, CVV or banking password.',
        ],
      },
      {
        id: 'receipt-vs-ticket',
        heading: '3. Payment receipt vs booking confirmation',
        paragraphs: [
          'A payment receipt is not a travel ticket. Booking confirmation is issued only after supplier confirmation. If the transaction is pending, the customer will be told not to make a second payment until the status is checked.',
        ],
      },
      {
        id: 'gst-and-invoicing',
        heading: '4. GST and invoicing status',
        paragraphs: [
          'Until GST registration is obtained, do not display a GSTIN, charge GST as if registered, or issue a GST tax invoice. Issue legally appropriate receipts/invoices and obtain CA advice on registration threshold, compulsory registration triggers, place/time of supply, intermediary/agent treatment, TCS/TDS and e-commerce obligations. After registration, show GSTIN, taxable value, rate, tax amount and invoice particulars as prescribed.',
        ],
      },
      {
        id: 'rbi-payment-aggregator-notice',
        heading: '5. Payment processor and RBI directions',
        paragraphs: [
          'If payment is collected through a regulated payment aggregator, the payment processor’s terms and applicable RBI directions govern the payment rail. FriendliTripz is not to describe itself as a payment aggregator merely because it collects booking payments.',
        ],
      },
    ],
  },
  {
    key: 'cookie-policy',
    title: 'Cookie Policy',
    slug: '/cookie-policy',
    description: 'Essential and optional cookies, consent controls, and cookie inventory placeholder.',
    version: '1.0 (Draft)',
    effectiveDate: '[DD MONTH YYYY]',
    lastUpdated: '03 December 2026',
    isMandatory: false,
    reviewStatus: 'Draft – legal review required',
    relatedSlugs: ['/privacy-policy', '/terms-and-conditions'],
    sections: [
      {
        id: 'how-we-use-cookies',
        heading: '1. How we use cookies',
        paragraphs: [
          'FriendliTripz uses essential cookies for account sessions, security, fraud prevention, preferences and booking functionality. Optional analytics, personalisation or advertising cookies will be activated only after the appropriate consent mechanism is implemented.',
          'The cookie banner must offer equally clear accept/reject choices for non-essential cookies where required, a settings control, and a link to this policy.',
        ],
      },
      {
        id: 'cookie-inventory',
        heading: '2. Cookie inventory',
        paragraphs: [
          'Cookie inventory to complete before publication: [COOKIE NAME | PROVIDER | PURPOSE | DURATION | ESSENTIAL/OPTIONAL | DATA RECIPIENT].',
          'Users may manage cookies through the browser, but disabling essential cookies may prevent login or booking features. Do not claim that the site uses no tracking until a technical cookie/script audit confirms it.',
        ],
      },
    ],
  },
  {
    key: 'booking-disclaimer',
    title: 'Booking Confirmation & Ticket Disclaimer',
    slug: '/booking-disclaimer',
    description: 'Clarifies when a booking is confirmed, passenger verification duties, and PNR/waitlist rules.',
    version: '1.0 (Draft)',
    effectiveDate: '[DD MONTH YYYY]',
    lastUpdated: '03 December 2026',
    isMandatory: false,
    reviewStatus: 'Draft – legal review required',
    relatedSlugs: ['/terms-and-conditions', '/bus-terms', '/train-terms', '/hotel-terms'],
    sections: [
      {
        id: 'confirmation-requirement',
        heading: '1. Confirmation requirement',
        paragraphs: [
          'A FriendliTripz payment receipt or enquiry number is not, by itself, a confirmed ticket or hotel reservation. Confirmation requires a supplier-generated booking reference, ticket/PNR or written confirmation expressly marked CONFIRMED. The confirmation will identify the supplier, passenger/guest details, service dates, route/property, amount paid, fees, cancellation link/rules and customer support contact.',
        ],
      },
      {
        id: 'customer-verification',
        heading: '2. Customer verification duties',
        paragraphs: [
          'Customers must check names, dates, route, boarding point, hotel occupancy and all details immediately. Report discrepancies at once. Supplier schedules, seat/berth allocation, room assignment, amenities and operational arrangements remain subject to supplier rules. FriendliTripz will assist with correction requests but cannot guarantee a change unless confirmed by the supplier.',
        ],
      },
      {
        id: 'train-pnr-status',
        heading: '3. Train ticket status',
        paragraphs: [
          'Train ticket status may be waitlisted, RAC, confirmed or otherwise subject to railway rules. A PNR or payment receipt is not proof of a confirmed berth. Only valid tickets/status recognised by Indian Railways permit boarding.',
        ],
      },
    ],
  },
  {
    key: 'bus-terms',
    title: 'Bus Booking Terms',
    slug: '/bus-terms',
    description: 'Operator role, boarding points, reporting time, ID requirements, baggage, and operator cancellation rules.',
    version: '1.0 (Draft)',
    effectiveDate: '[DD MONTH YYYY]',
    lastUpdated: '03 December 2026',
    isMandatory: true,
    reviewStatus: 'Draft – legal review required',
    relatedSlugs: ['/terms-and-conditions', '/cancellation-refund', '/booking-disclaimer'],
    sections: [
      {
        id: 'operator-role',
        heading: '1. Bus operator role',
        paragraphs: [
          'Bus journeys are operated by the named bus operator, not by FriendliTripz unless a written contract expressly says otherwise.',
        ],
      },
      {
        id: 'pre-payment-disclosures',
        heading: '2. Pre-payment disclosures',
        paragraphs: [
          'Before payment, disclose operator name, route, departure/arrival estimate, boarding and dropping points, seat/coach details if supplied, baggage/amenity details, passenger requirements, fare, taxes, service fee and operator cancellation rules.',
        ],
      },
      {
        id: 'boarding-and-id',
        heading: '3. Boarding, reporting time and ID proof',
        paragraphs: [
          'Passengers must verify the final boarding point and reporting time from the confirmation and operator’s latest message. As a general precaution, arrive at least 30 minutes early unless the operator specifies a different time.',
          'Carry the ticket and valid government-issued identity proof as required by the operator and law. Ticket transfer, passenger substitution, pets, baggage and children rules are governed by the operator.',
        ],
      },
      {
        id: 'delays-and-operations',
        heading: '4. Delays and on-road operations',
        paragraphs: [
          'Delays, route changes, vehicle substitution, breakdown, safety, crew conduct and on-road operations are primarily within the operator’s control. FriendliTripz will provide reasonable assistance and escalate the complaint but remains responsible for its own booking/payment/support failures.',
        ],
      },
      {
        id: 'bus-cancellation',
        heading: '5. Cancellation and refunds',
        paragraphs: [
          'Cancellation, rescheduling, no-show and refund follow the exact operator policy disclosed on the booking voucher. No generic refund percentage applies to all operators.',
        ],
      },
    ],
  },
  {
    key: 'train-terms',
    title: 'Train Booking Terms',
    slug: '/train-terms',
    description: 'Indian Railways / IRCTC rules, authorised booking-channel restriction, PNR/WL/RAC conditions, and credential safety.',
    version: '1.0 (Draft)',
    effectiveDate: '[DD MONTH YYYY]',
    lastUpdated: '03 December 2026',
    isMandatory: true,
    reviewStatus: 'Draft – legal review required',
    relatedSlugs: ['/terms-and-conditions', '/cancellation-refund', '/booking-disclaimer'],
    sections: [
      {
        id: 'indian-railways-role',
        heading: '1. Indian Railways & IRCTC disclosure',
        paragraphs: [
          'Train services are operated by Indian Railways. FriendliTripz is not Indian Railways or IRCTC and must not imply endorsement, ownership or affiliation.',
        ],
      },
      {
        id: 'authorised-channel',
        heading: '2. Authorised booking-channel restriction',
        paragraphs: [
          'Reserved e-ticket booking through an agent must be made only through a valid IRCTC-authorised Principal Service Provider/Retail Service Provider arrangement or another legally permitted official channel. Until that authorisation/channel is in place, FriendliTripz must not advertise unauthorised reserved-ticket agent booking.',
        ],
      },
      {
        id: 'passenger-details-and-pnr',
        heading: '3. Passenger details, PNR & waitlist rules',
        paragraphs: [
          'Customers must provide accurate passenger details and review train number, class, quota, boarding station, journey date and passenger names. Seat/berth preferences are requests and are not guaranteed.',
          'PNR status, waitlist movement, chart preparation, cancellation, refund, Tatkal and other rules are determined by current Indian Railways/IRCTC rules. The official rule in force at the time of booking/cancellation prevails over any summary on this website.',
        ],
      },
      {
        id: 'credential-safety',
        heading: '4. Credential safety',
        paragraphs: [
          'Never request or store a customer’s IRCTC password, OTP or other login credential. Use only approved agent credentials and official integrations.',
        ],
      },
      {
        id: 'train-refunds',
        heading: '5. Refunds',
        paragraphs: [
          'Refunds will be calculated under applicable railway rules and the booking channel’s disclosed lawful charges. FriendliTripz will communicate and process the refund due to the customer.',
        ],
      },
    ],
  },
  {
    key: 'hotel-terms',
    title: 'Hotel Booking Terms',
    slug: '/hotel-terms',
    description: 'Property role, check-in/out, room allocation, ID & deposit rules, and property cancellation conditions.',
    version: '1.0 (Draft)',
    effectiveDate: '[DD MONTH YYYY]',
    lastUpdated: '03 December 2026',
    isMandatory: true,
    reviewStatus: 'Draft – legal review required',
    relatedSlugs: ['/terms-and-conditions', '/cancellation-refund', '/booking-disclaimer'],
    sections: [
      {
        id: 'property-role',
        heading: '1. Property role',
        paragraphs: [
          'Accommodation is provided by the named hotel/property. The property controls check-in/check-out, room allocation, amenities, deposits, identification requirements, occupancy, extra beds, meals and house rules.',
        ],
      },
      {
        id: 'pre-payment-disclosures',
        heading: '2. Pre-payment disclosures',
        paragraphs: [
          'Before payment, disclose property name/location, room type, occupancy, meal plan, dates, total price, taxes, check-in/out times, cancellation/no-show rules, prepayment/deposit requirements and special conditions.',
        ],
      },
      {
        id: 'room-allocation',
        heading: '3. Room allocation and descriptions',
        paragraphs: [
          'Room photographs and descriptions are indicative and should accurately reflect supplier information. Specific room number, view, bed configuration or adjoining rooms are not guaranteed unless confirmed in writing.',
        ],
      },
      {
        id: 'check-in-and-deposits',
        heading: '4. Identification, check-in and deposits',
        paragraphs: [
          'Guests must present valid identification and comply with local law and property rules. The property may refuse check-in for lawful reasons; FriendliTripz will assist with escalation but cannot override property safety or legal decisions.',
          'Any damage deposit, security hold or incidental charge collected by the property is governed by the property’s disclosed terms. Do not pay an undisclosed personal-account request.',
        ],
      },
      {
        id: 'hotel-cancellations',
        heading: '5. Cancellations, no-shows and refunds',
        paragraphs: [
          'Cancellation, early checkout, date changes, no-show and refund are subject to the disclosed rate plan and applicable law.',
        ],
      },
    ],
  },
  {
    key: 'bulk-travel-agreement',
    title: 'Bulk & Wedding Travel Booking Agreement',
    slug: '/bulk-travel-agreement',
    description: 'Commercial terms for group transport, room blocks, wedding functions, family events, and institutional travel.',
    version: '1.0 (Draft)',
    effectiveDate: '[DD MONTH YYYY]',
    lastUpdated: '03 December 2026',
    isMandatory: true,
    reviewStatus: 'Draft – legal review required',
    relatedSlugs: ['/terms-and-conditions', '/cancellation-refund', '/payment-policy'],
    sections: [
      {
        id: 'parties-and-schedule',
        heading: '1. Parties and event schedule',
        paragraphs: [
          'This Agreement is between [PROPRIETOR FULL LEGAL NAME] trading as FriendliTripz (“Coordinator”) and [CUSTOMER / EVENT ORGANISER LEGAL NAME] (“Client”), for the event described in the approved quotation.',
          'Required schedule items: Event name/date/location; Primary contact and authorised decision-maker; Estimated and minimum passenger count; Services (Bus / Hotel / Multi-service); Supplier(s); Approved itinerary (Schedule A); Total quote, taxes, FriendliTripz fee and supplier charges; Payment milestones; Passenger list deadline; and Supplier-specific cancellation schedule (Schedule B).',
        ],
      },
      {
        id: 'commercial-conditions',
        heading: '2. Commercial conditions',
        paragraphs: [
          '1. The quotation is based on the stated passenger count, itinerary, dates and supplier availability. Any change may alter price and availability and requires written approval.',
          '2. The Client appoints FriendliTripz to coordinate bookings as disclosed agent. The transport and accommodation services are supplied by the named suppliers. FriendliTripz is responsible for its own coordination, payment accounting, disclosures and agreed deliverables.',
          '3. No supplier reservation is guaranteed until the supplier confirms it and the required advance is received. FriendliTripz will provide written confirmation and a payment ledger.',
          '4. The Client must provide accurate passenger/guest information, identify minors and special assistance requirements only where needed, and obtain authority/consent to share each traveller’s data.',
          '5. Additional buses, rooms, meals, route changes, waiting time, overtime, tolls, parking, permits, extra luggage or other variations require a written change order and may incur additional cost.',
          '6. The Client must appoint one authorised coordinator. Instructions from that person will be treated as Client instructions unless revoked in writing.',
          '7. Cancellation deductions must follow Schedule B, be disclosed before signing and be consistent with supplier contracts and applicable law. FriendliTripz will itemise the amount retained and refunded.',
          '8. In case of supplier cancellation or force majeure, FriendliTripz will promptly communicate and seek alternatives or refunds available under supplier rules and applicable law. No alternative will be substituted without the Client’s consent.',
          '9. This agreement is governed by Indian law. Disputes should first be escalated to the parties’ authorised contacts, without restricting statutory remedies.',
        ],
      },
    ],
  },
  {
    key: 'grievance-policy',
    title: 'Customer Grievance & Escalation Policy',
    slug: '/grievance-policy',
    description: '48-hour acknowledgement, one-month redressal target, support channels, and Grievance Officer appointment status.',
    version: '1.0 (Draft)',
    effectiveDate: '[DD MONTH YYYY]',
    lastUpdated: '03 December 2026',
    isMandatory: false,
    reviewStatus: 'Draft – legal review required',
    relatedSlugs: ['/privacy-policy', '/terms-and-conditions', '/cancellation-refund'],
    sections: [
      {
        id: 'support-and-officer',
        heading: '1. Support & Grievance Officer details',
        paragraphs: [
          'Customer support: 8925624911 | friendlitripz@gmail.com | Postal address: 24, Anna Nagar, 60 Velampalayam (Post), Modakkurichi (Taluk), Erode, Tamil Nadu, India.',
          'Grievance Officer: [NAME — APPOINT BEFORE GO-LIVE] | Designation: [DESIGNATION] | Email: [EMAIL] | Phone: [PHONE].',
        ],
      },
      {
        id: 'escalation-steps',
        heading: '2. Escalation steps & timelines',
        paragraphs: [
          'Step 1: Contact customer support with booking reference, contact number, issue summary and relevant evidence.',
          'Step 2: If unresolved, write “GRIEVANCE” in the email subject and address the appointed Grievance Officer, or submit via the online Grievance Form below.',
          'Step 3: If still unresolved, customers may approach the National Consumer Helpline or the appropriate consumer commission or other competent authority.',
          'We will acknowledge consumer complaints within 48 hours and endeavour to resolve them within one month, in accordance with the Consumer Protection (E-Commerce) Rules, 2020 where applicable. Urgent safety incidents should be reported immediately to the relevant emergency services and supplier as well as FriendliTripz.',
        ],
      },
    ],
  },
  {
    key: 'disclaimer',
    title: 'Website Disclaimer',
    slug: '/disclaimer',
    description: 'Scope of FriendliTripz booking facilitation, supplier-provided listings, and statutory rights preservation.',
    version: '1.0 (Draft)',
    effectiveDate: '[DD MONTH YYYY]',
    lastUpdated: '03 December 2026',
    isMandatory: false,
    reviewStatus: 'Draft – legal review required',
    relatedSlugs: ['/terms-and-conditions', '/booking-disclaimer', '/privacy-policy'],
    sections: [
      {
        id: 'website-disclaimer',
        heading: '1. General website disclaimer',
        paragraphs: [
          'FriendliTripz provides booking facilitation and travel coordination. Supplier names, schedules, inventory, prices, property details, amenities, photographs and operational updates may be supplied by independent providers and can change. We take reasonable steps to display accurate information and correct known errors, but a listing or quote is not a confirmation.',
          'Only the final supplier-confirmed voucher/ticket/reservation and its attached terms determine the booked service. Do not rely on unofficial social-media messages or personal payment requests. For safety-critical or time-sensitive information, verify directly with the supplier using the official contact shown on the confirmation.',
          'This disclaimer does not exclude FriendliTripz’s obligations for its own acts, statutory duties, consumer rights or liability that cannot be excluded by law.',
        ],
      },
    ],
  },
];

export function getLegalDocumentBySlug(slug: string): LegalDocumentDefinition | undefined {
  return LEGAL_DOCUMENTS.find((doc) => doc.slug === slug);
}
