# 🚀 LeadForge AI

**The intelligent B2B growth platform connecting businesses, suppliers, and creators.**

## Architecture

```
leadforge-ai/
├── frontend/          # React + Vite + TypeScript + Tailwind CSS v4
│   ├── src/
│   │   ├── components/  # UI components (shadcn/ui + custom)
│   │   ├── pages/       # Page-level components
│   │   ├── stores/      # Zustand state management
│   │   ├── lib/         # Utilities and API client
│   │   └── types/       # TypeScript definitions
│   └── ...
├── backend/           # FastAPI + SQLAlchemy + PostgreSQL
│   ├── app/
│   │   ├── core/        # Config, database, security
│   │   ├── auth/        # Authentication module
│   │   ├── business/    # Business Finder (Phase 2)
│   │   ├── supplier/    # Supplier Finder (Phase 2)
│   │   ├── creator/     # Creator Hub (Phase 2)
│   │   └── messaging/   # Real-time messaging (Phase 3)
│   └── ...
└── docker-compose.yml # PostgreSQL container
```

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.11+
- Docker (for PostgreSQL)

### 1. Start Database
```bash
docker compose up -d
```

### 2. Backend
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate    # Windows
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

### Access
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/api/docs

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, TypeScript, Vite, Tailwind CSS v4, shadcn/ui, Motion, React Router v7 |
| Backend | FastAPI, SQLAlchemy 2.0 (async), PostgreSQL, Alembic |
| Auth | JWT (access + refresh tokens), bcrypt, role-based access |
| State | Zustand |
| Icons | Lucide React |

## License

Proprietary — All rights reserved.
