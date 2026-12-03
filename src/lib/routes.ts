export const ROUTES = {
  HOME: '/',
  BUS: '/bus',
  TRAIN: '/train',
  HOTELS: '/hotels',
  BULK_TRAVEL: '/bulk-travel',
  B2B_PARTNERS: '/b2b-partners',
  B2B_DASHBOARD: '/b2b-partners/dashboard',
  TRAVEL_ASSISTANCE: '/travel-assistance',
  TRAVEL_GUIDES: '/travel-guides',
  ABOUT: '/about',
  CONTACT: '/contact',
  EXPLORE: '/discover',
  DISCOVER: '/discover',
  DESTINATIONS: '/destinations',
  EXPERIENCES: '/experiences',
  /** Preserved for future phase — hidden from customer navigation */
  PACKAGES: '/packages',
  PLANNER: '/planner',
  ENQUIRE: '/enquire',
  TRACK_TRIP: '/track',
  TRACK_BOOKING: '/track',
  BLOGS: '/blogs',
  FAQS: '/faqs',
  CUSTOMIZE: '/customize',
  REVIEWS: '/reviews',
  PRIVACY_POLICY: '/privacy-policy',
  TERMS: '/terms-and-conditions',
  TERMS_AND_CONDITIONS: '/terms-and-conditions',
  CANCELLATION_POLICY: '/cancellation-refund',
  CANCELLATION_REFUND: '/cancellation-refund',
  PAYMENT_POLICY: '/payment-policy',
  COOKIE_POLICY: '/cookie-policy',
  BOOKING_DISCLAIMER: '/booking-disclaimer',
  BUS_TERMS: '/bus-terms',
  TRAIN_TERMS: '/train-terms',
  HOTEL_TERMS: '/hotel-terms',
  BULK_TRAVEL_AGREEMENT: '/bulk-travel-agreement',
  GRIEVANCE_POLICY: '/grievance-policy',
  DISCLAIMER: '/disclaimer',
  KODAIKANAL: '/destinations/kodaikanal',
  OOTY: '/destinations/ooty',
  COORG: '/destinations/coorg',
  WAYANAD: '/destinations/wayanad',
  ACTIVITIES: '/experiences',
  AUTH_LOGIN: '/admin/login',
  DASHBOARD: '/admin',
  ADMIN: '/admin',
} as const;

export const NAV_LINKS = [
  { label: 'Home', href: ROUTES.HOME, hasMegaMenu: false },
  { label: 'Bus', href: ROUTES.BUS, hasMegaMenu: false },
  { label: 'Train', href: ROUTES.TRAIN, hasMegaMenu: false },
  { label: 'Hotels', href: ROUTES.HOTELS, hasMegaMenu: false },
  { label: 'Bulk Travel', href: ROUTES.BULK_TRAVEL, hasMegaMenu: false },
  { label: 'B2B Partners', href: ROUTES.B2B_PARTNERS, hasMegaMenu: false },
  { label: 'Travel Assistance', href: ROUTES.TRAVEL_ASSISTANCE, hasMegaMenu: false },
  { label: 'Travel Guides', href: ROUTES.TRAVEL_GUIDES, hasMegaMenu: false },
  { label: 'About', href: ROUTES.ABOUT, hasMegaMenu: false },
  { label: 'Contact', href: ROUTES.CONTACT, hasMegaMenu: false },
] as const;

export const MEGA_MENU_DATA = {
  Explore: {
    title: 'Destinations We Assist',
    tagline: 'Trusted routes, stays & on-ground coordination',
    items: [
      { name: 'Kodaikanal', description: 'Bus, train & hotel assistance', href: ROUTES.KODAIKANAL },
      { name: 'Ooty', description: 'Nilgiri rail & verified stays', href: ROUTES.OOTY },
      { name: 'Coorg', description: 'Intercity travel & family stays', href: ROUTES.COORG },
      { name: 'Wayanad', description: 'Group & resort coordination', href: ROUTES.WAYANAD },
    ],
  },
} as const;

export const PRIMARY_CTA = {
  label: 'Travel Assistance',
  href: ROUTES.TRAVEL_ASSISTANCE,
} as const;

export const SECONDARY_CTA = {
  label: 'Bulk & Wedding Enquiry',
  href: ROUTES.BULK_TRAVEL,
} as const;
