"""Questions router."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db, InterviewSession, Question
from models.schemas import QuestionsResponse, QuestionOut, HintResponse

router = APIRouter(prefix="/api/questions", tags=["Questions"])


@router.get("/{session_id}", response_model=QuestionsResponse)
def get_questions(session_id: int, db: Session = Depends(get_db)):
    session = db.query(InterviewSession).filter(InterviewSession.id == session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    questions = (
        db.query(Question)
        .filter(Question.session_id == session_id)
        .order_by(Question.order_index)
        .all()
    )

    return QuestionsResponse(
        session_id=session_id,
        target_role=session.target_role,
        difficulty=session.difficulty or "medium",
        mode=session.mode or "practice",
        time_limit_seconds=session.time_limit_seconds,
        questions=[
            QuestionOut(
                id=q.id,
                question_text=q.question_text,
                question_type=q.question_type,
                category=q.category,
                difficulty=q.difficulty or "medium",
                order_index=q.order_index,
                hint=None,  # hints hidden until requested
            )
            for q in questions
        ],
        total=len(questions)
    )


@router.get("/hint/{question_id}", response_model=HintResponse)
def get_hint(question_id: int, db: Session = Depends(get_db)):
    """Reveal hint for a question (marks hint_used on the answer if exists)."""
    question = db.query(Question).filter(Question.id == question_id).first()
    if not question:
        raise HTTPException(status_code=404, detail="Question not found")

    from database import Answer
    answer = db.query(Answer).filter(Answer.question_id == question_id).first()
    if answer:
        answer.hint_used = 1
        db.commit()

    return HintResponse(
        question_id=question_id,
        hint=question.hint or "No hint available for this question."
    )
