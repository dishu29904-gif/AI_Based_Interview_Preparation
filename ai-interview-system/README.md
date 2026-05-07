# AI Interview Preparation & Evaluation System

A full-stack web application that helps users prepare for job interviews using AI, NLP, and real-time facial emotion analysis.

---

## Features

### Core
| Feature | Description |
|---------|-------------|
| Resume Upload & Parsing | PDF, DOCX, TXT — extracts skills, experience, education, auto-detects role |
| AI Question Generation | 10 tailored questions (technical + behavioral) based on your resume |
| Text & Voice Answers | Type answers or record voice (transcribed via OpenAI Whisper) |
| AI Evaluation Engine | Scores content quality, sentiment, and confidence |
| Detailed Feedback | Strengths, weaknesses, suggestions, and model answers per question |
| Results Dashboard | Score rings, bar chart, radar chart, score trend line |

### Interview Modes
| Mode | Description |
|------|-------------|
| Practice Mode | No time pressure, hints available, pause/resume anytime |
| Mock Interview | Timed per question (countdown ring), auto-advances on timeout |

### Difficulty Levels
| Level | Questions | Time Limit |
|-------|-----------|------------|
| Easy | 5 tech + 5 behavioral | 2 min/question |
| Medium | 7 tech + 3 behavioral | 90 sec/question |
| Hard | 9 tech + 1 behavioral | 60 sec/question |

### Advanced Features
| Feature | Description |
|---------|-------------|
| Live Facial Emotion Analysis | Camera detects 7 emotions in real-time using face-api.js |
| Emotion Report | Composure score, emotion timeline, per-question emotion trend |
| Hints System | Reveal a hint per question (tracked and shown in final report) |
| Save & Resume | Progress auto-saved, restore answers if you close the browser |
| Expected Answer Reveal | Model answer shown for every question in results |
| PDF/Text Export | Download full report with scores, feedback, and model answers |
| Leaderboard | Submit your score, filter by role and difficulty |
| Analytics Dashboard | Score trends, category performance, weak areas across sessions |
| Session History | All past sessions with scores and status |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Recharts, face-api.js |
| Backend | Python FastAPI, SQLAlchemy, SQLite |
| NLP | spaCy, scikit-learn (TF-IDF), VADER sentiment |
| Speech | OpenAI Whisper (local, CPU) |
| Face AI | face-api.js (TinyFaceDetector + FaceExpressionNet, runs in browser) |

---

## Project Structure

```
ai-interview-system/
├── backend/
│   ├── main.py                    # FastAPI app entry point
│   ├── database.py                # SQLAlchemy models
│   ├── migrate.py                 # DB migration script
│   ├── requirements.txt
│   ├── routers/
│   │   ├── resume.py              # Upload & parse resume
│   │   ├── questions.py           # Questions + hints
│   │   ├── answers.py             # Submit text/voice answers
│   │   ├── evaluation.py          # AI scoring engine
│   │   ├── results.py             # Results + PDF export
│   │   ├── leaderboard.py         # Leaderboard
│   │   └── session_mgmt.py        # Pause/resume/analytics
│   └── services/
│       ├── resume_parser.py       # NLP resume parsing
│       ├── question_generator.py  # Question bank + generation
│       ├── evaluator.py           # Content scoring
│       ├── sentiment.py           # Sentiment + confidence
│       └── speech.py              # Whisper STT
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── Home.jsx           # Landing page
│       │   ├── Upload.jsx         # Resume upload + settings
│       │   ├── Interview.jsx      # Interview session
│       │   ├── Results.jsx        # Results dashboard
│       │   ├── History.jsx        # Past sessions
│       │   ├── Leaderboard.jsx    # Leaderboard
│       │   └── Analytics.jsx      # Progress analytics
│       ├── components/
│       │   ├── Navbar.jsx
│       │   ├── CameraWidget.jsx   # Live emotion camera
│       │   └── FaceAnalysisReport.jsx
│       ├── hooks/
│       │   └── useFaceAnalysis.js # face-api.js hook
│       └── services/
│           └── api.js             # All API calls
├── sample_data/
│   └── sample_resume.txt
├── docker-compose.yml
├── Dockerfile.backend
├── Dockerfile.frontend
├── migrate.py
└── setup.bat / setup.sh
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/resume/upload` | Upload resume, create session |
| GET | `/api/questions/{session_id}` | Get questions |
| GET | `/api/questions/hint/{question_id}` | Reveal hint |
| POST | `/api/answers/submit` | Submit text answer |
| POST | `/api/answers/submit-voice` | Submit voice answer |
| POST | `/api/evaluation/evaluate-session/{id}` | Evaluate all answers |
| GET | `/api/results/{session_id}` | Full results |
| GET | `/api/results/history` | Session history |
| GET | `/api/results/export/pdf/{session_id}` | Download report |
| POST | `/api/session/pause/{session_id}` | Pause session |
| POST | `/api/session/resume/{session_id}` | Resume session |
| GET | `/api/session/progress/{session_id}` | Get saved progress |
| GET | `/api/session/analytics` | Cross-session analytics |
| GET | `/api/leaderboard` | Get leaderboard |
| POST | `/api/leaderboard/submit` | Submit score |

