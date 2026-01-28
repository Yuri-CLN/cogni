# CogDebrief - Cognitive Debriefing Management System

A full-stack React + Python application for managing cognitive debriefing projects, based on the prototype specification.

## Tech Stack

### Frontend
This repository contains two frontend implementations:

1. **Vite MVP** (`frontend/`) - Original MVP implementation
   - React 18+ with TypeScript
   - Vite for build tooling
   - React Router v6 for routing
   - Tailwind CSS for styling
   - SurveyJS for interview guide design
   - Lucide React for icons
   - Sonner for toast notifications

2. **Next.js Frontend** (`frontend-next/`) - New implementation based on Hermes design system
   - Next.js 15+ with TypeScript
   - React 19+ with Server Components
   - Design system from Hermes project
   - Mock authentication for local development
   - Runs on port 3004 under `/cogdebrief` path

### Backend
- FastAPI (Python)
- Pydantic for data validation
- JSON file storage (can be upgraded to database)

## Project Structure

```
CogDebrief/
├── frontend/          # Vite MVP React application
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── contexts/     # React contexts
│   │   ├── hooks/        # Custom hooks
│   │   ├── lib/         # Utilities
│   │   ├── types/       # TypeScript types
│   │   └── data/        # Static data
│   ├── package.json
│   └── vite.config.ts
├── frontend-next/     # Next.js frontend (based on Hermes design system)
│   ├── src/
│   │   ├── app/          # Next.js app router pages
│   │   │   └── design-system/  # Design system showcase
│   │   ├── _reference/   # Reference pages from Hermes (for refactoring)
│   │   ├── components/   # Shared components
│   │   ├── config/       # Configuration
│   │   └── ...
│   ├── package.json
│   ├── next.config.ts
│   └── .env.local.example
├── backend/           # FastAPI application
│   ├── main.py        # FastAPI app
│   └── data/          # JSON data storage (created at runtime)
├── requirements.txt   # Python dependencies
└── README.md
```

## Quick Start

The easiest way to get started is using the development bootstrap script:

```bash
./dev.sh
```

This script will:
- Check for required prerequisites (Python 3.9+, pip, bun, iTerm2)
- Create a Python virtual environment and install backend dependencies
- Install frontend dependencies using bun
- Start both backend and frontend servers in separate iTerm2 tabs

**Prerequisites:**
- Python 3.9+
- pip (usually comes with Python)
- [bun](https://bun.sh/) - JavaScript runtime and package manager
- iTerm2 (recommended) or any terminal

To install bun:
```bash
curl -fsSL https://bun.sh/install | bash
```

After running `./dev.sh`, the application will be available at:
- Vite Frontend: http://localhost:5173
- Backend API: http://localhost:8000
- API Documentation: http://localhost:8000/docs

### Next.js Frontend Setup

To run the Next.js frontend separately:

1. Navigate to frontend-next directory:
```bash
cd frontend-next
```

2. Install dependencies:
```bash
npm install
# or
bun install
```

3. Copy environment file (if not already present):
```bash
cp .env.local.example .env.local
```

4. Run the development server:
```bash
npm run dev
# or
bun run dev
```

The Next.js frontend will be available at:
- **http://localhost:3004/cogdebrief**

**Note:** The Next.js frontend uses mock authentication (`NEXT_PUBLIC_MOCK_AUTH=true`) for local development, so it doesn't require edev nginx or Athena authentication setup.

## Manual Setup Instructions

If you prefer to set up manually or the script doesn't work for your environment:

### Prerequisites
- Python 3.9+
- pip (usually comes with Python)
- [bun](https://bun.sh/) or Node.js 18+ with npm

### Backend Setup

1. Create a virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Run the backend server:
```bash
cd backend
uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`
API documentation: `http://localhost:8000/docs`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies (using bun):
```bash
bun install
```

Or using npm:
```bash
npm install
```

3. Run the development server:
```bash
bun run dev
```

Or using npm:
```bash
npm run dev
```

The Vite frontend will be available at `http://localhost:5173`

### Running Both Frontends Side-by-Side

You can run both frontends simultaneously:

1. **Vite MVP** (port 5173): Original MVP implementation
2. **Next.js Frontend** (port 3004): New implementation with design system

They don't conflict as they run on different ports. The Next.js frontend is served under `/cogdebrief` path.

## Features

### Implemented
- ✅ Project list view with filtering and search
- ✅ Project creation wizard (3 steps)
- ✅ Project detail/setup view with tabs
- ✅ Scale JSON upload and validation
- ✅ Document upload (placeholder)
- ✅ Participant demographic configuration
- ✅ Interview guide designer (SurveyJS placeholder)
- ✅ localStorage persistence
- ✅ Status management
- ✅ Project duplication and deletion

### API Endpoints

- `GET /api/projects` - List all projects
- `POST /api/projects` - Create a new project
- `GET /api/projects/{id}` - Get project details
- `PUT /api/projects/{id}` - Update project
- `DELETE /api/projects/{id}` - Delete project
- `POST /api/projects/{id}/scale` - Upload scale JSON
- `POST /api/projects/{id}/documents` - Upload document
- `GET /api/projects/{id}/documents` - List project documents
- `POST /api/projects/{id}/guides` - Save interview guide
- `GET /api/projects/{id}/guides` - Get interview guides
- `GET /api/projects/{id}/participants` - List participants
- `POST /api/projects/{id}/participants` - Create participant

## Development Notes

- The application currently uses **localStorage** in the frontend for data persistence (as per prototype spec)
- The backend API is fully implemented and ready for integration
- SurveyJS Creator integration requires the `survey-creator-react` package (already in dependencies)
- All data models match the specification document

## Future Enhancements

- Participant management views
- Interview conduct with SurveyJS Runner
- Audio upload and transcription
- Report generation
- Export features (PDF, Word)
- Multi-user authentication
