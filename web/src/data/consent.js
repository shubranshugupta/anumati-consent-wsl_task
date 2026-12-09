// Business rules for the connection. The UI only dispatches actions and this
// reducer decides what is allowed, so a stray click cannot break a rule.

/** Obligations where the host picked a resource that is not submitted yet. */
export const unsubmitted = (state) =>
  state.obligations.filter((o) => o.picked && o.picked !== o.shared?.resourceId);

/** Obligations where the guest chose Approved / Rejected but has not saved. */
export const unsaved = (state) => state.obligations.filter((o) => o.draft);

export const makeToken = () => {
  let hex = '';
  for (let i = 0; i < 16; i += 1) hex += Math.floor(Math.random() * 16).toString(16);
  return `tok_${hex}`;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const formatDate = (d = new Date()) =>
  `${String(d.getDate()).padStart(2, '0')} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;

const DECISIONS = ['approved', 'rejected'];
const each = (state, fn) => ({ ...state, obligations: state.obligations.map(fn) });

export function consentReducer(state, action) {
  if (action.type === 'reset') return action.state;
  // No data flows over a revoked connection, so nothing else is accepted.
  if (state.revoked) return state;

  const { role } = action;
  switch (action.type) {
    // Host links a resource from its locker to one obligation.
    case 'pick':
      if (role !== 'host') return state;
      return each(state, (o) => (o.id === action.id ? { ...o, picked: action.resourceId } : o));

    // Host sends every new pick. Each gets a fresh token and waits for the guest again.
    case 'submit': {
      if (role !== 'host') return state;
      const ids = new Set(unsubmitted(state).map((o) => o.id));
      return each(state, (o) =>
        ids.has(o.id)
          ? {
              ...o,
              shared: { resourceId: o.picked, token: action.tokens[o.id], on: action.on },
              status: 'pending',
              draft: null,
            }
          : o,
      );
    }

    // Guest chooses Approved / Rejected for a shared artefact. Not final until Save.
    case 'decide':
      if (role !== 'guest' || !DECISIONS.includes(action.value)) return state;
      return each(state, (o) =>
        o.id === action.id && o.shared
          ? { ...o, draft: action.value === o.status ? null : action.value }
          : o,
      );

    case 'save':
      if (role !== 'guest') return state;
      return each(state, (o) => (o.draft ? { ...o, status: o.draft, draft: null } : o));

    // Either side can revoke. Unsent picks and unsaved decisions are dropped.
    case 'revoke':
      return {
        ...each(state, (o) => ({ ...o, picked: o.shared?.resourceId ?? null, draft: null })),
        revoked: { by: role, on: action.on },
      };

    default:
      return state;
  }
}