---

## Scoring Formula

```
Final Score = Content (50%) + Confidence (30%) + Sentiment (20%)

Content Score    — keyword coverage + TF-IDF cosine similarity + answer length
Confidence Score — filler words, hedging phrases, structure, specificity
Sentiment Score  — VADER polarity analysis
```

---

## Setup & Run

### Prerequisites
- Python 3.10+
- Node.js 18+

### 1. Backend

```bash
cd ai-interview-system/backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate
# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install fastapi "uvicorn[standard]" python-multipart sqlalchemy \
  pydantic python-dotenv PyMuPDF python-docx pdfplumber spacy \
  scikit-learn textblob vaderSentiment aiofiles httpx numpy

# Download spaCy model
python -m spacy download en_core_web_sm

# Run migration (if upgrading from older version)
python migrate.py

# Start server
uvicorn main:app --reload --port 8000
```

### 2. Frontend

```bash
cd ai-interview-system/frontend
npm install
npm run dev
```

### 3. Open the app

| URL | Description |
|-----|-------------|
| http://localhost:5173 | Frontend app |
| http://localhost:8000/api/docs | API documentation |

---

## Docker Deployment

```bash
cd ai-interview-system
docker-compose up --build
```

App will be available at http://localhost

---

## How to Use

1. **Upload Resume** — go to `/upload`, drag in your PDF/DOCX/TXT resume
2. **Configure** — choose target role, difficulty (Easy/Medium/Hard), and mode (Practice/Mock)
3. **Start Interview** — click "Start Interview Session"
4. **Enable Camera** — click "Enable Camera" in the bottom-right widget for emotion tracking
5. **Answer Questions** — type or record voice answers, use hints if needed (Practice mode)
6. **Finish** — click "Finish & Get Results" on the last question
7. **Review Results** — see scores, charts, model answers, emotion analysis
8. **Export** — download your report or submit to the leaderboard

---

## Environment Variables

Create `backend/.env` (optional):

```env
DATABASE_URL=sqlite:///./interview.db
SECRET_KEY=your-secret-key-here
```

---

## Face-API Models

The facial emotion detection models are pre-downloaded in `frontend/public/models/`:

| Model | Purpose | Size |
|-------|---------|------|
| `tiny_face_detector` | Face detection | ~189 KB |
| `face_landmark_68` | 68-point landmarks | ~349 KB |
| `face_expression` | 7 emotion classification | ~322 KB |

All models run **entirely in the browser** — no data is sent to any server.

---

## Detected Emotions

| Raw | Label | Meaning |
|-----|-------|---------|
| happy | 😊 Happy | Positive, engaged |
| neutral | 😐 Neutral | Calm, professional |
| fearful | 😰 Nervous | Anxious, uncertain |
| surprised | 😮 Surprised | Caught off guard |
| sad | 😔 Sad | Low energy |
| angry | 😤 Stressed | Under pressure |
| disgusted | 😒 Disgusted | Discomfort |

---

## Sample Resume

A sample resume is provided at `sample_data/sample_resume.txt` for quick testing.

---

## Notes

- **Whisper STT** requires `openai-whisper` and `ffmpeg`. If not installed, voice answers fall back to a text prompt.
- **sentence-transformers** (optional) improves content scoring with semantic similarity. Falls back to TF-IDF if not installed.
- The SQLite database is created automatically at `backend/interview.db` on first run.
- Run `python migrate.py` if you have an existing database from a previous version.
