# Technology Stack & Library Reference
## AI Interview Preparation & Evaluation System

> **Purpose:** This document lists every technology and library used in the project,
> with the reason for choosing it. Intended for use in viva/presentation.

---

## 1. SYSTEM ARCHITECTURE OVERVIEW

```
┌─────────────────────────────────────────────────────────────┐
│                        USER BROWSER                         │
│  React.js Frontend  ←→  face-api.js (runs in browser)      │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP / REST API
┌──────────────────────────────▼──────────────────────────────┐
│                    Python FastAPI Backend                    │
│   Resume Parser │ Question Generator │ AI Evaluator         │
└──────────────────────────────┬──────────────────────────────┘
                               │ SQLAlchemy ORM
┌──────────────────────────────▼──────────────────────────────┐
│                    SQLite Database                           │
│  Sessions │ Resumes │ Questions │ Answers │ Scores           │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. FRONTEND TECHNOLOGIES

---

### 2.1 React.js (v18)
| | |
|---|---|
| **Category** | UI Framework |
| **Why chosen** | React is the industry-standard library for building dynamic, component-based user interfaces. Its virtual DOM ensures fast re-renders when interview state changes (timer, answers, emotion). Hooks (useState, useEffect, useRef) make complex state like recording, countdown timers, and camera streams easy to manage. |
| **Used for** | All pages — Home, Upload, Interview, Results, History, Leaderboard, Analytics |
| **Alternative considered** | Vue.js — React was chosen for its larger ecosystem and better face-api.js integration |

---

### 2.2 Vite
| | |
|---|---|
| **Category** | Build Tool / Dev Server |
| **Why chosen** | Vite provides near-instant hot module replacement (HMR), meaning code changes reflect in the browser in milliseconds. It also handles the proxy configuration that routes `/api` calls to the FastAPI backend during development. |
| **Used for** | Development server, production build, API proxy |
| **Alternative considered** | Create React App — Vite is 10–20x faster for development |

---

### 2.3 Tailwind CSS (v3)
| | |
|---|---|
| **Category** | CSS Utility Framework |
| **Why chosen** | Tailwind allows rapid UI development without writing custom CSS files. Utility classes like `flex`, `rounded-2xl`, `bg-brand-500/15` are applied directly in JSX. The dark theme with glassmorphism effects was built entirely with Tailwind utilities and CSS variables. |
| **Used for** | All styling — layout, colors, spacing, responsive design |
| **Alternative considered** | Bootstrap — Tailwind gives more design control and smaller bundle size |

---

### 2.4 React Router DOM (v6)
| | |
|---|---|
| **Category** | Client-Side Routing |
| **Why chosen** | Enables navigation between pages (Upload → Interview → Results) without full page reloads, giving a smooth single-page application (SPA) experience. |
| **Used for** | Routes: `/`, `/upload`, `/interview/:id`, `/results/:id`, `/history`, `/leaderboard`, `/analytics` |

---

### 2.5 Axios
| | |
|---|---|
| **Category** | HTTP Client |
| **Why chosen** | Axios provides a clean, promise-based API for making HTTP requests to the FastAPI backend. It supports upload progress callbacks (used for the resume upload progress bar), request timeouts (60s for ML operations), and automatic JSON parsing. |
| **Used for** | All API calls — resume upload, question fetch, answer submit, evaluation, results |
| **Alternative considered** | Fetch API — Axios was chosen for its progress tracking and cleaner error handling |

---

### 2.6 Recharts
| | |
|---|---|
| **Category** | Data Visualization |
| **Why chosen** | Recharts is a React-native charting library built on D3. It renders SVG charts that are responsive and customizable. Used to visualize interview performance data in an intuitive way. |
| **Used for** | Bar chart (per-question scores), Radar chart (skill breakdown), Line chart (score trend), Emotion distribution charts |
| **Alternative considered** | Chart.js — Recharts integrates more naturally with React's component model |

---

### 2.7 face-api.js
| | |
|---|---|
| **Category** | Browser-based Face & Emotion Detection |
| **Why chosen** | face-api.js runs entirely in the browser using TensorFlow.js — no data is sent to any server. It provides three pre-trained neural network models that together detect faces, map 68 facial landmarks, and classify 7 emotions in real time. |
| **Used for** | Live emotion detection during interview, composure score, emotion timeline |
| **Models used** | TinyFaceDetector (189KB), FaceLandmark68Net (349KB), FaceExpressionNet (322KB) |
| **Why browser-side** | Privacy — webcam data never leaves the user's device |
| **Alternative considered** | DeepFace (Python) — face-api.js was chosen to avoid sending video to the server |

---

### 2.8 React Dropzone
| | |
|---|---|
| **Category** | File Upload UI |
| **Why chosen** | Provides drag-and-drop file upload with MIME type validation, file size limits, and visual feedback. Configured with `noClick: true` to prevent conflicts with other buttons on the page. |
| **Used for** | Resume upload page — drag-and-drop zone |

---

### 2.9 React Hot Toast
| | |
|---|---|
| **Category** | Notification System |
| **Why chosen** | Lightweight, customizable toast notifications for user feedback (answer saved, evaluation complete, errors). Supports loading states with `toast.loading()` which is used during AI evaluation. |
| **Used for** | All user feedback messages throughout the app |

---

### 2.10 Lucide React
| | |
|---|---|
| **Category** | Icon Library |
| **Why chosen** | Clean, consistent SVG icons as React components. Tree-shakeable — only imported icons are included in the bundle. |
| **Used for** | All icons across the UI — navigation, buttons, status indicators |

---

### 2.11 clsx
| | |
|---|---|
| **Category** | CSS Class Utility |
| **Why chosen** | Utility for conditionally joining CSS class names. Used to apply different styles based on score values, active states, and question types. |
| **Used for** | Dynamic class names throughout components |

---

## 3. BACKEND TECHNOLOGIES

---

### 3.1 Python (v3.10+)
| | |
|---|---|
| **Category** | Programming Language |
| **Why chosen** | Python is the dominant language for AI/ML development. Its ecosystem of NLP, ML, and data science libraries (spaCy, scikit-learn, VADER, Whisper) is unmatched. FastAPI is also Python-native. |
| **Used for** | Entire backend — API, NLP, ML, database |

---

### 3.2 FastAPI
| | |
|---|---|
| **Category** | Web Framework / REST API |
| **Why chosen** | FastAPI is the fastest Python web framework (comparable to Node.js). It auto-generates interactive API documentation (Swagger UI at `/api/docs`), validates request/response data using Pydantic, and supports async operations for file uploads. |
| **Used for** | All REST API endpoints — 15 routes across 7 routers |
| **Key feature** | Auto-generated docs at `http://localhost:8000/api/docs` |
| **Alternative considered** | Flask — FastAPI is faster, has built-in validation, and auto-docs |

