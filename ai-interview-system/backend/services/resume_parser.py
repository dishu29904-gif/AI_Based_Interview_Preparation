"""
Resume parsing service.
Extracts skills, experience, education from PDF/DOCX files using NLP.
"""
import re
import io
from typing import Dict, List, Any, Tuple
from pathlib import Path

# PDF parsing
try:
    import pdfplumber
    PDF_AVAILABLE = True
except ImportError:
    PDF_AVAILABLE = False

# DOCX parsing
try:
    from docx import Document as DocxDocument
    DOCX_AVAILABLE = True
except ImportError:
    DOCX_AVAILABLE = False

# spaCy NLP
try:
    import spacy
    nlp = spacy.load("en_core_web_sm")
    SPACY_AVAILABLE = True
except Exception:
    SPACY_AVAILABLE = False
    nlp = None


# ─── Skill taxonomy ───────────────────────────────────────────────────────────

SKILL_KEYWORDS = {
    "programming": [
        "python", "java", "javascript", "typescript", "c++", "c#", "go", "rust",
        "ruby", "php", "swift", "kotlin", "scala", "r", "matlab", "perl"
    ],
    "web": [
        "react", "angular", "vue", "node.js", "express", "django", "flask",
        "fastapi", "spring", "html", "css", "sass", "tailwind", "bootstrap",
        "graphql", "rest", "api", "next.js", "nuxt"
    ],
    "data_science": [
        "machine learning", "deep learning", "tensorflow", "pytorch", "keras",
        "scikit-learn", "pandas", "numpy", "matplotlib", "seaborn", "nlp",
        "computer vision", "data analysis", "statistics", "tableau", "power bi"
    ],
    "cloud": [
        "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "ci/cd",
        "jenkins", "github actions", "devops", "microservices"
    ],
    "database": [
        "sql", "mysql", "postgresql", "mongodb", "redis", "elasticsearch",
        "sqlite", "oracle", "cassandra", "dynamodb"
    ],
    "soft_skills": [
        "leadership", "communication", "teamwork", "problem solving",
        "project management", "agile", "scrum", "collaboration"
    ]
}

# Role detection patterns
ROLE_PATTERNS = {
    "Data Scientist": ["machine learning", "deep learning", "data science", "tensorflow",
                       "pytorch", "nlp", "statistics", "data analysis", "pandas", "numpy"],
    "Web Developer": ["react", "angular", "vue", "html", "css", "javascript",
                      "node.js", "frontend", "backend", "full stack"],
    "Backend Developer": ["api", "django", "flask", "fastapi", "spring", "node.js",
                          "microservices", "rest", "graphql", "backend"],
    "Frontend Developer": ["react", "angular", "vue", "html", "css", "javascript",
                           "typescript", "ui", "ux", "frontend"],
    "DevOps Engineer": ["docker", "kubernetes", "aws", "azure", "ci/cd", "terraform",
                        "jenkins", "devops", "cloud", "infrastructure"],
    "Mobile Developer": ["android", "ios", "swift", "kotlin", "react native",
                         "flutter", "mobile", "app development"],
    "Data Engineer": ["spark", "hadoop", "kafka", "airflow", "etl", "pipeline",
                      "data warehouse", "bigquery", "redshift"],
    "Software Engineer": ["software", "programming", "algorithms", "data structures",
                          "system design", "object oriented"],
}


# ─── Text extraction ──────────────────────────────────────────────────────────

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract raw text from PDF bytes."""
    if not PDF_AVAILABLE:
        return ""
    text = ""
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
    return text


def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract raw text from DOCX bytes."""
    if not DOCX_AVAILABLE:
        return ""
    doc = DocxDocument(io.BytesIO(file_bytes))
    return "\n".join([para.text for para in doc.paragraphs if para.text.strip()])


def extract_text(file_bytes: bytes, filename: str) -> str:
    """Route to correct extractor based on file extension."""
    ext = Path(filename).suffix.lower()
    if ext == ".pdf":
        return extract_text_from_pdf(file_bytes)
    elif ext in (".docx", ".doc"):
        return extract_text_from_docx(file_bytes)
    else:
        # Try to decode as plain text
        try:
            return file_bytes.decode("utf-8")
        except Exception:
            return ""


# ─── Skill extraction ─────────────────────────────────────────────────────────

def extract_skills(text: str) -> List[str]:
    """Extract skills from resume text using keyword matching."""
    text_lower = text.lower()
    found_skills = set()

    for category, skills in SKILL_KEYWORDS.items():
        for skill in skills:
            # Use word boundary matching
            pattern = r'\b' + re.escape(skill) + r'\b'
            if re.search(pattern, text_lower):
                found_skills.add(skill.title() if len(skill) > 3 else skill.upper())

    # Also use spaCy NER if available
    if SPACY_AVAILABLE and nlp:
        doc = nlp(text[:5000])  # limit for performance
        for ent in doc.ents:
            if ent.label_ in ("ORG", "PRODUCT") and len(ent.text) > 2:
                found_skills.add(ent.text)

    return sorted(list(found_skills))


