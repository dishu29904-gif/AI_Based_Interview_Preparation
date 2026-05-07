"""
Sentiment & confidence analysis service.
Analyzes tone, emotion, and confidence from text answers.
"""
import re
from typing import Tuple, Dict

# VADER sentiment (rule-based, no model download needed)
try:
    from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
    _vader = SentimentIntensityAnalyzer()
    VADER_AVAILABLE = True
except ImportError:
    VADER_AVAILABLE = False
    _vader = None

# TextBlob as fallback
try:
    from textblob import TextBlob
    TEXTBLOB_AVAILABLE = True
except ImportError:
    TEXTBLOB_AVAILABLE = False


# ─── Filler words & hedging patterns ─────────────────────────────────────────

FILLER_WORDS = [
    "um", "uh", "er", "ah", "like", "you know", "basically", "literally",
    "actually", "sort of", "kind of", "i mean", "right", "okay so"
]

HEDGING_PHRASES = [
    "i think maybe", "i'm not sure", "i guess", "probably", "might be",
    "i believe but", "not entirely sure", "i could be wrong", "i don't know if"
]

CONFIDENT_PHRASES = [
    "definitely", "certainly", "clearly", "i know", "i am confident",
    "the key point is", "specifically", "in my experience", "i have worked",
    "i implemented", "i designed", "i built", "i led"
]


# ─── Sentiment analysis ───────────────────────────────────────────────────────

def analyze_sentiment(text: str) -> Tuple[float, str]:
    """
    Analyze sentiment of answer text.

    Returns:
        (score 0-10, label: 'confident' | 'neutral' | 'nervous' | 'negative')
    """
    if not text or not text.strip():
        return 5.0, "neutral"

    text_lower = text.lower()

    # VADER analysis
    if VADER_AVAILABLE and _vader:
        scores = _vader.polarity_scores(text)
        compound = scores["compound"]  # -1 to 1

        # Normalize to 0-10
        normalized = (compound + 1) / 2 * 10

        # Classify label
        if compound >= 0.3:
            label = "confident"
        elif compound >= -0.1:
            label = "neutral"
        elif compound >= -0.4:
            label = "nervous"
        else:
            label = "negative"

        # Adjust based on confident/hedging phrases
        label, adjustment = _adjust_for_language_patterns(text_lower, label)
        normalized = min(max(normalized + adjustment, 0), 10)

        return round(normalized, 2), label

    # TextBlob fallback
    if TEXTBLOB_AVAILABLE:
        blob = TextBlob(text)
        polarity = blob.sentiment.polarity  # -1 to 1
        normalized = (polarity + 1) / 2 * 10
        label = "confident" if polarity > 0.2 else "neutral" if polarity > -0.2 else "nervous"
        return round(normalized, 2), label

    # Simple fallback
    return _simple_sentiment(text_lower)


def _adjust_for_language_patterns(text_lower: str, base_label: str) -> Tuple[str, float]:
    """Adjust sentiment label based on confident/hedging language patterns."""
    confident_count = sum(1 for phrase in CONFIDENT_PHRASES if phrase in text_lower)
    hedging_count = sum(1 for phrase in HEDGING_PHRASES if phrase in text_lower)

    adjustment = (confident_count * 0.5) - (hedging_count * 0.8)

    if confident_count > hedging_count and confident_count >= 2:
        return "confident", adjustment
    elif hedging_count > confident_count and hedging_count >= 2:
        return "nervous", adjustment

    return base_label, adjustment


def _simple_sentiment(text_lower: str) -> Tuple[float, str]:
    """Very basic sentiment without any ML library."""
    positive_words = ["good", "great", "excellent", "strong", "effective",
                      "successfully", "achieved", "improved", "built", "designed"]
    negative_words = ["bad", "failed", "difficult", "struggled", "problem",
                      "issue", "mistake", "wrong", "never", "cannot"]

    pos = sum(1 for w in positive_words if w in text_lower)
    neg = sum(1 for w in negative_words if w in text_lower)

    if pos > neg:
        return 7.0, "confident"
    elif neg > pos:
        return 4.0, "nervous"
    return 5.5, "neutral"


# ─── Confidence analysis (text-based) ────────────────────────────────────────

def analyze_confidence_from_text(text: str) -> float:
    """
    Estimate confidence score from text answer (0-10).
    Analyzes: filler words, hedging, sentence structure, specificity.
    """
    if not text or not text.strip():
        return 0.0

    text_lower = text.lower()
    words = text_lower.split()
    word_count = len(words)

    if word_count == 0:
        return 0.0

    # Base score
    score = 5.0

    # Penalize filler words
    filler_count = sum(
        text_lower.count(fw) for fw in FILLER_WORDS
    )
    filler_ratio = filler_count / max(word_count, 1)
    score -= filler_ratio * 20  # heavy penalty for fillers

    # Penalize hedging
    hedging_count = sum(1 for hp in HEDGING_PHRASES if hp in text_lower)
    score -= hedging_count * 0.5

    # Reward confident language
    confident_count = sum(1 for cp in CONFIDENT_PHRASES if cp in text_lower)
    score += confident_count * 0.8

    # Reward specific examples (numbers, dates, proper nouns)
    has_numbers = bool(re.search(r'\d+', text))
    has_examples = any(phrase in text_lower for phrase in
                       ["for example", "for instance", "such as", "specifically", "in my"])
    if has_numbers:
        score += 0.5
    if has_examples:
        score += 1.0

    # Reward structured answers
    has_structure = any(phrase in text_lower for phrase in
                        ["first", "second", "third", "finally", "in conclusion",
                         "to summarize", "the key", "the main"])
    if has_structure:
        score += 1.0

    # Sentence variety (longer sentences = more articulate)
    sentences = re.split(r'[.!?]+', text)
    sentences = [s.strip() for s in sentences if s.strip()]
    if sentences:
        avg_sentence_length = word_count / len(sentences)
        if avg_sentence_length > 15:
            score += 1.0
        elif avg_sentence_length < 5:
            score -= 1.0

    return round(min(max(score, 0.0), 10.0), 2)


# ─── Speech confidence analysis ──────────────────────────────────────────────

def analyze_speech_confidence(transcribed_text: str, audio_duration_seconds: float = 0) -> float:
    """
    Analyze confidence from transcribed speech.
    Considers: speech rate, filler words, pauses (estimated from punctuation).
    """
    if not transcribed_text:
        return 5.0

    text_lower = transcribed_text.lower()
    words = transcribed_text.split()
    word_count = len(words)

    # Base text confidence
    base_score = analyze_confidence_from_text(transcribed_text)

    # Speech rate analysis (if duration available)
    if audio_duration_seconds > 0:
        words_per_minute = (word_count / audio_duration_seconds) * 60
        # Ideal speaking rate: 120-160 WPM
        if 120 <= words_per_minute <= 160:
            base_score += 1.0
        elif words_per_minute < 80:
            base_score -= 1.0  # too slow, uncertain
        elif words_per_minute > 200:
            base_score -= 0.5  # too fast, nervous

    # Count filler words specifically for speech
    speech_fillers = ["um", "uh", "er", "ah", "hmm"]
    filler_count = sum(text_lower.count(f" {fw} ") for fw in speech_fillers)
    base_score -= filler_count * 0.3

    return round(min(max(base_score, 0.0), 10.0), 2)