---

### 3.3 Uvicorn
| | |
|---|---|
| **Category** | ASGI Web Server |
| **Why chosen** | Uvicorn is the recommended production server for FastAPI. It supports async I/O and hot-reload during development (`--reload` flag). |
| **Used for** | Running the FastAPI application |

---

### 3.4 SQLAlchemy (v2)
| | |
|---|---|
| **Category** | ORM (Object-Relational Mapper) |
| **Why chosen** | SQLAlchemy maps Python classes to database tables, eliminating raw SQL. It supports multiple databases (SQLite for development, PostgreSQL for production) with the same code. |
| **Used for** | All database operations — CRUD for sessions, resumes, questions, answers, scores, leaderboard |
| **Tables** | Users, InterviewSessions, Resumes, Questions, Answers, Scores, Leaderboard |

---

### 3.5 SQLite
| | |
|---|---|
| **Category** | Database |
| **Why chosen** | SQLite is a file-based database requiring zero configuration — perfect for local deployment and demos. The entire database is a single file (`interview.db`). No separate database server needed. |
| **Used for** | Persistent storage of all interview data |
| **Alternative considered** | PostgreSQL — SQLite chosen for simplicity of local deployment |
| **Production note** | Change `DATABASE_URL` in `.env` to switch to PostgreSQL |

---

### 3.6 Pydantic (v2)
| | |
|---|---|
| **Category** | Data Validation |
| **Why chosen** | Pydantic validates all incoming API request data and outgoing response data using Python type hints. Prevents invalid data from reaching the database. FastAPI uses Pydantic natively. |
| **Used for** | All request/response schemas — `AnswerSubmit`, `EvaluationResult`, `SessionResult`, etc. |

---

### 3.7 python-multipart
| | |
|---|---|
| **Category** | File Upload Handling |
| **Why chosen** | Required by FastAPI to handle `multipart/form-data` requests — used for resume file uploads and voice audio uploads. |
| **Used for** | Resume upload endpoint, voice answer endpoint |

---

