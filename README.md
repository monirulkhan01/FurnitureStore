# FurniStore

A server-rendered furniture store management app built with Node.js, Express 5, EJS, and SQLite.

## Requirements

- Node.js 22.13 or newer
- npm

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. The SQLite database and uploaded files are created under `data/` automatically.

## Demo accounts

All demo accounts use password `demo123`:

- `admin` — manage inventory, customers, and customer documents
- `business` — store operations access
- `nusrat` — customer account, limited to Nusrat's documents and profile

The interface starts in Bengali. Use the language toggle in the header to switch between Bengali and English.

Set `SESSION_SECRET` to a long random value and configure HTTPS before production deployment. Demo accounts are only for local evaluation; replace or remove them before deployment.
