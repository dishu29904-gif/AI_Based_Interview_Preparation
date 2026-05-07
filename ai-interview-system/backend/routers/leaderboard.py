"""
Leaderboard router.
POST /api/leaderboard/submit  — submit score to leaderboard
GET  /api/leaderboard         — get top scores
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from database import get_db, InterviewSession, Score, LeaderboardEntry
from models.schemas import LeaderboardEntryOut, LeaderboardSubmit

router = APIRouter(prefix="/api/leaderboard", tags=["Leaderboard"])


@router.post("/submit")
def submit_to_leaderboard(payload: LeaderboardSubmit, db: Session = Depends(get_db)):
    """Add a completed session to the leaderboard."""
    session = db.query(InterviewSession).filter(
        InterviewSession.id == payload.session_id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    score = db.query(Score).filter(Score.session_id == payload.session_id).first()
    if not score:
        raise HTTPException(status_code=400, detail="Session not evaluated yet")

    # Upsert leaderboard entry
    existing = db.query(LeaderboardEntry).filter(
        LeaderboardEntry.session_id == payload.session_id
    ).first()

    if existing:
        existing.player_name = payload.player_name
        existing.overall_score = score.overall_score
    else:
        entry = LeaderboardEntry(
            session_id=payload.session_id,
            player_name=payload.player_name,
            target_role=session.target_role or "Unknown",
            difficulty=session.difficulty or "medium",
            overall_score=score.overall_score,
            answered_questions=score.answered_questions,
            total_questions=score.total_questions,
        )
        db.add(entry)

    db.commit()
    return {"message": "Score submitted to leaderboard!", "score": score.overall_score}


@router.get("", response_model=List[LeaderboardEntryOut])
def get_leaderboard(
    role: str = None,
    difficulty: str = None,
    limit: int = 20,
    db: Session = Depends(get_db)
):
    """Get top leaderboard entries, optionally filtered by role/difficulty."""
    query = db.query(LeaderboardEntry)
    if role:
        query = query.filter(LeaderboardEntry.target_role == role)
    if difficulty:
        query = query.filter(LeaderboardEntry.difficulty == difficulty)

    entries = query.order_by(LeaderboardEntry.overall_score.desc()).limit(limit).all()

    result = []
    for rank, entry in enumerate(entries, 1):
        result.append(LeaderboardEntryOut(
            rank=rank,
            player_name=entry.player_name,
            target_role=entry.target_role,
            difficulty=entry.difficulty,
            overall_score=entry.overall_score,
            answered_questions=entry.answered_questions,
            total_questions=entry.total_questions,
            created_at=entry.created_at,
        ))
    return result