# ─── Experience extraction ────────────────────────────────────────────────────

def extract_experience(text: str) -> List[Dict[str, Any]]:
    """Extract work experience sections from resume text."""
    experience = []

    # Common section headers
    exp_section_pattern = re.compile(
        r'(EXPERIENCE|WORK EXPERIENCE|EMPLOYMENT|PROFESSIONAL EXPERIENCE|WORK HISTORY)',
        re.IGNORECASE
    )

    # Date patterns like "Jan 2020 - Dec 2022" or "2019 - Present"
    date_pattern = re.compile(
        r'((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4})'
        r'\s*[-–—to]+\s*'
        r'((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4}|Present|Current)',
        re.IGNORECASE
    )

    lines = text.split('\n')
    in_experience = False
    current_entry: Dict[str, Any] = {}

    for i, line in enumerate(lines):
        line = line.strip()
        if not line:
            continue

        # Detect section start
        if exp_section_pattern.search(line):
            in_experience = True
            continue

        # Detect other section headers (end of experience)
        if in_experience and re.match(
            r'^(EDUCATION|SKILLS|PROJECTS|CERTIFICATIONS|AWARDS|PUBLICATIONS)',
            line, re.IGNORECASE
        ):
            if current_entry:
                experience.append(current_entry)
                current_entry = {}
            in_experience = False
            continue

        if in_experience:
            date_match = date_pattern.search(line)
            if date_match:
                if current_entry:
                    experience.append(current_entry)
                current_entry = {
                    "title": line[:date_match.start()].strip() or "Position",
                    "start_date": date_match.group(1),
                    "end_date": date_match.group(2),
                    "description": ""
                }
            elif current_entry:
                current_entry["description"] = (
                    current_entry.get("description", "") + " " + line
                ).strip()

    if current_entry:
        experience.append(current_entry)

    # Fallback: return generic entry if nothing found
    if not experience:
        experience = [{"title": "See resume", "description": text[:300]}]

    return experience[:10]  # cap at 10 entries


# ─── Education extraction ─────────────────────────────────────────────────────

def extract_education(text: str) -> List[Dict[str, Any]]:
    """Extract education information from resume text."""
    education = []

    degree_pattern = re.compile(
        r'\b(B\.?S\.?|B\.?E\.?|B\.?Tech|M\.?S\.?|M\.?E\.?|M\.?Tech|MBA|Ph\.?D|'
        r'Bachelor|Master|Doctorate|Associate|Diploma)\b',
        re.IGNORECASE
    )

    year_pattern = re.compile(r'\b(19|20)\d{2}\b')

    lines = text.split('\n')
    in_education = False

    for line in lines:
        line = line.strip()
        if not line:
            continue

        if re.match(r'^EDUCATION', line, re.IGNORECASE):
            in_education = True
            continue

        if in_education and re.match(
            r'^(EXPERIENCE|SKILLS|PROJECTS|CERTIFICATIONS)',
            line, re.IGNORECASE
        ):
            in_education = False
            continue

        if in_education:
            degree_match = degree_pattern.search(line)
            year_match = year_pattern.search(line)
            if degree_match or year_match:
                education.append({
                    "degree": degree_match.group(0) if degree_match else "Degree",
                    "institution": line,
                    "year": year_match.group(0) if year_match else "N/A"
                })

    if not education:
        # Fallback: look anywhere in text
        for line in text.split('\n'):
            if degree_pattern.search(line):
                year_match = year_pattern.search(line)
                education.append({
                    "degree": degree_pattern.search(line).group(0),
                    "institution": line.strip(),
                    "year": year_match.group(0) if year_match else "N/A"
                })
                if len(education) >= 3:
                    break

    return education[:5]


# ─── Role detection ───────────────────────────────────────────────────────────

def detect_role(text: str, skills: List[str]) -> str:
    """Detect the most likely job role from resume content."""
    text_lower = text.lower()
    skills_lower = [s.lower() for s in skills]
    combined = text_lower + " " + " ".join(skills_lower)

    role_scores: Dict[str, int] = {}
    for role, keywords in ROLE_PATTERNS.items():
        score = sum(1 for kw in keywords if kw in combined)
        role_scores[role] = score

    if not role_scores or max(role_scores.values()) == 0:
        return "Software Engineer"

    return max(role_scores, key=lambda r: role_scores[r])


# ─── Main parse function ──────────────────────────────────────────────────────

def parse_resume(file_bytes: bytes, filename: str) -> Dict[str, Any]:
    """
    Full resume parsing pipeline.
    Returns dict with: raw_text, skills, experience, education, detected_role
    """
    raw_text = extract_text(file_bytes, filename)

    if not raw_text.strip():
        return {
            "raw_text": "",
            "skills": [],
            "experience": [],
            "education": [],
            "detected_role": "Software Engineer"
        }

    skills = extract_skills(raw_text)
    experience = extract_experience(raw_text)
    education = extract_education(raw_text)
    detected_role = detect_role(raw_text, skills)

    return {
        "raw_text": raw_text,
        "skills": skills,
        "experience": experience,
        "education": education,
        "detected_role": detected_role
    }
