# React + Vite

## Connecting to Strapi

The latest content cards are loaded from Strapi's published Articles API
(`GET /api/articles`). Start the Strapi backend on port `1337`, or set
`VITE_STRAPI_URL` in a frontend `.env` file to the backend's base URL, for example:

```env
VITE_STRAPI_URL=http://localhost:1337
```

In Strapi, open **Settings → Users & Permissions Plugin → Roles → Public** and
enable **Article → find**, then save. Make sure the articles are published.
The example seed script also grants this permission when it imports its example
data.

For Netlify, deploy the repository root; the root `netlify.toml` configures the
frontend subdirectory automatically. Set `VITE_STRAPI_URL` in Netlify to the
public Railway backend URL (without a trailing slash).

For Vercel, import the repository and set the project **Root Directory** to
`frontend/react-frontend`. Vercel will detect Vite and use the existing build
script. Set `VITE_STRAPI_URL` in the Vercel project’s environment variables to
the public Strapi backend URL (without a trailing slash), then redeploy. The
included `vercel.json` keeps client-side routes working on direct visits.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
