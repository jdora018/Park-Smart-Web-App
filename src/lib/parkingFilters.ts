import type { Spot, SpotType } from '../types.ts';

export type ParkingFilter = SpotType | 'All';

// Keep the saved type value compatible with existing browser data.
export const PARKING_FILTERS: { label: string; value: ParkingFilter }[] = [
  { label: 'All', value: 'All' },
  { label: 'Standard', value: 'Standard' },
  { label: 'EV', value: 'EV' },
  { label: 'Accessible', value: 'Handicap' },
];

export function spotTypeLabel(type: SpotType): string {
  return type === 'Handicap' ? 'Accessible' : type;
}

export function filterParkingSpots(
  spots: readonly Spot[],
  type: ParkingFilter,
  availableOnly: boolean,
): Spot[] {
  return spots.filter(
    (spot) =>
      (type === 'All' || spot.type === type) &&
      (!availableOnly || spot.status === 'Available'),
  );
}
