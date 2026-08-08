/**
 * Quote payload, validation and the estimate calculation.
 *
 * This module is imported by the browser form and by the server route so the
 * same rules run in both places. It has no browser or node specific imports.
 */

import {
  destinationPorts,
  findPort,
  lanes,
  originPorts,
  shippingMethods,
} from '../data/routes.ts';
import { vehicleCategories } from '../data/vehicles.ts';
import type { VehicleCategory } from '../data/vehicles.ts';

export type QuotePayload = {
  fullName: string;
  email: string;
  phone: string;
  countryOfResidence: string;
  vehicleType: string;
  make: string;
  model: string;
  year: string;
  budget: string;
  originCountry: string;
  destinationCountry: string;
  destinationPort: string;
  shippingMethod: string;
  message: string;
  /** Filled in automatically when a visitor asks about a listed vehicle. */
  referenceVehicle?: string;
};

export const emptyQuote: QuotePayload = {
  fullName: '',
  email: '',
  phone: '',
  countryOfResidence: '',
  vehicleType: '',
  make: '',
  model: '',
  year: '',
  budget: '',
  originCountry: '',
  destinationCountry: '',
  destinationPort: '',
  shippingMethod: '',
  message: '',
  referenceVehicle: '',
};

export type QuoteErrors = Partial<Record<keyof QuotePayload, string>>;

/* ----------------------------------------------------------------- options */

export const originCountries = Array.from(new Set(originPorts.map((p) => p.country)));

export const destinationCountries = Array.from(
  new Set(destinationPorts.map((p) => p.country)),
);

export function portsForCountry(country: string) {
  return destinationPorts.filter((port) => port.country === country);
}

/** The port we price from when a visitor selects an origin country. */
export function representativeOriginPort(country: string) {
  return originPorts.find((port) => port.country === country);
}

/* -------------------------------------------------------------- validation */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const PHONE_PATTERN = /^[+]?[\d\s().]{7,20}$/;

const REQUIRED_LABELS: Partial<Record<keyof QuotePayload, string>> = {
  fullName: 'full name',
  email: 'email address',
  phone: 'telephone number',
  countryOfResidence: 'country of residence',
  vehicleType: 'vehicle type',
  originCountry: 'origin country',
  destinationCountry: 'destination country',
  destinationPort: 'destination port',
  shippingMethod: 'shipping method',
};

export function validateQuote(values: QuotePayload): QuoteErrors {
  const errors: QuoteErrors = {};
  const trimmed = (key: keyof QuotePayload) => String(values[key] ?? '').trim();

  for (const key of Object.keys(REQUIRED_LABELS) as (keyof QuotePayload)[]) {
    if (!trimmed(key)) {
      errors[key] = `Please provide your ${REQUIRED_LABELS[key]}.`;
    }
  }

  if (!errors.fullName && trimmed('fullName').length < 2) {
    errors.fullName = 'Please enter your name as it appears on your documents.';
  }

  if (!errors.email && !EMAIL_PATTERN.test(trimmed('email'))) {
    errors.email = 'Please enter a valid email address, for example name@example.com.';
  }

  if (!errors.phone && !PHONE_PATTERN.test(trimmed('phone'))) {
    errors.phone = 'Please enter a reachable telephone number with the country code.';
  }

  if (!errors.vehicleType && !vehicleCategories.some((c) => c.id === trimmed('vehicleType'))) {
    errors.vehicleType = 'Please choose a vehicle type from the list.';
  }

  if (!errors.originCountry && !originCountries.includes(trimmed('originCountry'))) {
    errors.originCountry = 'Please choose an origin country from the list.';
  }

  if (
    !errors.destinationCountry &&
    !destinationCountries.includes(trimmed('destinationCountry'))
  ) {
    errors.destinationCountry = 'Please choose a destination country from the list.';
  }

  if (!errors.destinationPort) {
    const port = findPort(trimmed('destinationPort'));
    if (!port || !destinationPorts.some((p) => p.id === port.id)) {
      errors.destinationPort = 'Please choose a destination port from the list.';
    } else if (
      trimmed('destinationCountry') &&
      port.country !== trimmed('destinationCountry')
    ) {
      errors.destinationPort = 'Please choose a port inside your destination country.';
    }
  }

  if (!errors.shippingMethod && !shippingMethods.some((m) => m.id === trimmed('shippingMethod'))) {
    errors.shippingMethod = 'Please choose a shipping method.';
  }

  const year = trimmed('year');
  if (year) {
    const parsed = Number(year);
    const thisYear = new Date().getFullYear();
    if (!Number.isInteger(parsed) || parsed < 1980 || parsed > thisYear + 1) {
      errors.year = `Please enter a year between 1980 and ${thisYear + 1}.`;
    }
  }

  const budget = trimmed('budget');
  if (budget) {
    const parsed = Number(budget.replace(/[,\s$]/g, ''));
    if (!Number.isFinite(parsed) || parsed <= 0) {
      errors.budget = 'Please enter your maximum budget in figures, for example 25000.';
    } else if (parsed < 1000) {
      errors.budget = 'Please enter the budget in full, for example 25000 rather than 25.';
    }
  }

  if (trimmed('message').length > 1200) {
    errors.message = 'Please keep the message under 1200 characters.';
  }

  return errors;
}

