import { useState } from 'react';
import { RESOURCES } from '../data/mock.js';
import Dialog from './Dialog.jsx';

export default function ResourceDialog({ obligation, onSelect, onClose }) {
  const [choice, setChoice] = useState(obligation.picked);

  return (
    <Dialog
      title="Select resource"
      onClose={onClose}
      actions={
        <>
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" disabled={!choice} onClick={() => onSelect(choice)}>
            Select
          </button>
        </>
      }
    >
      <p className="small">
        Choose a file from your locker for <strong>{obligation.name}</strong>. Only a token is shared. The file stays
        in your locker.
      </p>
      <div className="resource-list">
        {RESOURCES.map((r) => (
          <label key={r.id} className="resource-option">
            <input type="radio" name="resource" checked={choice === r.id} onChange={() => setChoice(r.id)} />
            <span>
              <span className="block">{r.name}</span>
              <span className="small">
                {r.format} · {r.size} · added {r.added}
              </span>
            </span>
          </label>
        ))}
      </div>
    </Dialog>
  );
}
