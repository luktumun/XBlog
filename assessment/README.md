# XBlog Cypress assessment

This folder contains the Cypress project and support commands used by the
frontend and backend integration tests. Run it against a local client and an
isolated test backend/database.

From the repository root, install the Cypress dependency:

```sh
npm install --prefix assessment
```

Configure `server/.env` for an isolated test database:

```sh
NODE_ENV=test
GOOGLE_AUTH_TEST_MOCK=true
MONGODB_URI=<test-database-connection-string>
JWT_SECRET=<test-only-secret>
```

Start the backend and client in separate terminals:

```sh
npm start --prefix server
npm start --prefix client
```

Then run Cypress in headless mode or open its interactive runner:

```sh
npm run cy:run --prefix assessment
npm run cy:open --prefix assessment
```

`CYPRESS_BASE_URL` and `CYPRESS_BACKEND_URL` can override the local URLs. The
Google API test uses the backend's test-only profile mock; it does not perform
a live Google sign-in. Never enable that mock on a production backend.
