import { LeadStatus } from '../types/lead.types';

export interface StatusColorStyle {
  bg: string;
  text: string;
  border: string;
}

// Shared badge colors for lead pipeline statuses
export const STATUS_COLORS: Record<LeadStatus, StatusColorStyle> = {
  'New Inquiry': { bg: 'rgba(56, 189, 248, 0.12)', text: '#38BDF8', border: 'rgba(56, 189, 248, 0.25)' },
  'Contacted': { bg: 'rgba(168, 85, 247, 0.15)', text: '#C084FC', border: 'rgba(168, 85, 247, 0.3)' },
  'Site Visit Scheduled': { bg: 'rgba(245, 158, 11, 0.15)', text: '#FBBF24', border: 'rgba(245, 158, 11, 0.3)' },
  'Token Discussion': { bg: 'rgba(249, 115, 22, 0.15)', text: '#FB923C', border: 'rgba(249, 115, 22, 0.3)' },
  'Deal Closed': { bg: 'rgba(34, 197, 94, 0.15)', text: '#4ADE80', border: 'rgba(34, 197, 94, 0.3)' },
  'Lost': { bg: 'rgba(239, 68, 68, 0.15)', text: '#F87171', border: 'rgba(239, 68, 68, 0.3)' }
};

export const LEAD_STATUSES: LeadStatus[] = [
  'New Inquiry',
  'Contacted',
  'Site Visit Scheduled',
  'Token Discussion',
  'Deal Closed',
  'Lost'
];

export const BAHRIA_SECTORS: string[] = [
  'Sector A',
  'Sector B',
  'Sector C',
  'Sector D',
  'Sector E',
  'Sector F',
  'Ghaznavi Block',
  'Takbeer Block',
  'Safari Villas',
  'Midway Commercial',
  'Civic Center'
];

export const PROPERTY_TYPES: string[] = [
  '5 Marla Residential Plot',
  '10 Marla Residential Plot',
  '1 Kanal Residential Plot',
  '5 Marla Luxury Villa',
  '10 Marla Designer Villa',
  '1 Kanal Executive Villa',
  'Commercial Plot / Plaza',
  'Apartment / Penthouse'
];
