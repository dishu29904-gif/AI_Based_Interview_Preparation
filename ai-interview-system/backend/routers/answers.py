"""
Answers router.
POST /api/answers/submit       — submit text answer
POST /api/answers/submit-voice — submit voice answer (audio file)
"""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session

from database import get_db, Question, Answer
from models.schemas import AnswerSubmit, AnswerSubmitResponse
from services.speech import transcribe_audio

router = APIRouter(prefix="/api/answers", tags=["Answers"])


@router.post("/submit", response_model=AnswerSubmitResponse)
def submit_answer(payload: AnswerSubmit, db: Session = Depends(get_db)):
    """Submit a text answer for a question."""
    question = db.query(Question).filter(
        Question.id == payload.question_id,
        Question.session_id == payload.session_id
    ).first()
    if not question:
        raise HTTPException(status_code=404, detail="Question not found in this session")

    existing = db.query(Answer).filter(Answer.question_id == payload.question_id).first()
    if existing:
        existing.answer_text = payload.answer_text
        existing.input_type = payload.input_type
        if payload.time_taken_seconds is not None:
            existing.time_taken_seconds = payload.time_taken_seconds
        if payload.hint_used is not None:
            existing.hint_used = payload.hint_used
        db.commit()
        return AnswerSubmitResponse(answer_id=existing.id, message="Answer updated successfully")

    answer = Answer(
        question_id=payload.question_id,
        answer_text=payload.answer_text,
        input_type=payload.input_type,
        time_taken_seconds=payload.time_taken_seconds,
        hint_used=payload.hint_used or 0,
    )
    db.add(answer)
    db.commit()
    db.refresh(answer)
    return AnswerSubmitResponse(answer_id=answer.id, message="Answer submitted successfully")


@router.post("/submit-voice", response_model=AnswerSubmitResponse)
async def submit_voice_answer(
    session_id: int = Form(...),
    question_id: int = Form(...),
    audio: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Submit a voice answer — transcribes audio then stores as text."""
    # Validate question
    question = db.query(Question).filter(
        Question.id == question_id,
        Question.session_id == session_id
    ).first()

    if not question:
        raise HTTPException(status_code=404, detail="Question not found in this session")

    # Read audio bytes
    audio_bytes = await audio.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Empty audio file")

    # Transcribe
    ext = (audio.filename or "audio.webm").rsplit(".", 1)[-1].lower()
    transcribed_text = transcribe_audio(audio_bytes, ext)

    if not transcribed_text:
        transcribed_text = "[Could not transcribe audio]"

    # Check for existing answer
    existing = db.query(Answer).filter(Answer.question_id == question_id).first()
    if existing:
        existing.answer_text = transcribed_text
        existing.input_type = "voice"
        db.commit()
        return AnswerSubmitResponse(
            answer_id=existing.id,
            message=f"Voice answer transcribed and updated: '{transcribed_text[:100]}...'"
        )

    answer = Answer(
        question_id=question_id,
        answer_text=transcribed_text,
        input_type="voice"
    )
    db.add(answer)
    db.commit()
    db.refresh(answer)

    return AnswerSubmitResponse(
        answer_id=answer.id,
        message=f"Voice answer transcribed: '{transcribed_text[:100]}'"
    )
