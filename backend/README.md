# NeuralLearn — High-Performance Python Backend (FastAPI + Async SQLAlchemy)

Modern, production-grade asynchronous Python backend refactored from Node/Express for NeuralLearn LMS.

## 🚀 Key Architectural Features
- **FastAPI**: Async, high performance, automatic OpenAPI / Swagger documentation (`http://localhost:5000/docs`).
- **SQLAlchemy 2.0 (Async)**: Dual-database support. Runs instantly with SQLite for zero-config local testing, and switches seamlessly to **PostgreSQL** via `asyncpg` with zero code changes.
- **Pydantic v2**: Strict, high-speed request and response validation.
- **JWT & Password Security**: Secure Argon2/Bcrypt password hashing with standard OAuth2 / Bearer token authentication.
- **Full Compatibility**: 100% drop-in replacement for the existing frontend (same endpoint paths, query params, models, and response formats).

---

## 🛠️ Quick Start

### 1. Environment Setup
```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Default `DATABASE_URL` is configured to `sqlite+aiosqlite:///./neurallearn.db`.  
When ready for PostgreSQL, simply set:
```env
DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/neurallearn
```

### 3. Seed Database
Seed with demo data (Admin, Instructor, Student, Courses, Progress, Jobs, and Community posts):
```bash
python -m app.seed
```
**Default Credentials:**
- **Admin**: `admin@neurallearn.io` / `password123`
- **Instructor**: `sarah@neurallearn.io` / `password123`
- **Student**: `alex@neurallearn.io` / `password123`

### 4. Run the API Server
```bash
uvicorn app.main:app --host 0.0.0.0 --port 5000 --reload
```
Interactive Swagger API documentation:
👉 **`http://localhost:5000/docs`**

---

## 📁 Project Structure
```
backend/
├── app/
│   ├── api/
│   │   ├── auth.py          # /api/auth (register, login, getMe, updateMe, updatePassword)
│   │   ├── courses.py       # /api/courses (CRUD, featured, enroll, reviews)
│   │   ├── progress.py      # /api/progress (completion tracking, time spent, notes)
│   │   ├── users.py         # /api/users (admin management, notifications, resume)
│   │   ├── jobs.py          # /api/jobs (postings, applications)
│   │   ├── community.py     # /api/community (posts, comments, likes)
│   │   ├── analytics.py     # /api/analytics (admin & student analytics dashboards)
│   │   ├── health.py        # / and /api/health
│   │   └── deps.py          # Auth & Role verification dependencies
│   ├── core/
│   │   └── security.py      # Password hashing, JWT token generation & verification
│   ├── models/              # SQLAlchemy Async Models (User, Course, Progress, Job, Post)
│   ├── schemas/             # Pydantic v2 validation models
│   ├── config.py            # Pydantic Settings
│   ├── database.py          # Async engine & sessionmaker
│   ├── main.py              # FastAPI application & CORS
│   └── seed.py              # Database seeder script
├── requirements.txt         # Dependencies
├── Dockerfile               # Production container image
└── README.md
```
