# React + Vite

## Backend integration

Set `VITE_API_BASE_URL` to the Laravel API URL (default: `http://localhost:8000/api`). Set the Laravel `FRONTEND_URL` to the frontend origin (default: `http://localhost:5173`) for CORS. The catalog loads vehicles and categories from `/vehicles` and `/categories`; checkout creates a rental through `/rentals`, and the payment dialog submits multipart form data to `/payments`.

Authenticated customer requests require a Sanctum bearer token in `localStorage` under `auth_token`. The checkout sends `items` containing `vehicle_id`, `start_date`, and `end_date` for each rented unit, plus the customer's contact and pickup details in `notes`. Payment amounts are calculated by the backend; the browser only uploads the payment method and proof image.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
