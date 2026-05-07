"""
Resume upload & parsing router.
POST /api/resume/upload  — accepts PDF/DOCX, parses, creates session
"""
import secrets
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db, InterviewSession, Resume, Question
from models.schemas import ResumeUploadResponse
from services.resume_parser import parse_resume
from services.question_generator import generate_questions

router = APIRouter(prefix="/api/resume", tags=["Resume"])

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".doc", ".txt"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


@router.post("/upload", response_model=ResumeUploadResponse)
async def upload_resume(
    file: UploadFile = File(...),
    target_role: str = Form(default=""),
    difficulty: str = Form(default="medium"),
    mode: str = Form(default="practice"),
    db: Session = Depends(get_db)
):
    filename = file.filename or "resume.pdf"
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail=f"Unsupported file type '{ext}'")

    file_bytes = await file.read()
    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 10MB)")
    if not file_bytes:
        raise HTTPException(status_code=400, detail="Empty file uploaded")

    parsed = parse_resume(file_bytes, filename)
    role = target_role.strip() if target_role.strip() else parsed["detected_role"]

    # Time limit per question in mock mode
    time_limits = {"easy": 120, "medium": 90, "hard": 60}
    time_limit = time_limits.get(difficulty, 90) if mode == "mock" else None

    session_token = secrets.token_urlsafe(32)
    session = InterviewSession(
        session_token=session_token,
        target_role=role,
        status="active",
        difficulty=difficulty,
        mode=mode,
        time_limit_seconds=time_limit,
    )
    db.add(session)
    db.flush()

    resume_record = Resume(
        session_id=session.id,
        filename=filename,
        raw_text=parsed["raw_text"][:10000],
        skills=parsed["skills"],
        experience=parsed["experience"],
        education=parsed["education"],
        detected_role=parsed["detected_role"]
    )
    db.add(resume_record)
    db.flush()

    questions_data = generate_questions(
        role=role,
        skills=parsed["skills"],
        difficulty=difficulty,
    )

    for q_data in questions_data:
        question = Question(
            session_id=session.id,
            question_text=q_data["question_text"],
            question_type=q_data["question_type"],
            category=q_data["category"],
            expected_keywords=q_data["expected_keywords"],
            expected_answer=q_data.get("expected_answer", ""),
            hint=q_data.get("hint", ""),
            difficulty=q_data.get("difficulty", difficulty),
            order_index=q_data["order_index"]
        )
        db.add(question)

    db.commit()

    return ResumeUploadResponse(
        session_id=session.id,
        session_token=session_token,
        detected_role=role,
        skills=parsed["skills"],
        experience=parsed["experience"],
        education=parsed["education"],
        message=f"Resume parsed. {len(questions_data)} {difficulty} questions generated."
    )
