"""
AI Evaluation Engine.
Scores answers using:
  - Content quality (sentence embeddings + cosine similarity)
  - Keyword coverage
  - Answer length/completeness
"""
import re
import math
from typing import List, Dict, Any, Tuple

# Sentence transformers for semantic similarity
try:
    from sentence_transformers import SentenceTransformer, util
    _model = SentenceTransformer("all-MiniLM-L6-v2")
    TRANSFORMERS_AVAILABLE = True
except Exception:
    TRANSFORMERS_AVAILABLE = False
    _model = None

# Fallback: sklearn TF-IDF cosine similarity
try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False


# ─── Ideal answer templates ───────────────────────────────────────────────────

IDEAL_ANSWERS: Dict[str, str] = {
    "bias-variance tradeoff": (
        "The bias-variance tradeoff describes the tension between model complexity and generalization. "
        "High bias means the model underfits the data, making overly simplistic assumptions. "
        "High variance means the model overfits, capturing noise in training data. "
        "The goal is to find the sweet spot that minimizes total error on unseen data."
    ),
    "cross-validation": (
        "Cross-validation is a technique to evaluate model generalization by splitting data into k folds. "
        "The model trains on k-1 folds and validates on the remaining fold, repeated k times. "
        "It helps detect overfitting and provides a more reliable performance estimate than a single train-test split."
    ),
    "virtual dom": (
        "The Virtual DOM is a lightweight in-memory representation of the real DOM. "
        "React uses it to batch and minimize actual DOM updates. When state changes, React creates a new virtual DOM, "
        "diffs it against the previous one, and only updates the changed parts in the real DOM, improving performance."
    ),
    "closure": (
        "A closure is a function that retains access to its outer scope even after the outer function has returned. "
        "This allows the inner function to 'close over' variables from the enclosing scope. "
        "Closures are used for data encapsulation, factory functions, and callbacks."
    ),
    "rest api": (
        "REST (Representational State Transfer) is an architectural style for APIs using HTTP. "
        "Key principles: statelessness, client-server separation, uniform interface, cacheable responses, "
        "layered system. Resources are identified by URLs and manipulated using HTTP methods: GET, POST, PUT, DELETE."
    ),
}


# ─── Content scoring ──────────────────────────────────────────────────────────

def compute_content_score(
    answer_text: str,
    question_text: str,
    expected_keywords: List[str]
) -> Tuple[float, List[str], List[str]]:
    """
    Score answer content quality (0-10).

    Returns:
        (score, matched_keywords, missing_keywords)
    """
    if not answer_text or not answer_text.strip():
        return 0.0, [], expected_keywords

    answer_lower = answer_text.lower()
    question_lower = question_text.lower()

    # 1. Keyword coverage score (40% weight)
    matched = []
    missing = []
    for kw in expected_keywords:
        if kw.lower() in answer_lower:
            matched.append(kw)
        else:
            missing.append(kw)

    keyword_score = (len(matched) / max(len(expected_keywords), 1)) * 10

    # 2. Semantic similarity score (40% weight)
    semantic_score = _compute_semantic_similarity(answer_text, question_text)

    # 3. Length/completeness score (20% weight)
    word_count = len(answer_text.split())
    if word_count < 20:
        length_score = 2.0
    elif word_count < 50:
        length_score = 5.0
    elif word_count < 100:
        length_score = 7.0
    elif word_count < 200:
        length_score = 9.0
    else:
        length_score = 10.0

    # Weighted combination
    content_score = (
        keyword_score * 0.40 +
        semantic_score * 0.40 +
        length_score * 0.20
    )

    return round(min(content_score, 10.0), 2), matched, missing


def _compute_semantic_similarity(text1: str, text2: str) -> float:
    """Compute semantic similarity between two texts, returns 0-10."""
    if TRANSFORMERS_AVAILABLE and _model:
        try:
            emb1 = _model.encode(text1, convert_to_tensor=True)
            emb2 = _model.encode(text2, convert_to_tensor=True)
            similarity = float(util.cos_sim(emb1, emb2)[0][0])
            # Normalize from [-1,1] to [0,10]
            return round((similarity + 1) / 2 * 10, 2)
        except Exception:
            pass

    if SKLEARN_AVAILABLE:
        try:
            vectorizer = TfidfVectorizer()
            tfidf = vectorizer.fit_transform([text1, text2])
            sim = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
            return round(sim * 10, 2)
        except Exception:
            pass

    # Fallback: simple word overlap
    words1 = set(text1.lower().split())
    words2 = set(text2.lower().split())
    if not words1 or not words2:
        return 0.0
    overlap = len(words1 & words2) / math.sqrt(len(words1) * len(words2))
    return round(min(overlap * 10, 10.0), 2)


