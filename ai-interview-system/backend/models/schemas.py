"""Pydantic schemas for request/response validation."""
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime


class ResumeUploadResponse(BaseModel):
    session_id: int
    session_token: str
    detected_role: str
    skills: List[str]
    experience: List[Dict[str, Any]]
    education: List[Dict[str, Any]]
    message: str


class QuestionOut(BaseModel):
    id: int
    question_text: str
    question_type: str
    category: str
    difficulty: str
    order_index: int
    hint: Optional[str] = None

    class Config:
        from_attributes = True


class QuestionsResponse(BaseModel):
    session_id: int
    target_role: str
    difficulty: str
    mode: str
    time_limit_seconds: Optional[int]
    questions: List[QuestionOut]
    total: int


class AnswerSubmit(BaseModel):
    session_id: int
    question_id: int
    answer_text: str
    input_type: str = "text"
    time_taken_seconds: Optional[int] = None
    hint_used: Optional[int] = 0


class AnswerSubmitResponse(BaseModel):
    answer_id: int
    message: str


class EvaluationRequest(BaseModel):
    answer_id: int


class EvaluationResult(BaseModel):
    answer_id: int
    question_id: int
    content_score: float
    sentiment_score: float
    confidence_score: float
    final_score: float
    sentiment_label: str
    feedback: str
    strengths: List[str]
    weaknesses: List[str]
    suggestions: List[str]
    expected_answer: Optional[str] = None


class AnswerDetail(BaseModel):
    question_id: int
    question_text: str
    question_type: str
    category: str
    difficulty: str
    hint: Optional[str]
    expected_answer: Optional[str]
    answer_text: Optional[str]
    content_score: Optional[float]
    sentiment_score: Optional[float]
    confidence_score: Optional[float]
    final_score: Optional[float]
    sentiment_label: Optional[str]
    feedback: Optional[str]
    strengths: Optional[List[str]]
    weaknesses: Optional[List[str]]
    suggestions: Optional[List[str]]
    time_taken_seconds: Optional[int]
    hint_used: Optional[int]

    class Config:
        from_attributes = True


class SessionResult(BaseModel):
    session_id: int
    session_token: str
    target_role: str
    difficulty: str
    mode: str
    status: str
    overall_score: Optional[float]
    avg_content_score: Optional[float]
    avg_sentiment_score: Optional[float]
    avg_confidence_score: Optional[float]
    total_questions: int
    answered_questions: int
    hints_used: Optional[int]
    summary_feedback: Optional[str]
    answers: List[AnswerDetail]
    created_at: datetime
    completed_at: Optional[datetime]


class SessionSummary(BaseModel):
    session_id: int
    session_token: str
    target_role: str
    difficulty: str
    mode: str
    overall_score: Optional[float]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


class LeaderboardEntryOut(BaseModel):
    rank: int
    player_name: str
    target_role: str
    difficulty: str
    overall_score: float
    answered_questions: int
    total_questions: int
    created_at: datetime

    class Config:
        from_attributes = True


class LeaderboardSubmit(BaseModel):
    session_id: int
    player_name: str = "Anonymous"


class HintResponse(BaseModel):
    question_id: int
    hint: str


class SessionPauseResponse(BaseModel):
    session_id: int
    status: str
    message: str
