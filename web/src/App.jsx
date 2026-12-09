import { useReducer, useState } from 'react';
import { CONNECTION, createInitialState } from './data/mock.js';
import { consentReducer, formatDate, makeToken, unsaved, unsubmitted } from './data/consent.js';
import ObligationTable from './components/ObligationTable.jsx';
import ResourceDialog from './components/ResourceDialog.jsx';
import ArtefactDialog from './components/ArtefactDialog.jsx';
import Dialog from './components/Dialog.jsx';
import Status from './components/Status.jsx';

const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export default function App() {
  const [state, dispatch] = useReducer(consentReducer, undefined, createInitialState);
  const [role, setRole] = useState('host');
  const [open, setOpen] = useState(null); // { type: 'resource' | 'artefact' | 'revoke', id }
  const [message, setMessage] = useState('');

  const { host, guest } = CONNECTION;
  const isHost = role === 'host';
  const me = isHost ? host : guest;
  const other = isHost ? guest : host;
  const revoked = Boolean(state.revoked);
  const waiting = isHost ? unsubmitted(state).length : unsaved(state).length;
  const sharedCount = state.obligations.filter((o) => o.shared).length;
  const current = state.obligations.find((o) => o.id === open?.id);
  const close = () => setOpen(null);

  const changeRole = (next) => {
    setRole(next);
    setMessage('');
  };

  const submit = () => {
    const ready = unsubmitted(state);
    const tokens = Object.fromEntries(ready.map((o) => [o.id, makeToken()]));
    dispatch({ type: 'submit', role, tokens, on: formatDate() });
    setMessage(`${count(ready.length, 'consent artefact')} sent to ${other.name}.`);
  };

  const save = () => {
    const n = unsaved(state).length;
    dispatch({ type: 'save', role });
    setMessage(`${count(n, 'decision')} saved.`);
  };

  const revoke = () => {
    dispatch({ type: 'revoke', role, on: formatDate() });
    setMessage('');
    close();
  };

  const reset = () => {
    dispatch({ type: 'reset', state: createInitialState() });
    changeRole('host');
  };

  return (
    <>
      <header className="header">
        <div className="wrap header-row">
          <div>
            <div className="logo">AnumatiDPI</div>
            <div className="small">Signed in as {me.name}</div>
          </div>
          <fieldset className="role">
            <legend className="small">View as</legend>
            {['host', 'guest'].map((r) => (
              <label key={r}>
                <input type="radio" name="role" checked={role === r} onChange={() => changeRole(r)} />
                {r === 'host' ? 'Host' : 'Guest'}
              </label>
            ))}
          </fieldset>
        </div>
      </header>

      <main className="wrap">
        <section className={revoked ? 'panel connection is-revoked' : 'panel connection'}>
          <div className="row-between">
            <div>
              <span className="small">Connection name</span>
              <h1>{CONNECTION.name}</h1>
            </div>
            <Status value={revoked ? 'revoked' : 'established'} />
          </div>

          <div className="direction">
            <div className="party">
              <span>
                <strong>{guest.name}</strong> <span className="tag">Guest</span>
              </span>
              <span className="small">{guest.locker}</span>
            </div>
            <span className="arrow">
              <span aria-hidden="true">→</span>
              <span className="sr-only">connects to</span>
            </span>
            <div className="party">
              <span>
                <strong>{host.name}</strong> <span className="tag">Host</span>
              </span>
              <span className="small">{host.locker}</span>
            </div>
          </div>

          {revoked ? (
            <p className="revoked-note" role="alert">
              Revoked by {CONNECTION[state.revoked.by].name} on {state.revoked.on}. All actions are disabled.
            </p>
          ) : (
            <button type="button" className="btn btn-danger" onClick={() => setOpen({ type: 'revoke' })}>
              Revoke connection
            </button>
          )}
        </section>

        <section className="panel">
          <div className="row-between">
            <h2>Host Obligations</h2>
            <span className="small">
              {sharedCount} of {state.obligations.length} shared
            </span>
          </div>
          <p className="small">
            {isHost
              ? `Select a resource from your locker for each obligation, then press Submit to send it to ${guest.name}.`
              : `View each consent artefact from ${host.name}, set its status, then press Save.`}
          </p>

          <ObligationTable
            obligations={state.obligations}
            isHost={isHost}
            disabled={revoked}
            onPick={(id) => setOpen({ type: 'resource', id })}
            onView={(id) => setOpen({ type: 'artefact', id })}
            onDecide={(id, value) => {
              setMessage('');
              dispatch({ type: 'decide', role, id, value });
            }}
          />

          <div className="actions">
            <output className="small">
              {message || (waiting ? `${count(waiting, 'change')} not ${isHost ? 'submitted' : 'saved'} yet` : '')}
            </output>
            <button
              type="button"
              className="btn btn-primary"
              disabled={revoked || !waiting}
              onClick={isHost ? submit : save}
            >
              {isHost ? 'Submit' : 'Save'}
            </button>
          </div>
        </section>

        <button type="button" className="link" onClick={reset}>
          Reset demo
        </button>
      </main>

      {open?.type === 'resource' && (
        <ResourceDialog
          obligation={current}
          onClose={close}
          onSelect={(resourceId) => {
            dispatch({ type: 'pick', role, id: current.id, resourceId });
            setMessage('');
            close();
          }}
        />
      )}

      {open?.type === 'artefact' && <ArtefactDialog obligation={current} onClose={close} />}

      {open?.type === 'revoke' && (
        <Dialog
          title="Revoke connection?"
          onClose={close}
          actions={
            <>
              <button type="button" className="btn" onClick={close}>
                Cancel
              </button>
              <button type="button" className="btn btn-danger-fill" onClick={revoke}>
                Revoke
              </button>
            </>
          }
        >
          <p>
            This closes the connection with <strong>{other.name}</strong> for both sides. Every action on this page
            will be disabled and anything not submitted or saved is lost. This cannot be undone.
          </p>
        </Dialog>
      )}
    </>
  );
}
