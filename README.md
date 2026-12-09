# Inventory Management System

A responsive web application for managing product inventory. It includes authenticated access, role-based controls for inventory changes, and product management views.

## Features

- User registration and login
- Protected application routes
- Admin-only product creation and editing
- Dashboard inventory metrics, stock status, stock transactions, and category assignment
- Dashboard, inventory, product detail, and category views
- Responsive desktop and mobile navigation
- Local REST-style development data service

## Built with

- React 19 and Vite
- React Router
- Tailwind CSS 4
- Lucide React and SweetAlert2
- JSON Server

## Getting started

Install a current LTS version of [Node.js](https://nodejs.org/), then install project dependencies:

```bash
npm install
```

Start the local data service in one terminal:

```bash
npm run server
```

It runs at `http://localhost:5002` and uses `data/product.json`.

In a second terminal, start the application:

```bash
npm run dev
```

Open the address Vite displays, usually `http://localhost:5173`.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the development server. |
| `npm run server` | Starts JSON Server on port 5002. |
| `npm run build` | Creates the production build. |
| `npm run preview` | Previews the production build locally. |
| `npm run lint` | Runs ESLint checks. |

## Routes

| Route | Description |
| --- | --- |
| `/login` | Sign-in page. |
| `/register` | Account registration page. |
| `/` | Protected dashboard. |
| `/products` | Product inventory. |
| `/products/add` | Admin-only product creation. |
| `/products/:id` | Product details. |
| `/products/:id/edit` | Admin-only product editor. |
| `/categories` | Product categories. |
| `/categories/:id` | Category details and products in that category. |
| `/categories/add` | Admin-only category creation. |
| `/categories/:id/edit` | Admin-only category editor. |

## Project structure

```text
src/
├── components/   # Shared UI and route guards
├── hooks/        # Product and category data hooks
├── layout/       # Main authenticated app layout
├── pages/        # Login, register, dashboard, and inventory pages
├── services/     # Product and category API requests
├── styles/       # Design-system helpers
├── utils/        # Inventory calculation helpers
├── App.jsx       # Router configuration
└── index.css     # Global styles and Tailwind theme

data/
└── product.json  # Local development data
```

## Development note

JSON Server is for local development only. A production deployment should use a secured backend with persistent storage, server-side validation, and enforced authentication and authorization.

## License

This project is private and is not currently licensed for external use.