## 4. NLP & ML LIBRARIES

---

### 4.1 spaCy (v3)
| | |
|---|---|
| **Category** | Natural Language Processing |
| **Why chosen** | spaCy is the industry-standard NLP library for production use. It provides Named Entity Recognition (NER) to extract organizations and products from resumes, and is significantly faster than NLTK for text processing. |
| **Model used** | `en_core_web_sm` — small English model (12MB) |
| **Used for** | Resume parsing — extracting skills, experience, education using NER |
| **Alternative considered** | NLTK — spaCy is faster and has better NER |

---

### 4.2 scikit-learn
| | |
|---|---|
| **Category** | Machine Learning |
| **Why chosen** | scikit-learn provides TF-IDF vectorization and cosine similarity — the core of the content scoring engine. TF-IDF (Term Frequency-Inverse Document Frequency) measures how relevant an answer is to the question by comparing word importance. |
| **Used for** | Content quality scoring — TF-IDF cosine similarity between answer and question |
| **Algorithm** | `TfidfVectorizer` + `cosine_similarity` |
| **Alternative considered** | sentence-transformers — scikit-learn chosen as lightweight fallback; sentence-transformers used when available for better semantic similarity |

---

### 4.3 VADER Sentiment (vaderSentiment)
| | |
|---|---|
| **Category** | Sentiment Analysis |
| **Why chosen** | VADER (Valence Aware Dictionary and sEntiment Reasoner) is a rule-based sentiment analyzer specifically designed for social/conversational text. It requires no model training, works offline, and is very fast. Returns a compound score from -1 (negative) to +1 (positive). |
| **Used for** | Sentiment scoring of interview answers — classifies tone as confident, neutral, or nervous |
| **Why rule-based** | No GPU needed, instant results, works well on short conversational text |
| **Alternative considered** | HuggingFace transformers — VADER chosen for speed and zero-dependency |

---

### 4.4 TextBlob
| | |
|---|---|
| **Category** | NLP / Sentiment (Fallback) |
| **Why chosen** | TextBlob provides a simple API for sentiment analysis as a fallback when VADER is unavailable. Also used for basic text processing. |
| **Used for** | Fallback sentiment analysis |

---

### 4.5 sentence-transformers (Optional)
| | |
|---|---|
| **Category** | Semantic Similarity |
| **Why chosen** | When installed, sentence-transformers uses the `all-MiniLM-L6-v2` model to compute semantic similarity between answers and questions using dense vector embeddings. This is more accurate than TF-IDF as it understands meaning, not just word overlap. |
| **Model** | `all-MiniLM-L6-v2` — 80MB, runs on CPU |
| **Used for** | Enhanced content scoring (replaces TF-IDF when available) |
| **Why optional** | Requires ~2GB PyTorch download — TF-IDF fallback works well for demos |

---

### 4.6 OpenAI Whisper (Optional)
| | |
|---|---|
| **Category** | Speech-to-Text |
| **Why chosen** | Whisper is an open-source, state-of-the-art speech recognition model by OpenAI. It runs locally (no API key needed), supports multiple languages, and handles accents well. The `base` model (~74MB) runs on CPU. |
| **Used for** | Transcribing voice answers recorded in the browser |
| **Why local** | Free, private, no internet required |
| **Alternative considered** | Google Speech-to-Text API — Whisper chosen to avoid API costs and privacy concerns |

---

## 5. RESUME PARSING LIBRARIES

---

### 5.1 pdfplumber
| | |
|---|---|
| **Category** | PDF Text Extraction |
| **Why chosen** | pdfplumber accurately extracts text from PDF files while preserving layout. It handles multi-column PDFs and tables better than PyPDF2. |
| **Used for** | Extracting raw text from PDF resumes |

---

### 5.2 PyMuPDF (fitz)
| | |
|---|---|
| **Category** | PDF Processing |
| **Why chosen** | PyMuPDF is the fastest Python PDF library. Used as a secondary PDF processor for complex PDFs that pdfplumber struggles with. |
| **Used for** | Fallback PDF text extraction |

---

### 5.3 python-docx
| | |
|---|---|
| **Category** | DOCX Processing |
| **Why chosen** | The standard library for reading Microsoft Word (.docx) files in Python. Extracts paragraph text from Word documents. |
| **Used for** | Extracting text from DOCX resumes |

---

## 6. DEPLOYMENT & INFRASTRUCTURE

---

