import { CONNECTION, RESOURCES } from '../data/mock.js';
import Dialog from './Dialog.jsx';
import Status from './Status.jsx';

export default function ArtefactDialog({ obligation: o, onClose }) {
  const { host, guest } = CONNECTION;
  const file = RESOURCES.find((r) => r.id === o.shared?.resourceId);

  const rows = [
    ['From', `${host.name} (${host.locker})`],
    ['To', `${guest.name} (${guest.locker})`],
    ['Data element', file ? file.name : 'Not shared yet'],
    ['Purpose', o.purpose],
    ['Transaction', o.type],
    ['Shared on', o.shared?.on ?? 'Not yet'],
    ['Valid till', o.validTill],
    ['Conditions', o.conditions.join('. ')],
  ];

  return (
    <Dialog
      title={`Consent artefact: ${o.name}`}
      onClose={onClose}
      actions={
        <button type="button" className="btn btn-primary" onClick={onClose}>
          Close
        </button>
      }
    >
      <div className="token-box">
        <span className="small">Data token</span>
        <code>{o.shared ? o.shared.token : 'Not issued yet'}</code>
      </div>
      <p className="small">The token points to the file in the owner's locker. The data itself is never shown here.</p>
      <table className="facts">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{value}</td>
            </tr>
          ))}
          <tr>
            <th scope="row">Status</th>
            <td>
              <Status value={o.status} />
            </td>
          </tr>
        </tbody>
      </table>
    </Dialog>
  );
}
