/**
 * Shipping lanes used by the routes section and by the quote estimator.
 * Coordinates are real port positions, plotted on a simple equirectangular
 * grid. The section is a schematic, it is not a live tracking map.
 */

export type Port = {
  id: string;
  city: string;
  country: string;
  /** degrees north */
  lat: number;
  /** degrees east */
  lng: number;
  /** Label nudge on the schematic so close ports do not collide. */
  label?: { dx: number; dy: number; anchor?: 'start' | 'end' };
};

export const originPorts: Port[] = [
  {
    id: 'baltimore',
    city: 'Baltimore',
    country: 'United States',
    lat: 39.27,
    lng: -76.58,
    label: { dx: -10, dy: 14, anchor: 'end' },
  },
  {
    id: 'newark',
    city: 'New Jersey',
    country: 'United States',
    lat: 40.69,
    lng: -74.16,
    label: { dx: 9, dy: -6 },
  },
  { id: 'montreal', city: 'Montreal', country: 'Canada', lat: 45.5, lng: -73.55 },
  { id: 'bremerhaven', city: 'Bremerhaven', country: 'Germany', lat: 53.54, lng: 8.58 },
  {
    id: 'southampton',
    city: 'Southampton',
    country: 'United Kingdom',
    lat: 50.9,
    lng: -1.4,
    label: { dx: -10, dy: 4, anchor: 'end' },
  },
  {
    id: 'yokohama',
    city: 'Yokohama',
    country: 'Japan',
    lat: 35.44,
    lng: 139.64,
    label: { dx: -10, dy: 4, anchor: 'end' },
  },
  { id: 'jebelali', city: 'Jebel Ali', country: 'United Arab Emirates', lat: 25.01, lng: 55.06 },
];

export const destinationPorts: Port[] = [
  {
    id: 'lagos',
    city: 'Lagos',
    country: 'Nigeria',
    lat: 6.45,
    lng: 3.39,
    label: { dx: 9, dy: -7 },
  },
  {
    id: 'tema',
    city: 'Tema',
    country: 'Ghana',
    lat: 5.62,
    lng: -0.01,
    label: { dx: -9, dy: 16, anchor: 'end' },
  },
  {
    id: 'mombasa',
    city: 'Mombasa',
    country: 'Kenya',
    lat: -4.04,
    lng: 39.66,
    label: { dx: 9, dy: -6 },
  },
  {
    id: 'daressalaam',
    city: 'Dar es Salaam',
    country: 'Tanzania',
    lat: -6.79,
    lng: 39.28,
    label: { dx: 9, dy: 16 },
  },
  {
    id: 'abidjan',
    city: 'Abidjan',
    country: 'Ivory Coast',
    lat: 5.32,
    lng: -4.02,
    label: { dx: -9, dy: 32, anchor: 'end' },
  },
  { id: 'durban', city: 'Durban', country: 'South Africa', lat: -29.86, lng: 31.02 },
];

export const allPorts = [...originPorts, ...destinationPorts];

export function findPort(id: string): Port | undefined {
  return allPorts.find((port) => port.id === id);
}

export type Lane = {
  id: string;
  origin: string;
  destination: string;
  /** Typical port to port sailing window in days. */
  transitDays: [number, number];
  frequency: string;
  methods: string;
  featured: boolean;
};

export const lanes: Lane[] = [
  {
    id: 'us-lagos',
    origin: 'baltimore',
    destination: 'lagos',
    transitDays: [21, 30],
    frequency: 'Weekly sailings',
    methods: 'Container and Roll On Roll Off',
    featured: true,
  },
  {
    id: 'canada-tema',
    origin: 'montreal',
    destination: 'tema',
    transitDays: [24, 33],
    frequency: 'Two sailings each month',
    methods: 'Container and Roll On Roll Off',
    featured: true,
  },
  {
    id: 'germany-mombasa',
    origin: 'bremerhaven',
    destination: 'mombasa',
    transitDays: [28, 38],
    frequency: 'Weekly sailings',
    methods: 'Container and Roll On Roll Off',
    featured: true,
  },
  {
    id: 'uk-lagos',
    origin: 'southampton',
    destination: 'lagos',
    transitDays: [18, 26],
    frequency: 'Weekly sailings',
    methods: 'Container and Roll On Roll Off',
    featured: true,
  },
  {
    id: 'japan-dar',
    origin: 'yokohama',
    destination: 'daressalaam',
    transitDays: [32, 42],
    frequency: 'Two sailings each month',
    methods: 'Roll On Roll Off preferred',
    featured: true,
  },
  {
    id: 'us-durban',
    origin: 'newark',
    destination: 'durban',
    transitDays: [30, 40],
    frequency: 'Monthly sailings',
    methods: 'Container',
    featured: false,
  },
  {
    id: 'uae-mombasa',
    origin: 'jebelali',
    destination: 'mombasa',
    transitDays: [12, 18],
    frequency: 'Weekly sailings',
    methods: 'Container and Roll On Roll Off',
    featured: false,
  },
  {
    id: 'germany-abidjan',
    origin: 'bremerhaven',
    destination: 'abidjan',
    transitDays: [22, 30],
    frequency: 'Two sailings each month',
    methods: 'Container and Roll On Roll Off',
    featured: false,
  },
];

export const shippingMethods = [
  {
    id: 'roro',
    label: 'Roll On Roll Off',
    note: 'Driven aboard and secured on deck. Best value for running vehicles.',
  },
  {
    id: 'container-shared',
    label: 'Shared container',
    note: 'Your vehicle shares a container with others heading to the same port.',
  },
  {
    id: 'container-sole',
    label: 'Sole use container',
    note: 'A container used only for your vehicle. Recommended for higher value cars.',
  },
] as const;

export type ShippingMethodId = (typeof shippingMethods)[number]['id'];
