import { media } from './media';
import type { SceneMedia } from './media';

export type HeroScene = {
  id: string;
  /** Small marker shown at the edge of the frame while the scene plays. */
  chapter: string;
  location: string;
  media: SceneMedia;
};

export const heroScenes: HeroScene[] = [
  {
    id: 'meeting',
    chapter: 'Chapter one',
    location: 'Export terminal, 06:20',
    media: media.meetingAtPort,
  },
  {
    id: 'documents',
    chapter: 'Chapter two',
    location: 'Documentation office',
    media: media.documentExchange,
  },
  {
    id: 'departure',
    chapter: 'Chapter three',
    location: 'Yard transfer to berth',
    media: media.vehicleDeparture,
  },
  {
    id: 'loading',
    chapter: 'Chapter four',
    location: 'Roll On Roll Off berth',
    media: media.vehicleLoading,
  },
  {
    id: 'confirmation',
    chapter: 'Chapter five',
    location: 'Cargo secured, ready to sail',
    media: media.exportHandshake,
  },
];

/** Labels that appear one by one beside the document scene. */
export const documentLabels = [
  { id: 'ownership', text: 'Ownership verified', note: 'Title and lien check completed' },
  { id: 'inspection', text: 'Inspection completed', note: 'Independent condition report signed' },
  { id: 'export', text: 'Export documents approved', note: 'Declaration filed with customs' },
  { id: 'shipping', text: 'Shipping confirmed', note: 'Booking issued against the sailing' },
];

/** The six stage progress rail that fills across the loading and final scenes. */
export const journeySteps = [
  'Sourced',
  'Inspected',
  'Documented',
  'Loaded',
  'In transit',
  'Delivered',
];

export const heroCopy = {
  headline: 'Your vehicle, sourced globally, delivered confidently.',
  support:
    'From trusted sourcing and inspection to documentation, shipping, and final delivery, we manage every important step.',
  primaryCta: 'Request an export quote',
  secondaryCta: 'See how it works',
  departureCaption: 'Engine on, transfer logged, moving to the berth.',
  loadingCaption: 'Lashed, sealed and recorded against the bill of lading.',
  closingLine: 'Handled with care, shipped with confidence.',
  closingCta: 'Start your vehicle journey',
} as const;
