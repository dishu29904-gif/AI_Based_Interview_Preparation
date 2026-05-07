"""
Speech-to-text service using OpenAI Whisper (local, free).
Falls back to a stub if Whisper is not installed.
"""
import os
import tempfile
from typing import Optional

# Try to load Whisper
try:
    import whisper
    _whisper_model = whisper.load_model("base")  # ~74MB, runs on CPU
    WHISPER_AVAILABLE = True
except Exception:
    WHISPER_AVAILABLE = False
    _whisper_model = None


def transcribe_audio(audio_bytes: bytes, file_extension: str = "webm") -> Optional[str]:
    """
    Transcribe audio bytes to text using Whisper.

    Args:
        audio_bytes: Raw audio file bytes
        file_extension: Audio format (webm, mp3, wav, m4a, ogg)

    Returns:
        Transcribed text string, or None on failure
    """
    if not WHISPER_AVAILABLE or not _whisper_model:
        # Return a placeholder message when Whisper isn't available
        return "[Speech transcription unavailable. Please type your answer.]"

    # Write to a temp file (Whisper needs a file path)
    with tempfile.NamedTemporaryFile(
        suffix=f".{file_extension}", delete=False
    ) as tmp:
        tmp.write(audio_bytes)
        tmp_path = tmp.name

    try:
        result = _whisper_model.transcribe(tmp_path)
        return result.get("text", "").strip()
    except Exception as e:
        return f"[Transcription error: {str(e)}]"
    finally:
        # Clean up temp file
        if os.path.exists(tmp_path):
            os.remove(tmp_path)


def is_speech_available() -> bool:
    """Check if speech-to-text is available."""
    return WHISPER_AVAILABLE
