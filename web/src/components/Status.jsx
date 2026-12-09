const TEXT = {
  established: 'Established',
  revoked: 'Revoked',
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
};

// Colour plus a written label, so the status never depends on colour alone.
export default function Status({ value }) {
  return <span className={`status status-${value}`}>{TEXT[value]}</span>;
}
