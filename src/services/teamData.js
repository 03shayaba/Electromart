/**
 * Temporary Preview Data for Team / Business Partners (UI Ready — API Pending)
 * Replace with live response from GET /api/v1/team once backend endpoint is ready.
 *
 * Expected API shape per member:
 * {
 *   id: string,          // or _id
 *   name: string,
 *   designation: string,
 *   image: string,       // full URL or relative asset path (optional — falls back to initials)
 *   order: number,
 *   isActive: boolean,
 * }
 */
export const PREVIEW_TEAM_MEMBERS = [
  {
    id: 'team-1',
    name: 'Aarav Sharma',
    designation: 'Regional Business Partner',
    image: '',
    order: 1,
    isActive: true,
  },
  {
    id: 'team-2',
    name: 'Priya Verma',
    designation: 'City Seller Partner',
    image: '',
    order: 2,
    isActive: true,
  },
  {
    id: 'team-3',
    name: 'Rohan Patel',
    designation: 'Authorized Business Associate',
    image: '',
    order: 3,
    isActive: true,
  },
  {
    id: 'team-4',
    name: 'Sneha Gupta',
    designation: 'Area Distribution Partner',
    image: '',
    order: 4,
    isActive: true,
  },
  {
    id: 'team-5',
    name: 'Vikram Singh',
    designation: 'Territory Sales Partner',
    image: '',
    order: 5,
    isActive: true,
  },
  {
    id: 'team-6',
    name: 'Neha Nair',
    designation: 'Independent Business Partner',
    image: '',
    order: 6,
    isActive: true,
  },
];
