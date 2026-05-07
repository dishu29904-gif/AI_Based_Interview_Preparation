"""
Session management router — pause, resume, progress tracking.
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List

from database import get_db, InterviewSession, Question, Answer, Score
from models.schemas import SessionPauseResponse

router = APIRouter(prefix="/api/session", tags=["Session"])


@router.post("/pause/{session_id}", response_model=SessionPauseResponse)
def pause_session(session_id: int, db: Session = Depends(get_db)):
    """Pause an active session."""
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.status == "completed":
        raise HTTPException(status_code=400, detail="Cannot pause a completed session")

    session.status = "paused"
    session.paused_at = datetime.utcnow()
    db.commit()
    return SessionPauseResponse(session_id=session_id, status="paused", message="Session paused. You can resume anytime.")


@router.post("/resume/{session_id}", response_model=SessionPauseResponse)
def resume_session(session_id: int, db: Session = Depends(get_db)):
    """Resume a paused session."""
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session.status == "completed":
        raise HTTPException(status_code=400, detail="Session already completed")

    session.status = "active"
    session.paused_at = None
    db.commit()
    return SessionPauseResponse(session_id=session_id, status="active", message="Session resumed. Good luck!")


@router.get("/progress/{session_id}")
def get_progress(session_id: int, db: Session = Depends(get_db)):
    """Get current progress for a session (for save/resume)."""
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    questions = db.query(Question).filter(Question.session_id == session_id).order_by(Question.order_index).all()
    answered_ids = set()
    answers_map = {}

    for q in questions:
        ans = db.query(Answer).filter(Answer.question_id == q.id).first()
        if ans and ans.answer_text:
            answered_ids.add(q.id)
            answers_map[q.id] = {
                "answer_id": ans.id,
                "answer_text": ans.answer_text,
                "input_type": ans.input_type,
                "hint_used": ans.hint_used or 0,
            }

    return {
        "session_id": session_id,
        "status": session.status,
        "difficulty": session.difficulty or "medium",
        "mode": session.mode or "practice",
        "time_limit_seconds": session.time_limit_seconds,
        "target_role": session.target_role,
        "total_questions": len(questions),
        "answered_count": len(answered_ids),
        "answered_question_ids": list(answered_ids),
        "answers_map": answers_map,
    }


@router.get("/analytics")
def get_analytics(db: Session = Depends(get_db)):
    """Cross-session analytics — score trends, weak areas, improvement over time."""
    sessions = (
        db.query(InterviewSession)
        .filter(InterviewSession.status == "completed")
        .order_by(InterviewSession.created_at.asc())
        .all()
    )

    trend = []
    role_scores: dict = {}
    category_scores: dict = {}

    for s in sessions:
        score = db.query(Score).filter(Score.session_id == s.id).first()
        if not score:
            continue

        trend.append({
            "session_id": s.id,
            "date": s.created_at.isoformat(),
            "role": s.target_role,
            "difficulty": s.difficulty or "medium",
            "overall": score.overall_score,
            "content": score.avg_content_score,
            "confidence": score.avg_confidence_score,
            "sentiment": score.avg_sentiment_score,
        })

        role = s.target_role or "Unknown"
        if role not in role_scores:
            role_scores[role] = []
        role_scores[role].append(score.overall_score)

        # Per-category scores
        questions = db.query(Question).filter(Question.session_id == s.id).all()
        for q in questions:
            ans = db.query(Answer).filter(Answer.question_id == q.id).first()
            if ans and ans.final_score is not None:
                cat = q.category or "General"
                if cat not in category_scores:
                    category_scores[cat] = []
                category_scores[cat].append(ans.final_score)

    # Compute averages
    role_avg = {r: round(sum(v)/len(v), 2) for r, v in role_scores.items() if v}
    cat_avg  = {c: round(sum(v)/len(v), 2) for c, v in category_scores.items() if v}

    # Weak areas = categories with avg < 5
    weak_areas = sorted(
        [(c, s) for c, s in cat_avg.items() if s < 5],
        key=lambda x: x[1]
    )

    return {
        "total_sessions": len(trend),
        "score_trend": trend,
        "role_averages": role_avg,
        "category_averages": cat_avg,
        "weak_areas": [{"category": c, "avg_score": s} for c, s in weak_areas],
        "improvement": round(trend[-1]["overall"] - trend[0]["overall"], 2) if len(trend) >= 2 else 0,
    }
