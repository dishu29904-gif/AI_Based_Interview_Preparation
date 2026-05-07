"""
AI Interview Preparation & Evaluation System — FastAPI Backend
Entry point: uvicorn main:app --reload --port 8000
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from database import create_tables
from routers import resume, questions, answers, evaluation, results
from routers.leaderboard import router as leaderboard_router
from routers.session_mgmt import router as session_router

# ─── App setup ────────────────────────────────────────────────────────────────

app = FastAPI(
    title="AI Interview Preparation & Evaluation System",
    description="Upload your resume, get AI-generated questions, answer them, and receive detailed feedback.",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# CORS — allow React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",   # Vite dev server
        "http://localhost:3000",   # CRA dev server
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ──────────────────────────────────────────────────────────────────

app.include_router(resume.router)
app.include_router(questions.router)
app.include_router(answers.router)
app.include_router(evaluation.router)
app.include_router(results.router)
app.include_router(leaderboard_router)
app.include_router(session_router)


# ─── Startup ──────────────────────────────────────────────────────────────────

@app.on_event("startup")
def on_startup():
    """Initialize database tables on startup."""
    create_tables()
    print("✅ Database tables created/verified")
    print("🚀 AI Interview System API running at http://localhost:8000")
    print("📖 API docs at http://localhost:8000/api/docs")


# ─── Health check ─────────────────────────────────────────────────────────────

@app.get("/api/health")
def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "service": "AI Interview Preparation & Evaluation System",
        "version": "1.0.0"
    }


@app.get("/")
def root():
    return {"message": "AI Interview System API. Visit /api/docs for documentation."}
