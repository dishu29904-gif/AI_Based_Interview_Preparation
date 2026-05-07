"""Results router — full results, history, PDF export."""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List
import io, textwrap
from datetime import datetime

from database import get_db, InterviewSession, Question, Answer, Score
from models.schemas import SessionResult, AnswerDetail, SessionSummary

router = APIRouter(prefix="/api/results", tags=["Results"])


def _build_answer_detail(q: Question, answer) -> AnswerDetail:
    return AnswerDetail(
        question_id=q.id,
        question_text=q.question_text,
        question_type=q.question_type,
        category=q.category,
        difficulty=q.difficulty or "medium",
        hint=q.hint,
        expected_answer=q.expected_answer,
        answer_text=answer.answer_text if answer else None,
        content_score=answer.content_score if answer else None,
        sentiment_score=answer.sentiment_score if answer else None,
        confidence_score=answer.confidence_score if answer else None,
        final_score=answer.final_score if answer else None,
        sentiment_label=answer.sentiment_label if answer else None,
        feedback=answer.feedback if answer else None,
        strengths=answer.strengths if answer else None,
        weaknesses=answer.weaknesses if answer else None,
        suggestions=answer.suggestions if answer else None,
        time_taken_seconds=answer.time_taken_seconds if answer else None,
        hint_used=answer.hint_used if answer else 0,
    )


@router.get("/history", response_model=List[SessionSummary])
def get_history(limit: int = 20, db: Session = Depends(get_db)):
    sessions = (
        db.query(InterviewSession)
        .order_by(InterviewSession.created_at.desc())
        .limit(limit).all()
    )
    result = []
    for s in sessions:
        score = db.query(Score).filter(Score.session_id == s.id).first()
        result.append(SessionSummary(
            session_id=s.id,
            session_token=s.session_token,
            target_role=s.target_role or "Unknown",
            difficulty=s.difficulty or "medium",
            mode=s.mode or "practice",
            overall_score=score.overall_score if score else None,
            status=s.status,
            created_at=s.created_at,
        ))
    return result


@router.get("/{session_id}", response_model=SessionResult)
def get_results(session_id: int, db: Session = Depends(get_db)):
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    questions = (
        db.query(Question)
        .filter(Question.session_id == session_id)
        .order_by(Question.order_index).all()
    )
    score = db.query(Score).filter(Score.session_id == session_id).first()

    answer_details = []
    for q in questions:
        answer = db.query(Answer).filter(Answer.question_id == q.id).first()
        answer_details.append(_build_answer_detail(q, answer))

    return SessionResult(
        session_id=session.id,
        session_token=session.session_token,
        target_role=session.target_role or "Unknown",
        difficulty=session.difficulty or "medium",
        mode=session.mode or "practice",
        status=session.status,
        overall_score=score.overall_score if score else None,
        avg_content_score=score.avg_content_score if score else None,
        avg_sentiment_score=score.avg_sentiment_score if score else None,
        avg_confidence_score=score.avg_confidence_score if score else None,
        total_questions=score.total_questions if score else len(questions),
        answered_questions=score.answered_questions if score else 0,
        hints_used=score.hints_used if score else 0,
        summary_feedback=score.summary_feedback if score else None,
        answers=answer_details,
        created_at=session.created_at,
        completed_at=session.completed_at,
    )