/* ------------------------------------------------------------------ estimate */

export type Estimate = {
  low: number;
  high: number;
  currency: string;
  transitDays: [number, number];
  lines: { label: string; value: string }[];
};

const EARTH_RADIUS_KM = 6371;

/** Great circle distance, used only to band the freight cost sensibly. */
export function distanceKm(aId: string, bId: string): number {
  const a = findPort(aId);
  const b = findPort(bId);
  if (!a || !b) return 0;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

const METHOD_BASE: Record<string, { base: number; perThousandKm: number; label: string }> = {
  roro: { base: 780, perThousandKm: 52, label: 'Roll On Roll Off' },
  'container-shared': { base: 950, perThousandKm: 64, label: 'Shared container' },
  'container-sole': { base: 1650, perThousandKm: 96, label: 'Sole use container' },
};

const TYPE_FACTOR: Record<VehicleCategory, number> = {
  sedan: 1,
  luxury: 1.25,
  suv: 1.2,
  pickup: 1.3,
  van: 1.4,
  truck: 2.1,
};

/** Fixed service work that happens whatever the lane is. */
const SERVICE_FEE = 640;

export type EstimateInput = {
  vehicleType: string;
  originCountry: string;
  destinationPort: string;
  shippingMethod: string;
};

export function estimateQuote(values: EstimateInput): Estimate | null {
  const method = METHOD_BASE[values.shippingMethod];
  const factor = TYPE_FACTOR[values.vehicleType as VehicleCategory];
  const origin = representativeOriginPort(values.originCountry);
  const destination = findPort(values.destinationPort);
  if (!method || !factor || !origin || !destination) return null;

  const km = distanceKm(origin.id, destination.id);
  const freight = (method.base + (km / 1000) * method.perThousandKm) * factor;
  const total = freight + SERVICE_FEE;

  const low = Math.round((total * 0.9) / 25) * 25;
  const high = Math.round((total * 1.28) / 25) * 25;

  return {
    low,
    high,
    currency: 'USD',
    transitDays: estimateTransit(origin.id, destination.id),
    lines: [
      { label: 'Shipping method', value: method.label },
      { label: 'Loading port', value: `${origin.city}, ${origin.country}` },
      { label: 'Sea distance', value: `${(Math.round(km / 100) * 100).toLocaleString('en-US')} km approximately` },
      { label: 'Ocean freight and terminal handling', value: 'Included in the range' },
      { label: 'Export documentation and filing', value: 'Included in the range' },
      { label: 'Vehicle purchase price', value: 'Quoted separately once a vehicle is chosen' },
      { label: 'Destination duty and clearance', value: 'Set by your customs authority' },
    ],
  };
}

/** Transit window. A published lane wins, otherwise it is derived from distance. */
export function estimateTransit(originId: string, destinationId: string): [number, number] {
  const lane = lanes.find((l) => l.origin === originId && l.destination === destinationId);
  if (lane) return lane.transitDays;
  const km = distanceKm(originId, destinationId);
  const low = Math.max(10, Math.round(km / 620));
  const high = Math.max(low + 6, Math.round(km / 430));
  return [low, high];
}

export function formatMoney(value: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function summariseQuote(values: QuotePayload): string {
  const port = findPort(values.destinationPort);
  const method = shippingMethods.find((m) => m.id === values.shippingMethod);
  const type = vehicleCategories.find((c) => c.id === values.vehicleType);
  const parts = [
    values.referenceVehicle
      ? `Vehicle of interest: ${values.referenceVehicle}`
      : `Vehicle type: ${type?.label ?? 'not stated'}`,
    [values.year, values.make, values.model].filter(Boolean).join(' ').trim(),
    values.budget ? `Budget up to ${values.budget}` : '',
    values.originCountry ? `From ${values.originCountry}` : '',
    port ? `To ${port.city}, ${port.country}` : '',
    method ? `Shipping by ${method.label}` : '',
  ].filter(Boolean);
  return parts.join('. ') + '.';
}
