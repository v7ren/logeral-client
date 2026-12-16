# logeral-client

Login for Next.js apps, backed by a self-hosted [logeral-server](https://github.com/v7ren/logeral-server).

- `packages/logeral-auth`: the SDK. Login popup, session hook, middleware and Google sign-in routes.
- `src/`: a small example app with two protected pages, `/chat` and `/profile`.

> **Experimental.** This has not had a security audit. See also the [limits of the server](https://github.com/v7ren/logeral-server#limits).

## Run the example

Start logeral-server first; its README explains how. Then, with Node 20.9+:

```bash
npm install
cp .env.example .env.local
npm run dev
```

Create an application in the dashboard (http://localhost:3002) and put its publishable key in `.env.local` as `NEXT_PUBLIC_LOGERAL_PUBLISHABLE_KEY`. Then open http://localhost:3000.

For Google sign-in, either choose **Hosted** for the application in the dashboard, or set the `GOOGLE_*` variables and `LOGERAL_VERIFIED_LOGIN_SECRET` in `.env.local`.

Run the tests with `npm test`.

## Use the SDK in your own app

See [`packages/logeral-auth`](packages/logeral-auth/README.md).

## License

[MIT](LICENSE)
