# Preventive Maintenance Management System (PMMS)

A full-stack preventive maintenance management system built with a React frontend and an Express/MongoDB backend.

## Project structure

- `backend/` - Node.js/Express backend API
- `frontend/` - React frontend application
- `.gitignore` - ignores `node_modules` and workspace settings
- `prd.md` - product requirements document

## Requirements

- Node.js 18+ recommended
- npm

## Setup

### Backend

```bash
cd backend
npm install
```

### Frontend

```bash
cd frontend
npm install
```

## Running the app

### Start backend

```bash
cd backend
npm run dev
```

This starts the backend server using `nodemon` and watches for changes.

### Start frontend

```bash
cd frontend
npm run dev
```

This starts the Vite development server for the React app.

## Build frontend for production

```bash
cd frontend
npm run build
```

## Preview production build

```bash
cd frontend
npm run preview
```

## Notes

- The backend currently uses `mongodb-memory-server` for development and testing.
- Make sure the backend server is running before using the frontend app.
- Ensure your `.gitignore` excludes `node_modules` and local IDE settings.

## License

This project does not include a license file. Add one if you want to share it publicly.
