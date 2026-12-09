import { RESOURCES } from '../data/mock.js';
import Status from './Status.jsx';

const fileName = (id) => RESOURCES.find((r) => r.id === id)?.name;

// One <div> per cell keeps the phone layout (label on the left, value on the right) simple.
const Cell = ({ label, className, children }) => (
  <td data-label={label} className={className}>
    <div className="cell">{children}</div>
  </td>
);

export default function ObligationTable({ obligations, isHost, disabled, onPick, onView, onDecide }) {
  return (
    <table className="obligations">
      <thead>
        <tr>
          <th className="col-num">#</th>
          <th>Obligation</th>
          <th>Type</th>
          <th>Data element</th>
          <th>Consent artefact</th>
          <th>Status</th>
          {!isHost && <th>Your decision</th>}
        </tr>
      </thead>
      <tbody>
        {obligations.map((o, i) => {
          // The guest only ever sees what was submitted, never the host's unsent pick.
          const shownId = isHost ? o.picked : o.shared?.resourceId;
          const notSent = isHost && o.picked && o.picked !== o.shared?.resourceId;
          const choice = o.draft ?? o.status;

          return (
            <tr key={o.id}>
              <Cell label="#" className="col-num">{i + 1}</Cell>
              <Cell label="Obligation" className="col-main">
                <strong>{o.name}</strong>
                <span className="small">{o.purpose}</span>
              </Cell>
              <Cell label="Type">{o.type}</Cell>
              <Cell label="Data element">
                {shownId ? (
                  <span>{fileName(shownId)}</span>
                ) : (
                  <span className="small">{isHost ? 'Nothing selected' : 'Not shared yet'}</span>
                )}
                {notSent && <span className="flag">Not submitted</span>}
                {isHost && (
                  <button type="button" className="btn btn-small" disabled={disabled} onClick={() => onPick(o.id)}>
                    {o.picked ? 'Change resource' : 'Select resource'}
                  </button>
                )}
              </Cell>
              <Cell label="Artefact">
                <button
                  type="button"
                  className="btn btn-small"
                  disabled={disabled}
                  onClick={() => onView(o.id)}
                  aria-label={`View consent artefact for ${o.name}`}
                >
                  View
                </button>
              </Cell>
              <Cell label="Status">
                <Status value={o.status} />
              </Cell>
              {!isHost && (
                <Cell label="Decision">
                  <select
                    className={`decision decision-${choice}`}
                    value={choice}
                    disabled={disabled || !o.shared}
                    onChange={(e) => onDecide(o.id, e.target.value)}
                    aria-label={`Decision for ${o.name}`}
                  >
                    <option value="pending" disabled>
                      Select status
                    </option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  {o.draft && <span className="flag">Not saved</span>}
                </Cell>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