### 6.1 Docker
| | |
|---|---|
| **Category** | Containerization |
| **Why chosen** | Docker packages the application with all its dependencies into containers, ensuring it runs identically on any machine. Eliminates "works on my machine" problems. |
| **Used for** | Production deployment — separate containers for backend and frontend |

---

### 6.2 Docker Compose
| | |
|---|---|
| **Category** | Multi-Container Orchestration |
| **Why chosen** | Docker Compose defines both the backend and frontend containers in a single `docker-compose.yml` file. One command (`docker-compose up`) starts the entire application. |
| **Used for** | Local and production deployment |

---

### 6.3 Nginx
| | |
|---|---|
| **Category** | Web Server / Reverse Proxy |
| **Why chosen** | Nginx serves the built React frontend as static files and proxies `/api` requests to the FastAPI backend. It also handles gzip compression and client-side routing for the React SPA. |
| **Used for** | Production frontend serving and API proxying |

---

## 7. DEVELOPMENT TOOLS

---

### 7.1 python-dotenv
| | |
|---|---|
| **Category** | Environment Configuration |
| **Why chosen** | Loads environment variables from a `.env` file, keeping secrets (database URL, API keys) out of source code. |
| **Used for** | Database URL, secret key configuration |

---

### 7.2 aiofiles
| | |
|---|---|
| **Category** | Async File I/O |
| **Why chosen** | Provides async file operations compatible with FastAPI's async request handlers. |
| **Used for** | Async file reading in upload handlers |

---

## 8. SUMMARY TABLE

| Library | Category | Language | Why Used |
|---------|----------|----------|----------|
| React 18 | UI Framework | JavaScript | Component-based UI, fast re-renders |
| Vite | Build Tool | JavaScript | Fast dev server, HMR, API proxy |
| Tailwind CSS | Styling | CSS | Rapid UI development, dark theme |
| React Router | Routing | JavaScript | SPA navigation |
| Axios | HTTP Client | JavaScript | API calls, upload progress |
| Recharts | Charts | JavaScript | Score visualization |
| face-api.js | Face AI | JavaScript | Browser-side emotion detection |
| React Dropzone | File Upload | JavaScript | Drag-and-drop resume upload |
| React Hot Toast | Notifications | JavaScript | User feedback messages |
| Lucide React | Icons | JavaScript | Consistent SVG icons |
| FastAPI | Web Framework | Python | REST API, auto-docs, validation |
| Uvicorn | ASGI Server | Python | Run FastAPI app |
| SQLAlchemy | ORM | Python | Database abstraction |
| SQLite | Database | SQL | Zero-config local storage |
| Pydantic | Validation | Python | Request/response schemas |
| spaCy | NLP | Python | Resume parsing, NER |
| scikit-learn | ML | Python | TF-IDF content scoring |
| VADER Sentiment | Sentiment | Python | Answer tone analysis |
| TextBlob | NLP | Python | Fallback sentiment |
| Whisper | Speech-to-Text | Python | Voice answer transcription |
| pdfplumber | PDF | Python | Extract text from PDFs |
| python-docx | DOCX | Python | Extract text from Word files |
| Docker | Container | DevOps | Consistent deployment |
| Nginx | Web Server | DevOps | Serve frontend, proxy API |

---

## 9. KEY DESIGN DECISIONS

### Why FastAPI over Flask/Django?
FastAPI is 2–3x faster than Flask, has built-in request validation via Pydantic, and auto-generates Swagger documentation. For an AI system with complex request/response schemas, this saves significant development time.

### Why SQLite over PostgreSQL?
SQLite requires zero configuration and runs as a single file — ideal for local deployment and demos. The same SQLAlchemy code works with PostgreSQL in production by changing one environment variable.

### Why face-api.js (browser) over server-side face detection?
Running face detection in the browser means webcam video never leaves the user's device. This is a critical privacy decision. face-api.js uses TensorFlow.js to run neural networks directly in the browser at ~30ms per frame.

### Why VADER over a transformer-based sentiment model?
VADER is rule-based, requires no GPU, and works instantly. For interview answer text (short, conversational), VADER performs comparably to transformer models while being 100x faster and requiring no model download.

### Why TF-IDF over pure keyword matching?
TF-IDF weighs words by their importance in the document relative to the corpus. This means common words like "the" are ignored while domain-specific terms like "gradient descent" are weighted highly — giving a more accurate relevance score than simple keyword counting.

---

*Document prepared for AI Interview Preparation & Evaluation System — Viva/Presentation Reference*
