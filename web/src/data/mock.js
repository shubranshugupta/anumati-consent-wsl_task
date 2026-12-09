// Mock data for the demo. There is no backend and no real file content:
// a resource is only a name and some metadata, and sharing it issues a token.

export const CONNECTION = {
  name: 'Felicitation between Kaveri and LIC Insurance',
  host: { name: 'LIC Insurance', locker: 'LIC Health Claims Locker' },
  guest: { name: 'Kaveri Hospital', locker: 'Kaveri Patient Data Locker' },
};

// Files in the host's locker that can be linked to an obligation.
export const RESOURCES = [
  { id: 'res-101', name: 'Cashless Pre-Authorisation PA-4471', format: 'PDF', size: '214 KB', added: '04 Dec 2026' },
  { id: 'res-102', name: 'Policy Schedule 2026-27', format: 'PDF', size: '1.2 MB', added: '14 Nov 2026' },
  { id: 'res-103', name: 'Policy Terms and Exclusions', format: 'PDF', size: '870 KB', added: '14 Nov 2026' },
  { id: 'res-104', name: 'Room Rent Eligibility Note', format: 'DOCX', size: '48 KB', added: '06 Dec 2026' },
  { id: 'res-105', name: 'Claim Settlement Advice CL-90213', format: 'PDF', size: '156 KB', added: '08 Dec 2026' },
];

// What the host (LIC Insurance) has agreed to share with the guest (Kaveri Hospital).
const OBLIGATIONS = [
  {
    id: 'ob-1',
    name: 'Pre-Authorisation Letter',
    purpose: 'Start cashless treatment for the admitted policyholder',
    type: 'Share',
    validTill: '15 Jan 2027',
    conditions: ['Use only for this admission', 'Do not forward to third parties'],
  },
  {
    id: 'ob-2',
    name: 'Policy Coverage Details',
    purpose: 'Check sum insured and room-rent limit before billing',
    type: 'View only',
    validTill: '31 Mar 2027',
    conditions: ['View inside the locker only', 'No download or print'],
  },
  {
    id: 'ob-3',
    name: 'Claim Settlement Advice',
    purpose: 'Close the final hospital bill after discharge',
    type: 'Share',
    validTill: '30 Jun 2027',
    conditions: ['Use only for billing reconciliation', 'Delete once the claim is closed'],
  },
];

export const createInitialState = () => ({
  revoked: null, // { by: 'host' | 'guest', on: '09 Dec 2026' } once revoked
  obligations: OBLIGATIONS.map((o) => ({
    ...o,
    picked: null, // resource the host has chosen, maybe not submitted yet
    shared: null, // { resourceId, token, on } after Submit
    status: 'pending', // guest's saved decision: pending | approved | rejected
    draft: null, // guest's decision before Save
  })),
});
