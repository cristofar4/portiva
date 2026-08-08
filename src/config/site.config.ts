/**
 * Single source of truth for brand, contact details and headline numbers.
 * Change the values here and they update everywhere on the site.
 *
 * Copy rule for this project: no hyphen, en dash or em dash characters
 * inside any string that is rendered to the visitor.
 */

export const brand = {
  /** Displayed everywhere: navigation, footer, documents, meta title. */
  name: 'Portiva',
  /** Used where the full legal style name reads better. */
  legalName: 'Portiva Vehicle Export Ltd',
  /** Short descriptor shown under the logo and in the footer. */
  descriptor: 'Global vehicle sourcing and export',
  tagline: 'Handled with care, shipped with confidence.',
  /** Meta description for search engines and link previews. */
  metaDescription:
    'Portiva sources, inspects, documents and ships vehicles worldwide. Clear paperwork, dependable shipping and support until final delivery.',
  /** Year the copyright line starts from. */
  foundedYear: 2016,
} as const;

export const features = {
  /**
   * Set this to true once the real footage listed in ASSET_GUIDE.md has been
   * placed in `public/media/video`. While it is false the cinematic sequences
   * run on their poster stills, so the site never requests a file that is not
   * there. Nothing else needs to change.
   */
  videoFootageReady: false,
} as const;

export const contact = {
  email: 'quotes@portiva.example',
  supportEmail: 'support@portiva.example',
  /** Displayed telephone number. */
  phoneDisplay: '+1 (000) 000 0000',
  /** Same number in dial format, digits only, used for tel links. */
  phoneDial: '+10000000000',
  /** WhatsApp number in international format, digits only, no plus sign. */
  whatsappNumber: '10000000000',
  officeName: 'Portiva Export Office',
  addressLines: ['000 Terminal Road', 'Port District', 'City, Country'],
  hours: [
    { days: 'Monday to Friday', time: '08:00 to 18:00' },
    { days: 'Saturday', time: '09:00 to 14:00' },
    { days: 'Sunday', time: 'Closed, email replies only' },
  ],
  /** Response promise shown beside the contact details. */
  responseTime: 'Most quote requests receive a reply within one business day.',
} as const;

export const social = [
  { label: 'Instagram', href: 'https://instagram.com/', handle: '@portiva' },
  { label: 'LinkedIn', href: 'https://linkedin.com/', handle: 'Portiva Export' },
  { label: 'YouTube', href: 'https://youtube.com/', handle: 'Portiva Export' },
] as const;

export const stats = [
  { value: 1800, suffix: '+', label: 'Vehicles shipped', note: 'Since 2016' },
  { value: 32, suffix: '', label: 'Countries reached', note: 'Across four continents' },
  { value: 96, suffix: '%', label: 'On time delivery', note: 'Against scheduled sailing' },
  { value: 4.9, suffix: '', decimals: 1, label: 'Customer rating', note: 'Average of 214 reviews' },
] as const;

export const certifications = [
  {
    title: 'Registered export documentation',
    body: 'Bills of lading, export declarations and title transfers prepared by our documentation team.',
  },
  {
    title: 'Independent inspection reports',
    body: 'Condition reports produced by third party inspectors, never by the selling dealer.',
  },
  {
    title: 'Marine cargo cover available',
    body: 'All risk marine cover can be arranged and confirmed in writing before loading.',
  },
  {
    title: 'Escrow and bank transfer guidance',
    body: 'Payment instructions are issued once, in writing, and confirmed by telephone.',
  },
] as const;

export const navLinks = [
  { label: 'Home', target: 'home' },
  { label: 'How It Works', target: 'process' },
  { label: 'Services', target: 'services' },
  { label: 'Shipping Routes', target: 'routes' },
  { label: 'Vehicles', target: 'vehicles' },
  { label: 'Why Us', target: 'why-us' },
  { label: 'Contact', target: 'contact' },
] as const;

export const legalLinks = [
  { label: 'Privacy policy', href: '#privacy' },
  { label: 'Terms of service', href: '#terms' },
  { label: 'Shipping conditions', href: '#shipping-conditions' },
] as const;

export type NavLink = (typeof navLinks)[number];
