"""
Database configuration and models using SQLAlchemy + SQLite.
"""
from sqlalchemy import (
    create_engine, Column, Integer, String, Float,
    Text, DateTime, ForeignKey, JSON
)
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
import os

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./interview.db")

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}  # needed for SQLite
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


# ─── Models ───────────────────────────────────────────────────────────────────

class User(Base):
    """Represents an application user."""
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(200), unique=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    sessions = relationship("InterviewSession", back_populates="user")


class InterviewSession(Base):
    """Represents one complete interview session."""
    __tablename__ = "interview_sessions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    session_token = Column(String(64), unique=True, index=True)
    target_role = Column(String(200))
    status = Column(String(50), default="active")  # active | paused | completed
    difficulty = Column(String(20), default="medium")  # easy | medium | hard
    mode = Column(String(20), default="practice")      # practice | mock
    time_limit_seconds = Column(Integer, nullable=True) # per-question limit in mock mode
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)
    paused_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="sessions")
    resume = relationship("Resume", back_populates="session", uselist=False)
    questions = relationship("Question", back_populates="session")
    scores = relationship("Score", back_populates="session", uselist=False)


class Resume(Base):
    """Stores parsed resume data."""
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("interview_sessions.id"))
    filename = Column(String(255))
    raw_text = Column(Text)
    skills = Column(JSON)          # list of skill strings
    experience = Column(JSON)      # list of experience dicts
    education = Column(JSON)       # list of education dicts
    detected_role = Column(String(200))
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    session = relationship("InterviewSession", back_populates="resume")


class Question(Base):
    """Generated interview questions."""
    __tablename__ = "questions"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("interview_sessions.id"))
    question_text = Column(Text, nullable=False)
    question_type = Column(String(50))   # technical | behavioral
    category = Column(String(100))
    expected_keywords = Column(JSON)
    expected_answer = Column(Text, nullable=True)   # model answer for reveal
    hint = Column(Text, nullable=True)              # hint text
    difficulty = Column(String(20), default="medium")
    order_index = Column(Integer, default=0)

    session = relationship("InterviewSession", back_populates="questions")
    answer = relationship("Answer", back_populates="question", uselist=False)


class Answer(Base):
    """User-submitted answers."""
    __tablename__ = "answers"

    id = Column(Integer, primary_key=True, index=True)
    question_id = Column(Integer, ForeignKey("questions.id"))
    answer_text = Column(Text)
    input_type = Column(String(20), default="text")
    audio_path = Column(String(500), nullable=True)
    submitted_at = Column(DateTime, default=datetime.utcnow)
    time_taken_seconds = Column(Integer, nullable=True)  # how long user took
    hint_used = Column(Integer, default=0)               # 0 or 1

    # Evaluation results
    content_score = Column(Float, nullable=True)
    sentiment_score = Column(Float, nullable=True)
    confidence_score = Column(Float, nullable=True)
    final_score = Column(Float, nullable=True)
    feedback = Column(Text, nullable=True)
    strengths = Column(JSON, nullable=True)
    weaknesses = Column(JSON, nullable=True)
    suggestions = Column(JSON, nullable=True)
    sentiment_label = Column(String(50), nullable=True)

    question = relationship("Question", back_populates="answer")


class Score(Base):
    """Aggregate session scores."""
    __tablename__ = "scores"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("interview_sessions.id"))
    overall_score = Column(Float)
    avg_content_score = Column(Float)
    avg_sentiment_score = Column(Float)
    avg_confidence_score = Column(Float)
    total_questions = Column(Integer)
    answered_questions = Column(Integer)
    hints_used = Column(Integer, default=0)
    summary_feedback = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

    session = relationship("InterviewSession", back_populates="scores")


class LeaderboardEntry(Base):
    """Leaderboard — one entry per completed session."""
    __tablename__ = "leaderboard"

    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("interview_sessions.id"), unique=True)
    player_name = Column(String(100), default="Anonymous")
    target_role = Column(String(200))
    difficulty = Column(String(20), default="medium")
    overall_score = Column(Float)
    answered_questions = Column(Integer)
    total_questions = Column(Integer)
    created_at = Column(DateTime, default=datetime.utcnow)


# ─── DB Helpers ───────────────────────────────────────────────────────────────

def create_tables():
    """Create all tables if they don't exist."""
    Base.metadata.create_all(bind=engine)


def get_db():
    """FastAPI dependency: yields a DB session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
