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

## Hostinger Linux deployment

If startup reports a missing `GLIBC_*` version for `better_sqlite3.node`, the installed prebuilt addon is newer than the server's glibc. Build the addon on the Hostinger machine instead of uploading `node_modules` from another Linux environment. In the Hostinger app directory, run:

```sh
npm run rebuild:sqlite
```

Then restart the Node.js app. If this command reports missing `make`, `g++`, Python, or Node headers, the hosting environment does not provide the toolchain needed to compile native addons; ask Hostinger to enable it or use a server image with a compatible glibc. Re-run the command after each dependency reinstall or deployment that replaces `node_modules`.
