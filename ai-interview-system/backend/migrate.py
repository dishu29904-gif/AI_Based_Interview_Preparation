"""
Database migration script — adds new columns to existing tables.
Run once: python migrate.py
"""
import sqlite3
import os

DB_PATH = "interview.db"

if not os.path.exists(DB_PATH):
    print("No database found — will be created on first server start.")
    exit(0)

conn = sqlite3.connect(DB_PATH)
cur  = conn.cursor()

def get_columns(table):
    cur.execute(f"PRAGMA table_info({table})")
    return [row[1] for row in cur.fetchall()]

def add_column(table, col, definition):
    if col not in get_columns(table):
        cur.execute(f"ALTER TABLE {table} ADD COLUMN {col} {definition}")
        print(f"  + {table}.{col}")
    else:
        print(f"  . {table}.{col} (already exists)")

print("Running migrations...")

# interview_sessions
add_column("interview_sessions", "difficulty",         "TEXT DEFAULT 'medium'")
add_column("interview_sessions", "mode",               "TEXT DEFAULT 'practice'")
add_column("interview_sessions", "time_limit_seconds", "INTEGER")
add_column("interview_sessions", "paused_at",          "DATETIME")

# questions
add_column("questions", "expected_answer", "TEXT")
add_column("questions", "hint",            "TEXT")
add_column("questions", "difficulty",      "TEXT DEFAULT 'medium'")

# answers
add_column("answers", "time_taken_seconds", "INTEGER")
add_column("answers", "hint_used",          "INTEGER DEFAULT 0")

# scores
add_column("scores", "hints_used", "INTEGER DEFAULT 0")

# leaderboard table
cur.execute("""
    CREATE TABLE IF NOT EXISTS leaderboard (
        id                 INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id         INTEGER UNIQUE,
        player_name        TEXT    DEFAULT 'Anonymous',
        target_role        TEXT,
        difficulty         TEXT    DEFAULT 'medium',
        overall_score      REAL,
        answered_questions INTEGER,
        total_questions    INTEGER,
        created_at         DATETIME DEFAULT CURRENT_TIMESTAMP
    )
""")
print("  . leaderboard table ensured")

conn.commit()
conn.close()
print("Migration complete!")
