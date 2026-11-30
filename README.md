# Nexworkia

Nexworkia is a web application for job searching and hiring. Employees can browse jobs and manage their profiles, while employers can publish job postings and find candidates.

## Features

### For employees

- Browse, search, and filter job postings.
- View job details.
- Create a profile with skills, languages, experience, education, and a resume link.
- Edit personal and professional information.
- Use the job application form.

### For employers

- Create and manage job postings.
- Edit and delete their job postings.
- Search for and view employee profiles.
- Use the interview invitation form.
- Edit their company profile.

The job application and interview invitation forms are currently UI-only; submission is not connected to the API yet.

## Tech stack

- Vue 3 and TypeScript
- Vite
- Vue Router
- Pinia
- Axios
- Vitest

## Requirements

- Node.js `^22.18.0` or `>=24.12.0`
- npm

## Getting started

```sh
git clone https://github.com/genaMV-dev/nexworkia.git
cd nexworkia
npm ci
npm run dev
```

Vite prints the local application URL in the terminal after startup.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run type-check` | Check TypeScript and Vue types |
| `npm run build` | Check types and create a production build |
| `npm run preview` | Preview the production build locally |
| `npm run test:unit -- --run` | Run unit tests once |
| `npm run lint` | Run Oxlint and ESLint with automatic fixes |
| `npm run format` | Format files in `src/` with Prettier |

## API

The backend is maintained in a separate repository: [genaMV-dev/nexworkia-backend](https://github.com/genaMV-dev/nexworkia-backend).

The API base URL is currently configured in `src/lib/axios.ts`:

```text
https://nexworkia-backend.onrender.com
```

To connect to a different backend, update the `baseURL` in that file. Authenticated requests use an access token and cookies; when a request returns `401`, an interceptor attempts to refresh the session.

## Project structure

```text
src/
├── assets/       # Images and other assets
├── components/   # Reusable components and forms
├── data/         # Local data
├── lib/          # Axios, session refresh, and utilities
├── pages/        # Application pages
├── router/       # Routes and route guards
├── services/     # API services for authentication, users, and jobs
├── stores/       # Pinia stores
└── types/        # TypeScript types
```
