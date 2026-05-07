"""
Evaluation router.
POST /api/evaluation/evaluate          — evaluate a single answer
POST /api/evaluation/evaluate-session  — evaluate all answers in a session
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime

from database import get_db, Answer, Question, InterviewSession, Score
from models.schemas import EvaluationRequest, EvaluationResult
from services.evaluator import compute_content_score, compute_final_score, generate_feedback
from services.sentiment import analyze_sentiment, analyze_confidence_from_text

router = APIRouter(prefix="/api/evaluation", tags=["Evaluation"])


def _evaluate_answer(answer: Answer, question: Question) -> EvaluationResult:
    """Core evaluation logic for a single answer."""
    answer_text = answer.answer_text or ""

    # 1. Content quality score
    content_score, matched_kw, missing_kw = compute_content_score(
        answer_text=answer_text,
        question_text=question.question_text,
        expected_keywords=question.expected_keywords or []
    )

    # 2. Sentiment analysis
    sentiment_score, sentiment_label = analyze_sentiment(answer_text)

    # 3. Confidence score (text-based)
    confidence_score = analyze_confidence_from_text(answer_text)

    # 4. Final weighted score
    final_score = compute_final_score(content_score, sentiment_score, confidence_score)

    # 5. Generate feedback
    feedback_data = generate_feedback(
        question_text=question.question_text,
        answer_text=answer_text,
        content_score=content_score,
        sentiment_score=sentiment_score,
        confidence_score=confidence_score,
        final_score=final_score,
        matched_keywords=matched_kw,
        missing_keywords=missing_kw,
        sentiment_label=sentiment_label
    )

    return EvaluationResult(
        answer_id=answer.id,
        question_id=question.id,
        content_score=content_score,
        sentiment_score=sentiment_score,
        confidence_score=confidence_score,
        final_score=final_score,
        sentiment_label=sentiment_label,
        feedback=feedback_data["feedback"],
        strengths=feedback_data["strengths"],
        weaknesses=feedback_data["weaknesses"],
        suggestions=feedback_data["suggestions"]
    )


@router.post("/evaluate", response_model=EvaluationResult)
def evaluate_answer(payload: EvaluationRequest, db: Session = Depends(get_db)):
    """Evaluate a single submitted answer."""
    answer = db.query(Answer).filter(Answer.id == payload.answer_id).first()
    if not answer:
        raise HTTPException(status_code=404, detail="Answer not found")

    question = db.query(Question).filter(Question.id == answer.question_id).first()
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    result = _evaluate_answer(answer, question)

    # Persist evaluation results to DB
    answer.content_score = result.content_score
    answer.sentiment_score = result.sentiment_score
    answer.confidence_score = result.confidence_score
    answer.final_score = result.final_score
    answer.sentiment_label = result.sentiment_label
    answer.feedback = result.feedback
    answer.strengths = result.strengths
    answer.weaknesses = result.weaknesses
    answer.suggestions = result.suggestions
    db.commit()

    return result


@router.post("/evaluate-session/{session_id}")
def evaluate_session(session_id: int, db: Session = Depends(get_db)):
    """
    Evaluate all answered questions in a session and compute aggregate scores.
    """
    session = db.query(InterviewSession).filter(
        InterviewSession.id == session_id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    questions = db.query(Question).filter(
        Question.session_id == session_id
    ).all()

    if not questions:
        raise HTTPException(status_code=400, detail="No questions found for this session")

    results = []
    for question in questions:
        answer = db.query(Answer).filter(
            Answer.question_id == question.id
        ).first()

        if answer and answer.answer_text:
            result = _evaluate_answer(answer, question)
            # Persist
            answer.content_score = result.content_score
            answer.sentiment_score = result.sentiment_score
            answer.confidence_score = result.confidence_score
            answer.final_score = result.final_score
            answer.sentiment_label = result.sentiment_label
            answer.feedback = result.feedback
            answer.strengths = result.strengths
            answer.weaknesses = result.weaknesses
            answer.suggestions = result.suggestions
            results.append(result)

    db.flush()

    if not results:
        raise HTTPException(status_code=400, detail="No answers to evaluate")

    # Compute aggregate scores
    avg_content = sum(r.content_score for r in results) / len(results)
    avg_sentiment = sum(r.sentiment_score for r in results) / len(results)
    avg_confidence = sum(r.confidence_score for r in results) / len(results)
    overall = compute_final_score(avg_content, avg_sentiment, avg_confidence)

    # Count total hints used
    total_hints = sum(
        (db.query(Answer).filter(Answer.question_id == q.id).first() or type('', (), {'hint_used': 0})()).hint_used or 0
        for q in questions
    )

    # Generate summary feedback
    if overall >= 8:
        summary = (
            f"Outstanding performance! Overall score: {overall:.1f}/10. "
            "You demonstrated strong technical knowledge and confident communication."
        )
    elif overall >= 6:
        summary = (
            f"Good performance with an overall score of {overall:.1f}/10. "
            "You covered most topics well. Focus on adding more depth and examples."
        )
    elif overall >= 4:
        summary = (
            f"Moderate performance (score: {overall:.1f}/10). "
            "Review the topics where you scored below 5 and practice structured answers."
        )
    else:
        summary = (
            f"Needs improvement (score: {overall:.1f}/10). "
            "Dedicate time to studying the core concepts and practice mock interviews."
        )

    # Save or update aggregate score
    existing_score = db.query(Score).filter(Score.session_id == session_id).first()
    if existing_score:
        existing_score.overall_score = overall
        existing_score.avg_content_score = avg_content
        existing_score.avg_sentiment_score = avg_sentiment
        existing_score.avg_confidence_score = avg_confidence
        existing_score.total_questions = len(questions)
        existing_score.answered_questions = len(results)
        existing_score.hints_used = total_hints
        existing_score.summary_feedback = summary
    else:
        score_record = Score(
            session_id=session_id,
            overall_score=overall,
            avg_content_score=avg_content,
            avg_sentiment_score=avg_sentiment,
            avg_confidence_score=avg_confidence,
            total_questions=len(questions),
            answered_questions=len(results),
            hints_used=total_hints,
            summary_feedback=summary
        )
        db.add(score_record)

    # Mark session as completed
    session.status = "completed"
    session.completed_at = datetime.utcnow()
    db.commit()

    return {
        "session_id": session_id,
        "overall_score": overall,
        "avg_content_score": round(avg_content, 2),
        "avg_sentiment_score": round(avg_sentiment, 2),
        "avg_confidence_score": round(avg_confidence, 2),
        "total_questions": len(questions),
        "answered_questions": len(results),
        "summary_feedback": summary,
        "per_question_results": [r.model_dump() for r in results]
    }
