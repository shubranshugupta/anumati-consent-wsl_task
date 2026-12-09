# AnumatiDPI: Consent Connection

A React app for the consent flow on the connection **"Felicitation between Kaveri and LIC Insurance"**.
LIC Insurance is the **Host** and Kaveri Hospital is the **Guest**. No real data is exchanged: the two sides
exchange consent artefacts, each linked to the data by a token. All data is mocked and there is no backend.

**Demo video:** [`media/web-demo.mp4`](media/web-demo.mp4) (1.5 min, no sound)

![Host view](media/web-1-host.png)

## Run the web app

Needs Node 20 or later.

```bash
cd web
npm install
npm run dev      # open http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app on port 5173. Refresh the page after editing a file. |
| `npm test` | Runs the business-rule tests. |
| `npm run build` | Builds to `web/dist`. You can open `web/dist/index.html` straight in a browser. |

## Try it

1. As **Host**, press **Select resource** on each obligation, pick a file and press **Submit**.
2. Switch to **Guest**, press **View** to see the data token, set **Approved** or **Rejected** and press **Save**.
3. Switch back to **Host** to see the Guest's decisions.
4. Press **Revoke connection** and confirm. Every action on the page is now disabled.

State is kept in memory. **Reset demo** or a page reload starts again.

## Requirements covered

| Requirement | Where to see it |
| --- | --- |
| Host / Guest switch | "View as" in the header |
| Connection name, direction, status badge | Connection panel (Established / Revoked) |
| Host Obligations, Select Resource popup, Submit | Host view: "Select resource" in each row, then Submit |
| Consent artefact View with data token | "View" in each row shows a `tok_...` token, never the file |
| Approve / Reject with Save, colour-coded status | Guest view: "Your decision" dropdown, then Save |
| Revoke with confirmation, then all actions disabled | "Revoke connection" |
| Mobile-friendly | Below 720 px each obligation becomes its own block, with 44 px buttons |

| Guest after saving | Phone width |
| --- | --- |
| ![Guest view after saving](media/web-4-guest-saved.png) | ![Phone width](media/web-7-phone-width.png) |

## How it is built

- **React 19**, bundled with **esbuild** to keep dependencies small. Plain CSS, no UI library.
- `web/src/data/consent.js` is one pure reducer that holds every rule:
  - Only the Host can pick and submit. Only the Guest can approve or reject, and only after submission.
  - A decision counts only after Save.
  - Submitting a different file issues a new token and sets the status back to Pending.
  - The Guest sees only what was submitted, never the Host's unsent choice.
  - A revoked connection ignores every action, even if a button were left enabled.
- Statuses always carry a text label as well as a colour.

```text
web/
  src/App.jsx                  page layout and actions
  src/components/              ObligationTable, ResourceDialog, ArtefactDialog, Dialog, Status
  src/data/mock.js             mock connection, lockers, obligations and files
  src/data/consent.js          business rules (reducer)
  test/consent.test.js         rule tests
media/                         screenshots and demo video
```

## Mock data

Everything is in `web/src/data/mock.js`:

- Lockers: *Kaveri Patient Data Locker* (Guest) and *LIC Health Claims Locker* (Host).
- Three Host obligations: Pre-Authorisation Letter, Policy Coverage Details and Claim Settlement Advice. Each
  has a purpose, a transaction type (Share or View only), an end date and conditions.
- Five files in LIC's locker to choose from, such as *Cashless Pre-Authorisation PA-4471*.
