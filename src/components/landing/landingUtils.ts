import type { ConditionStatus, InfrastructureItem } from '../../types/civic';

export interface StatusStyle {
  dot: string;
  bg: string;
  text: string;
  border: string;
  pinFill: string;
  pinRing: string;
}

export const CONDITION_STYLES: Record<ConditionStatus, StatusStyle> = {
  Baik: {
    dot: 'bg-[#16A34A]',
    bg: 'bg-[#DCFCE7]',
    text: 'text-[#15803D]',
    border: 'border-[#BBF7D0]',
    pinFill: '#16A34A',
    pinRing: 'rgba(22, 163, 74, 0.22)',
  },
  'Rusak Ringan': {
    dot: 'bg-[#F59E0B]',
    bg: 'bg-[#FEF3C7]',
    text: 'text-[#B45309]',
    border: 'border-[#FDE68A]',
    pinFill: '#F59E0B',
    pinRing: 'rgba(245, 158, 11, 0.22)',
  },
  'Rusak Berat': {
    dot: 'bg-[#EF4444]',
    bg: 'bg-[#FEE2E2]',
    text: 'text-[#B91C1C]',
    border: 'border-[#FECACA]',
    pinFill: '#EF4444',
    pinRing: 'rgba(239, 68, 68, 0.22)',
  },
};

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

export function formatDateId(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = parts[0];
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const monthName = SHORT_MONTHS[monthIdx] ?? parts[1];
  return `${day} ${monthName} ${year}`;
}

export interface ProjectedPin {
  item: InfrastructureItem;
  x: number; // percentage 12..88
  y: number; // percentage 16..80
}

export interface ProjectionBounds {
  minX?: number;
  maxX?: number;
  minY?: number;
  maxY?: number;
}

/**
 * Projects lat/lng coordinates of infrastructure items onto a 2D map preview frame
 * while keeping pins inside safe visible bounds away from overlays and edges.
 */
export function projectItemsToPreview(
  items: InfrastructureItem[],
  bounds: ProjectionBounds = {}
): ProjectedPin[] {
  if (items.length === 0) return [];

  const minX = bounds.minX ?? 14;
  const maxX = bounds.maxX ?? 86;
  const minY = bounds.minY ?? 15;
  const maxY = bounds.maxY ?? 78;

  const lats = items.map((i) => i.lat);
  const lngs = items.map((i) => i.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  const latSpan = maxLat - minLat || 0.01;
  const lngSpan = maxLng - minLng || 0.01;
  const xSpan = maxX - minX;
  const ySpan = maxY - minY;

  return items.map((item, idx) => {
    const rawX = ((item.lng - minLng) / lngSpan) * xSpan + minX;
    // Higher latitude is further north (smaller y)
    const rawY = ((maxLat - item.lat) / latSpan) * ySpan + minY;

    // Tiny deterministic offset if two pins are nearly identical
    const jitterX = ((idx % 3) - 1) * 1.4;
    const jitterY = ((idx % 2) * 2 - 1) * 1.0;

    const x = Math.min(maxX, Math.max(minX, rawX + jitterX));
    const y = Math.min(maxY, Math.max(minY, rawY + jitterY));

    return { item, x, y };
  });
}

export function scrollToSection(sectionId: string): void {
  const target = document.getElementById(sectionId);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
