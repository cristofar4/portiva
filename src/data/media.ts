/**
 * Every film and still used on the site, in one place.
 *
 * Video files live in `public/media/video` and are not committed to the
 * repository because of their size. Drop the real footage in using exactly
 * these file names and the cinematic sequences pick it up with no code
 * changes. Until then each scene falls back to its poster still, which is
 * always present. ASSET_GUIDE.md describes the shot required for each entry.
 */

export type SceneMedia = {
  /** Desktop sources, widescreen crop. */
  mp4: string;
  webm: string;
  poster: string;
  /** Portrait crop for handsets so faces and documents are not cut off. */
  mp4Mobile: string;
  webmMobile: string;
  posterMobile: string;
  /** Alternative description used when the still stands in for the film. */
  alt: string;
};

const VIDEO = '/media/video';
const POSTER = '/media/poster';

function scene(name: string, alt: string): SceneMedia {
  return {
    mp4: `${VIDEO}/${name}.mp4`,
    webm: `${VIDEO}/${name}.webm`,
    poster: `${POSTER}/${name}.png`,
    mp4Mobile: `${VIDEO}/${name}_mobile.mp4`,
    webmMobile: `${VIDEO}/${name}_mobile.webm`,
    posterMobile: `${POSTER}/${name}_mobile.png`,
    alt,
  };
}

export const media = {
  meetingAtPort: scene(
    'meeting_at_port',
    'An exporter and a shipping supervisor meeting beside a vehicle at a port terminal in early morning light.',
  ),
  documentExchange: scene(
    'document_exchange',
    'Close view of export documents being checked and signed, then handed over with the vehicle keys.',
  ),
  vehicleDeparture: scene(
    'vehicle_departure',
    'A driver starting the vehicle and moving it slowly through the shipping yard.',
  ),
  vehicleLoading: scene(
    'vehicle_loading',
    'A vehicle driving up the ramp of a Roll On Roll Off vessel while the terminal works around it.',
  ),
  exportHandshake: scene(
    'export_handshake',
    'The exporter and the shipping supervisor reviewing final paperwork and shaking hands as the cargo door closes.',
  ),
  customerDelivery: scene(
    'customer_delivery',
    'A carrier arriving at the destination, the driver greeting the customer and handing over documents and keys.',
  ),
} as const;

export const image = {
  shareCard: '/media/image/share_card.png',
} as const;

export type MediaKey = keyof typeof media;