@router.get("/export/pdf/{session_id}")
def export_pdf(session_id: int, db: Session = Depends(get_db)):
    """Generate and stream a plain-text PDF-style report for the session."""
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    questions = (
        db.query(Question)
        .filter(Question.session_id == session_id)
        .order_by(Question.order_index).all()
    )
    score = db.query(Score).filter(Score.session_id == session_id).first()

    # Build plain-text report (used as PDF content via browser print)
    lines = []
    lines.append("=" * 70)
    lines.append("        AI INTERVIEW PREPARATION & EVALUATION SYSTEM")
    lines.append("                    PERFORMANCE REPORT")
    lines.append("=" * 70)
    lines.append(f"  Role       : {session.target_role}")
    lines.append(f"  Difficulty : {(session.difficulty or 'medium').upper()}")
    lines.append(f"  Mode       : {(session.mode or 'practice').upper()}")
    lines.append(f"  Date       : {session.created_at.strftime('%B %d, %Y %H:%M')}")
    lines.append(f"  Status     : {session.status.upper()}")
    lines.append("=" * 70)

    if score:
        lines.append("")
        lines.append("  OVERALL SCORES")
        lines.append("-" * 40)
        lines.append(f"  Overall Score    : {score.overall_score:.1f} / 10")
        lines.append(f"  Content Quality  : {score.avg_content_score:.1f} / 10  (50%)")
        lines.append(f"  Confidence       : {score.avg_confidence_score:.1f} / 10  (30%)")
        lines.append(f"  Sentiment        : {score.avg_sentiment_score:.1f} / 10  (20%)")
        lines.append(f"  Questions        : {score.answered_questions}/{score.total_questions} answered")
        if score.hints_used:
            lines.append(f"  Hints Used       : {score.hints_used}")
        lines.append("")
        lines.append("  SUMMARY")
        lines.append("-" * 40)
        for line in textwrap.wrap(score.summary_feedback or "", 66):
            lines.append(f"  {line}")

    lines.append("")
    lines.append("=" * 70)
    lines.append("  QUESTION-BY-QUESTION ANALYSIS")
    lines.append("=" * 70)

    for i, q in enumerate(questions, 1):
        answer = db.query(Answer).filter(Answer.question_id == q.id).first()
        lines.append("")
        lines.append(f"  Q{i}. [{q.question_type.upper()}] [{(q.difficulty or 'medium').upper()}] {q.category}")
        lines.append("-" * 70)
        for line in textwrap.wrap(q.question_text, 66):
            lines.append(f"  {line}")

        if answer and answer.answer_text:
            lines.append("")
            lines.append("  YOUR ANSWER:")
            for line in textwrap.wrap(answer.answer_text, 66):
                lines.append(f"    {line}")

            if answer.final_score is not None:
                lines.append("")
                lines.append(f"  SCORES: Content={answer.content_score:.1f}  "
                              f"Confidence={answer.confidence_score:.1f}  "
                              f"Sentiment={answer.sentiment_score:.1f}  "
                              f"Final={answer.final_score:.1f}/10")
                if answer.sentiment_label:
                    lines.append(f"  TONE: {answer.sentiment_label.upper()}")
                if answer.hint_used:
                    lines.append("  [HINT WAS USED]")

            if answer.feedback:
                lines.append("")
                lines.append("  FEEDBACK:")
                for line in textwrap.wrap(answer.feedback, 66):
                    lines.append(f"    {line}")

            if answer.strengths:
                lines.append("  STRENGTHS: " + " | ".join(answer.strengths[:3]))
            if answer.weaknesses:
                lines.append("  WEAKNESSES: " + " | ".join(answer.weaknesses[:3]))
            if answer.suggestions:
                lines.append("  SUGGESTIONS:")
                for s in answer.suggestions[:3]:
                    for line in textwrap.wrap(s, 62):
                        lines.append(f"    → {line}")
        else:
            lines.append("  [NOT ANSWERED]")

        if q.expected_answer:
            lines.append("")
            lines.append("  MODEL ANSWER:")
            for line in textwrap.wrap(q.expected_answer, 66):
                lines.append(f"    {line}")

    lines.append("")
    lines.append("=" * 70)
    lines.append("  Generated by AI Interview Preparation & Evaluation System")
    lines.append(f"  {datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC')}")
    lines.append("=" * 70)

    content = "\n".join(lines)
    buf = io.BytesIO(content.encode("utf-8"))

    return StreamingResponse(
        buf,
        media_type="text/plain",
        headers={
            "Content-Disposition": f"attachment; filename=interview_report_session_{session_id}.txt",
            "Content-Length": str(len(content.encode("utf-8"))),
        }
    )