# ─── Feedback generation ──────────────────────────────────────────────────────

def generate_feedback(
    question_text: str,
    answer_text: str,
    content_score: float,
    sentiment_score: float,
    confidence_score: float,
    final_score: float,
    matched_keywords: List[str],
    missing_keywords: List[str],
    sentiment_label: str
) -> Dict[str, Any]:
    """
    Generate structured feedback with strengths, weaknesses, and suggestions.
    """
    strengths = []
    weaknesses = []
    suggestions = []

    word_count = len(answer_text.split()) if answer_text else 0

    # Content feedback
    if content_score >= 7:
        strengths.append("Strong technical content with good keyword coverage.")
    elif content_score >= 4:
        weaknesses.append("Answer covers some key points but lacks depth.")
        suggestions.append(
            f"Try to include these key concepts: {', '.join(missing_keywords[:3])}."
        )
    else:
        weaknesses.append("Answer lacks sufficient technical detail.")
        suggestions.append(
            "Structure your answer using the STAR method (Situation, Task, Action, Result) "
            "or explain concepts step by step."
        )

    if matched_keywords:
        strengths.append(f"Good use of relevant terms: {', '.join(matched_keywords[:4])}.")

    if missing_keywords:
        suggestions.append(
            f"Consider mentioning: {', '.join(missing_keywords[:3])} to strengthen your answer."
        )

    # Length feedback
    if word_count < 30:
        weaknesses.append("Answer is too brief. Interviewers expect detailed explanations.")
        suggestions.append("Aim for at least 80-120 words per answer with examples.")
    elif word_count > 300:
        weaknesses.append("Answer is quite long. Practice being concise.")
        suggestions.append("Try to deliver the same content in 150-200 words.")
    else:
        strengths.append("Good answer length — detailed yet concise.")

    # Sentiment feedback
    if sentiment_label == "confident":
        strengths.append("You sound confident and assertive in your response.")
    elif sentiment_label == "nervous":
        weaknesses.append("Your tone suggests some nervousness.")
        suggestions.append(
            "Practice speaking with more assertive language. "
            "Avoid hedging phrases like 'I think maybe' or 'I'm not sure but'."
        )

    # Confidence score feedback
    if confidence_score >= 7:
        strengths.append("Strong delivery with clear, structured communication.")
    elif confidence_score < 4:
        weaknesses.append("Communication could be more structured and confident.")
        suggestions.append(
            "Practice your answer out loud. Record yourself and review for filler words."
        )

    # Overall feedback summary
    if final_score >= 8:
        summary = (
            f"Excellent answer! You demonstrated strong knowledge of the topic "
            f"with a score of {final_score:.1f}/10. Keep up this level of preparation."
        )
    elif final_score >= 6:
        summary = (
            f"Good answer with a score of {final_score:.1f}/10. "
            f"You covered the main points but there's room to add more depth and examples."
        )
    elif final_score >= 4:
        summary = (
            f"Moderate answer scoring {final_score:.1f}/10. "
            f"Focus on including more technical details and structuring your response better."
        )
    else:
        summary = (
            f"This answer needs improvement (score: {final_score:.1f}/10). "
            f"Review the topic thoroughly and practice explaining it clearly with examples."
        )

    return {
        "feedback": summary,
        "strengths": strengths[:4],
        "weaknesses": weaknesses[:4],
        "suggestions": suggestions[:4],
    }


# ─── Final score combiner ─────────────────────────────────────────────────────

def compute_final_score(
    content_score: float,
    sentiment_score: float,
    confidence_score: float
) -> float:
    """
    Combine scores with weights:
      Content: 50%, Confidence: 30%, Sentiment: 20%
    """
    final = (
        content_score * 0.50 +
        confidence_score * 0.30 +
        sentiment_score * 0.20
    )
    return round(min(final, 10.0), 2)
