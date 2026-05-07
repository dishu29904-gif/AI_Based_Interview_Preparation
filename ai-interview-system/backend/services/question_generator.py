"""
Question generation service — with expected answers, hints, and difficulty levels.
"""
import random
from typing import List, Dict, Any

# ─── Behavioral questions ─────────────────────────────────────────────────────
BEHAVIORAL_QUESTIONS = [
    {
        "text": "Tell me about a time you faced a significant technical challenge. How did you overcome it?",
        "category": "Problem Solving", "difficulty": "medium",
        "keywords": ["challenge", "solution", "approach", "result", "learned"],
        "hint": "Use the STAR method: Situation, Task, Action, Result.",
        "expected_answer": "Describe a specific challenge, the steps you took to analyze and solve it, the tools or techniques used, and the measurable outcome. Mention what you learned from the experience."
    },
    {
        "text": "Describe a situation where you had to work under tight deadlines. What was your approach?",
        "category": "Time Management", "difficulty": "easy",
        "keywords": ["deadline", "prioritize", "manage", "deliver", "pressure"],
        "hint": "Focus on prioritization techniques and how you communicated with stakeholders.",
        "expected_answer": "Explain how you prioritized tasks, broke work into milestones, communicated progress, and delivered on time. Mention any tools like Jira or Trello used for tracking."
    },
    {
        "text": "Give an example of a time you worked effectively in a team. What was your role?",
        "category": "Teamwork", "difficulty": "easy",
        "keywords": ["team", "collaborate", "contribute", "communicate", "role"],
        "hint": "Highlight your specific contribution and how you handled disagreements.",
        "expected_answer": "Describe the team size, your specific role, how you collaborated, resolved conflicts, and the outcome. Emphasize communication and shared ownership."
    },
    {
        "text": "Tell me about a project you're most proud of. What made it successful?",
        "category": "Achievement", "difficulty": "easy",
        "keywords": ["project", "success", "impact", "contribution", "outcome"],
        "hint": "Quantify the impact — users affected, performance improvement, revenue generated.",
        "expected_answer": "Describe the project scope, your contributions, technical decisions made, challenges overcome, and measurable results. Show ownership and initiative."
    },
    {
        "text": "Describe a time you had a conflict with a colleague. How did you resolve it?",
        "category": "Conflict Resolution", "difficulty": "medium",
        "keywords": ["conflict", "resolve", "communicate", "compromise", "outcome"],
        "hint": "Show empathy and focus on the resolution process, not the conflict itself.",
        "expected_answer": "Describe the disagreement professionally, how you initiated a conversation, listened to their perspective, found common ground, and reached a resolution that benefited the team."
    },
    {
        "text": "How do you stay updated with the latest trends in your field?",
        "category": "Learning", "difficulty": "easy",
        "keywords": ["learn", "update", "resources", "practice", "growth"],
        "hint": "Mention specific resources: blogs, courses, conferences, open-source contributions.",
        "expected_answer": "Mention specific sources like tech blogs, online courses (Coursera, Udemy), GitHub trending, conferences, and personal projects. Show a habit of continuous learning."
    },
    {
        "text": "Tell me about a time you failed. What did you learn from it?",
        "category": "Resilience", "difficulty": "medium",
        "keywords": ["failure", "learn", "improve", "adapt", "growth"],
        "hint": "Be honest about the failure but focus 70% of your answer on what you learned.",
        "expected_answer": "Describe a genuine failure, take ownership without blaming others, explain the root cause analysis, and detail the specific changes you made to prevent recurrence."
    },
    {
        "text": "Describe your approach to breaking down a complex problem.",
        "category": "Analytical Thinking", "difficulty": "medium",
        "keywords": ["analyze", "break down", "steps", "approach", "solution"],
        "hint": "Mention divide-and-conquer, first principles thinking, or systematic debugging.",
        "expected_answer": "Explain how you decompose problems into smaller parts, identify dependencies, research existing solutions, prototype, and iterate. Give a concrete example."
    },
    {
        "text": "How do you handle receiving critical feedback on your work?",
        "category": "Feedback", "difficulty": "easy",
        "keywords": ["feedback", "improve", "accept", "implement", "growth"],
        "hint": "Show that you separate your ego from your work and treat feedback as data.",
        "expected_answer": "Describe how you actively listen, ask clarifying questions, thank the person, reflect on the feedback, and implement changes. Give an example where feedback improved your work."
    },
    {
        "text": "Tell me about a time you had to learn a new technology quickly. How did you approach it?",
        "category": "Adaptability", "difficulty": "medium",
        "keywords": ["learn", "adapt", "quick", "resources", "apply"],
        "hint": "Mention your learning strategy: docs, tutorials, building a small project.",
        "expected_answer": "Describe the technology, your learning plan (official docs, tutorials, hands-on project), timeline, and how you applied it successfully. Show structured self-learning ability."
    },
]

# ─── Technical questions ──────────────────────────────────────────────────────
TECHNICAL_QUESTIONS: Dict[str, List[Dict[str, Any]]] = {
    "Python": [
        {
            "text": "Explain the difference between a list and a tuple in Python. When would you use each?",
            "difficulty": "easy",
            "keywords": ["mutable", "immutable", "list", "tuple", "performance"],
            "hint": "Think about mutability and use cases like dictionary keys.",
            "expected_answer": "Lists are mutable (can be changed after creation) while tuples are immutable. Use lists for collections that change (shopping cart), tuples for fixed data (coordinates, RGB values). Tuples are slightly faster and can be used as dictionary keys."
        },
        {
            "text": "What are Python decorators and how do they work? Give a practical example.",
            "difficulty": "medium",
            "keywords": ["decorator", "wrapper", "function", "syntax", "@"],
            "hint": "A decorator is a function that takes a function and returns a modified function.",
            "expected_answer": "Decorators are functions that wrap other functions to add behavior without modifying the original. They use @syntax. Example: @login_required checks authentication before executing a view. Internally they use *args/**kwargs to pass through arguments."
        },
        {
            "text": "Explain Python's GIL and its impact on multithreading.",
            "difficulty": "hard",
            "keywords": ["GIL", "thread", "concurrency", "multiprocessing", "performance"],
            "hint": "GIL = Global Interpreter Lock. Think about CPU-bound vs I/O-bound tasks.",
            "expected_answer": "The GIL is a mutex that allows only one thread to execute Python bytecode at a time. It prevents true parallelism for CPU-bound tasks. For I/O-bound tasks, threading still helps. Use multiprocessing for CPU-bound parallelism as each process has its own GIL."
        },
        {
            "text": "What is the difference between `__init__` and `__new__` in Python?",
            "difficulty": "hard",
            "keywords": ["init", "new", "constructor", "instance", "metaclass"],
            "hint": "__new__ creates the object, __init__ initializes it.",
            "expected_answer": "__new__ is called first and creates the instance (allocates memory). __init__ is called after and initializes the instance attributes. You override __new__ for immutable types or metaclasses. For most classes, only __init__ is needed."
        },
        {
            "text": "How does Python's garbage collection work?",
            "difficulty": "medium",
            "keywords": ["garbage collection", "reference counting", "memory", "cycle", "gc"],
            "hint": "Python uses reference counting as primary mechanism plus a cyclic garbage collector.",
            "expected_answer": "Python uses reference counting — when an object's count reaches 0, it's deallocated. For circular references, Python has a cyclic garbage collector (gc module) that detects and collects reference cycles. You can manually trigger with gc.collect()."
        },
    ],
    "Machine Learning": [
        {
            "text": "Explain the bias-variance tradeoff in machine learning.",
            "difficulty": "medium",
            "keywords": ["bias", "variance", "overfitting", "underfitting", "tradeoff"],
            "hint": "High bias = underfitting, high variance = overfitting.",
            "expected_answer": "Bias is error from wrong assumptions (underfitting — model too simple). Variance is error from sensitivity to training data (overfitting — model too complex). The goal is to minimize total error = bias² + variance + irreducible noise. Regularization, cross-validation, and ensemble methods help balance this."
        },
        {
            "text": "What is cross-validation and why is it important?",
            "difficulty": "easy",
            "keywords": ["cross-validation", "k-fold", "generalization", "overfitting"],
            "hint": "It's a technique to estimate how well a model generalizes to unseen data.",
            "expected_answer": "Cross-validation splits data into k folds, trains on k-1 and validates on 1, repeated k times. It gives a reliable performance estimate, detects overfitting, and makes better use of limited data than a single train-test split. K=5 or K=10 are common choices."
        },
        {
            "text": "Explain the difference between supervised, unsupervised, and reinforcement learning.",
            "difficulty": "easy",
            "keywords": ["supervised", "unsupervised", "reinforcement", "labels", "reward"],
            "hint": "Think about whether you have labeled data and whether there's an agent.",
            "expected_answer": "Supervised: labeled data, learn input→output mapping (classification, regression). Unsupervised: no labels, find patterns (clustering, dimensionality reduction). Reinforcement: agent learns by taking actions and receiving rewards/penalties (game playing, robotics)."
        },
        {
            "text": "How do you handle imbalanced datasets?",
            "difficulty": "medium",
            "keywords": ["imbalanced", "SMOTE", "oversampling", "undersampling", "class weight"],
            "hint": "Think about both data-level and algorithm-level approaches.",
            "expected_answer": "Data-level: oversampling minority class (SMOTE), undersampling majority class. Algorithm-level: class_weight='balanced', threshold tuning. Evaluation: use F1, AUC-ROC instead of accuracy. Ensemble methods like BalancedRandomForest also help."
        },
        {
            "text": "Explain gradient descent and its variants (SGD, Adam, RMSprop).",
            "difficulty": "hard",
            "keywords": ["gradient descent", "SGD", "Adam", "learning rate", "optimization"],
            "hint": "Focus on how each variant handles the learning rate and momentum.",
            "expected_answer": "Gradient descent minimizes loss by moving in the direction of steepest descent. SGD uses one sample per update (noisy but fast). Mini-batch uses small batches. Adam combines momentum and adaptive learning rates per parameter. RMSprop adapts learning rates using moving average of squared gradients."
        },
    ],
    "React": [
        {
            "text": "Explain the React component lifecycle and the role of useEffect.",
            "difficulty": "medium",
            "keywords": ["lifecycle", "useEffect", "mount", "unmount", "cleanup"],
            "hint": "useEffect with [] runs on mount, with dependencies runs on change, return function is cleanup.",
            "expected_answer": "useEffect replaces lifecycle methods. Empty deps [] = componentDidMount. With deps = componentDidUpdate for those deps. Return function = componentWillUnmount (cleanup). Used for API calls, subscriptions, DOM manipulation. Runs after render."
        },
        {
            "text": "What is the Virtual DOM and how does React use it?",
            "difficulty": "easy",
            "keywords": ["virtual DOM", "reconciliation", "diffing", "performance", "render"],
            "hint": "It's an in-memory representation that React diffs against the real DOM.",
            "expected_answer": "The Virtual DOM is a lightweight JS object tree mirroring the real DOM. When state changes, React creates a new VDOM, diffs it against the previous (reconciliation), and only updates changed real DOM nodes (patching). This batches updates and minimizes expensive DOM operations."
        },
        {
            "text": "Explain the difference between controlled and uncontrolled components.",
            "difficulty": "medium",
            "keywords": ["controlled", "uncontrolled", "state", "ref", "form"],
            "hint": "Controlled = React state drives the value. Uncontrolled = DOM drives the value.",
            "expected_answer": "Controlled: form element value is driven by React state via value prop and onChange handler. Single source of truth. Uncontrolled: DOM manages its own state, accessed via refs. Controlled is preferred for validation and dynamic forms. Uncontrolled is simpler for basic forms."
        },
        {
            "text": "How does React Context API work and when should you use it vs Redux?",
            "difficulty": "hard",
            "keywords": ["context", "provider", "consumer", "state management", "Redux"],
            "hint": "Context avoids prop drilling. Redux is better for complex, frequently-updated global state.",
            "expected_answer": "Context provides a way to pass data through the component tree without prop drilling. Use Context for low-frequency updates (theme, locale, auth). Use Redux for complex state with many updates, time-travel debugging, or when multiple components need to update the same state frequently."
        },
        {
            "text": "What are React hooks? Explain useState, useEffect, and useCallback.",
            "difficulty": "easy",
            "keywords": ["hooks", "useState", "useEffect", "useCallback", "functional"],
            "hint": "Hooks let functional components use state and lifecycle features.",
            "expected_answer": "Hooks add state and lifecycle to functional components. useState manages local state. useEffect handles side effects (API calls, subscriptions). useCallback memoizes functions to prevent unnecessary re-renders of child components that receive functions as props."
        },
    ],
    "JavaScript": [
        {
            "text": "Explain closures in JavaScript with a practical example.",
            "difficulty": "medium",
            "keywords": ["closure", "scope", "function", "variable", "lexical"],
            "hint": "A closure is a function that remembers its outer scope even after the outer function returns.",
            "expected_answer": "A closure is a function that retains access to its lexical scope. Example: a counter factory function returns an inner function that increments a private count variable. The inner function 'closes over' count. Used for data encapsulation, factory functions, and module patterns."
        },
        {
            "text": "What is the event loop in JavaScript? How does async/await work?",
            "difficulty": "hard",
            "keywords": ["event loop", "async", "await", "promise", "microtask"],
            "hint": "Call stack, Web APIs, callback queue, microtask queue — know the order.",
            "expected_answer": "The event loop processes the call stack first, then microtasks (Promises), then macrotasks (setTimeout). async/await is syntactic sugar over Promises. await pauses execution of the async function and yields control back to the event loop until the Promise resolves."
        },
        {
            "text": "Explain prototypal inheritance in JavaScript.",
            "difficulty": "medium",
            "keywords": ["prototype", "inheritance", "chain", "__proto__", "Object.create"],
            "hint": "Every object has a [[Prototype]] that forms a chain up to Object.prototype.",
            "expected_answer": "Objects inherit from other objects via the prototype chain. When accessing a property, JS looks up the chain until found or null. Object.create() creates an object with a specified prototype. ES6 classes are syntactic sugar over prototypal inheritance."
        },
        {
            "text": "What is the difference between `==` and `===` in JavaScript?",
            "difficulty": "easy",
            "keywords": ["equality", "type coercion", "strict", "loose"],
            "hint": "== does type coercion, === does not.",
            "expected_answer": "== (loose equality) performs type coercion before comparison (0 == '0' is true). === (strict equality) checks both value and type without coercion (0 === '0' is false). Always prefer === to avoid unexpected coercion bugs."
        },
    ],
    "SQL": [
        {
            "text": "Explain the difference between INNER JOIN, LEFT JOIN, and FULL OUTER JOIN.",
            "difficulty": "easy",
            "keywords": ["inner join", "left join", "outer join", "null", "matching"],
            "hint": "Think about which rows are included when there's no match.",
            "expected_answer": "INNER JOIN: only matching rows from both tables. LEFT JOIN: all rows from left table, NULLs for non-matching right rows. RIGHT JOIN: opposite. FULL OUTER JOIN: all rows from both tables, NULLs where no match. Use LEFT JOIN when you want all records from the primary table."
        },
        {
            "text": "What are database indexes and how do they improve query performance?",
            "difficulty": "medium",
            "keywords": ["index", "performance", "B-tree", "query optimization", "trade-off"],
            "hint": "Indexes speed up reads but slow down writes. Think about the trade-off.",
            "expected_answer": "Indexes are data structures (usually B-trees) that allow fast lookup of rows by column values. They speed up SELECT queries but slow down INSERT/UPDATE/DELETE. Create indexes on frequently queried columns, foreign keys, and columns used in WHERE/JOIN/ORDER BY clauses."
        },
        {
            "text": "Explain ACID properties in database transactions.",
            "difficulty": "medium",
            "keywords": ["atomicity", "consistency", "isolation", "durability", "transaction"],
            "hint": "Each letter stands for a property: Atomicity, Consistency, Isolation, Durability.",
            "expected_answer": "Atomicity: all operations succeed or all fail (no partial commits). Consistency: database moves from one valid state to another. Isolation: concurrent transactions don't interfere. Durability: committed transactions survive system failures. These ensure reliable transaction processing."
        },
    ],
    "Docker": [
        {
            "text": "Explain the difference between a Docker image and a Docker container.",
            "difficulty": "easy",
            "keywords": ["image", "container", "layer", "Dockerfile", "runtime"],
            "hint": "Image is the blueprint, container is the running instance.",
            "expected_answer": "An image is a read-only template with layers (OS, dependencies, app code) built from a Dockerfile. A container is a running instance of an image with a writable layer. Multiple containers can run from the same image. Images are stored in registries like Docker Hub."
        },
        {
            "text": "What is Docker Compose and when would you use it?",
            "difficulty": "medium",
            "keywords": ["compose", "multi-container", "services", "networking", "yaml"],
            "hint": "Docker Compose orchestrates multiple containers defined in a YAML file.",
            "expected_answer": "Docker Compose defines and runs multi-container applications via docker-compose.yml. It manages service dependencies, networking, volumes, and environment variables. Use it for local development with multiple services (app + database + cache). For production, use Kubernetes or Docker Swarm."
        },
    ],
    "AWS": [
        {
            "text": "Explain the difference between EC2, Lambda, and ECS. When would you use each?",
            "difficulty": "medium",
            "keywords": ["EC2", "Lambda", "ECS", "serverless", "containers"],
            "hint": "Think about control vs convenience and cost model (always-on vs per-invocation).",
            "expected_answer": "EC2: full VM control, good for long-running workloads needing specific configs. Lambda: serverless, event-driven, pay-per-invocation, ideal for short tasks <15min. ECS: container orchestration, good for microservices needing more control than Lambda but less than EC2."
        },
        {
            "text": "What is the difference between S3 and EBS storage?",
            "difficulty": "easy",
            "keywords": ["S3", "EBS", "object storage", "block storage", "use case"],
            "hint": "S3 is object storage (files), EBS is block storage (like a hard drive for EC2).",
            "expected_answer": "S3 is object storage — stores files as objects with metadata, accessible via HTTP, highly durable, good for static assets, backups, data lakes. EBS is block storage — attached to EC2 instances like a hard drive, low latency, good for databases and OS volumes."
        },
    ],
    "Data Science": [
        {
            "text": "Walk me through your typical data preprocessing pipeline.",
            "difficulty": "medium",
            "keywords": ["cleaning", "missing values", "normalization", "encoding", "feature engineering"],
            "hint": "Cover: missing values, outliers, encoding, scaling, feature selection.",
            "expected_answer": "1) Data exploration (shape, dtypes, describe). 2) Handle missing values (impute or drop). 3) Remove/cap outliers. 4) Encode categoricals (one-hot, label encoding). 5) Scale numerics (StandardScaler, MinMaxScaler). 6) Feature engineering. 7) Train-test split. 8) Feature selection."
        },
        {
            "text": "How do you evaluate a regression model vs a classification model?",
            "difficulty": "medium",
            "keywords": ["RMSE", "MAE", "accuracy", "F1", "AUC-ROC", "metrics"],
            "hint": "Regression: error magnitude. Classification: correct predictions and class balance.",
            "expected_answer": "Regression: MAE (mean absolute error), RMSE (penalizes large errors), R² (variance explained). Classification: Accuracy (balanced data), Precision/Recall/F1 (imbalanced), AUC-ROC (threshold-independent), Confusion Matrix. Always choose metrics aligned with business goals."
        },
        {
            "text": "Explain feature engineering and its importance.",
            "difficulty": "medium",
            "keywords": ["feature", "engineering", "selection", "transformation", "importance"],
            "hint": "Feature engineering often matters more than model choice.",
            "expected_answer": "Feature engineering creates new informative features from raw data. Techniques: polynomial features, interaction terms, log transforms, date decomposition, aggregations. It improves model performance by making patterns more explicit. Feature selection (removing irrelevant features) reduces overfitting and training time."
        },
    ],
    "General": [
        {
            "text": "Explain the concept of RESTful APIs. What are the key principles?",
            "difficulty": "easy",
            "keywords": ["REST", "stateless", "HTTP", "endpoints", "CRUD"],
            "hint": "REST has 6 constraints: stateless, client-server, cacheable, uniform interface, layered, code-on-demand.",
            "expected_answer": "REST is an architectural style using HTTP. Key principles: stateless (no server-side session), uniform interface (standard HTTP methods), resource-based URLs, cacheable responses, client-server separation. CRUD maps to GET/POST/PUT/DELETE. Returns JSON/XML."
        },
        {
            "text": "What is the difference between SQL and NoSQL databases?",
            "difficulty": "easy",
            "keywords": ["SQL", "NoSQL", "schema", "scalability", "ACID"],
            "hint": "SQL = structured, ACID, relational. NoSQL = flexible schema, horizontal scaling.",
            "expected_answer": "SQL: structured schema, ACID transactions, relational (joins), vertical scaling. Good for complex queries and consistency. NoSQL: flexible schema, horizontal scaling, various models (document, key-value, graph). Good for large-scale, high-velocity data. Choose based on consistency vs availability needs."
        },
        {
            "text": "Explain the concept of version control and the Git workflow.",
            "difficulty": "easy",
            "keywords": ["git", "branch", "merge", "commit", "pull request"],
            "hint": "Focus on branching strategy: feature branches, main/develop, pull requests.",
            "expected_answer": "Git tracks code changes with commits. Workflow: create feature branch from main, make commits, push to remote, open pull request for code review, merge to main after approval. Use meaningful commit messages. Branching strategies: GitFlow, trunk-based development."
        },
        {
            "text": "What is CI/CD and why is it important?",
            "difficulty": "medium",
            "keywords": ["CI", "CD", "pipeline", "automation", "testing", "deployment"],
            "hint": "CI = automated testing on every commit. CD = automated deployment.",
            "expected_answer": "CI (Continuous Integration): automatically build and test code on every commit, catching bugs early. CD (Continuous Delivery/Deployment): automatically deploy to staging/production after tests pass. Benefits: faster releases, fewer bugs, consistent deployments. Tools: GitHub Actions, Jenkins, GitLab CI."
        },
        {
            "text": "Explain the SOLID principles in software design.",
            "difficulty": "hard",
            "keywords": ["single responsibility", "open closed", "Liskov", "interface", "dependency"],
            "hint": "Each letter: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation, Dependency Inversion.",
            "expected_answer": "S: Single Responsibility — one class, one reason to change. O: Open/Closed — open for extension, closed for modification. L: Liskov Substitution — subclasses must be substitutable for base classes. I: Interface Segregation — many specific interfaces over one general. D: Dependency Inversion — depend on abstractions, not concretions."
        },
    ],
}

ROLE_QUESTIONS: Dict[str, List[str]] = {
    "Data Scientist":    ["Machine Learning", "Python", "Data Science", "SQL", "General"],
    "Web Developer":     ["JavaScript", "React", "SQL", "General"],
    "Backend Developer": ["Python", "SQL", "Docker", "General"],
    "Frontend Developer":["JavaScript", "React", "General"],
    "DevOps Engineer":   ["Docker", "AWS", "General"],
    "Software Engineer": ["Python", "SQL", "General"],
    "Data Engineer":     ["Python", "SQL", "Docker", "General"],
    "Mobile Developer":  ["General"],
}

DIFFICULTY_COUNTS = {
    "easy":   {"technical": 5, "behavioral": 5},
    "medium": {"technical": 7, "behavioral": 3},
    "hard":   {"technical": 9, "behavioral": 1},
}


def generate_questions(
    role: str,
    skills: List[str],
    difficulty: str = "medium",
    num_technical: int = None,
    num_behavioral: int = None,
) -> List[Dict[str, Any]]:
    counts = DIFFICULTY_COUNTS.get(difficulty, DIFFICULTY_COUNTS["medium"])
    n_tech = num_technical if num_technical is not None else counts["technical"]
    n_beh  = num_behavioral if num_behavioral is not None else counts["behavioral"]

    questions = []
    used_texts = set()
    categories = _get_relevant_categories(role, skills)

    # Collect technical questions filtered by difficulty
    candidate_technical = []
    for category in categories:
        if category in TECHNICAL_QUESTIONS:
            for q in TECHNICAL_QUESTIONS[category]:
                q_diff = q.get("difficulty", "medium")
                # For easy mode: only easy. Medium: easy+medium. Hard: all.
                if difficulty == "easy" and q_diff != "easy":
                    continue
                if difficulty == "medium" and q_diff == "hard":
                    continue
                candidate_technical.append({
                    "question_text":     q["text"],
                    "question_type":     "technical",
                    "category":          category,
                    "expected_keywords": q["keywords"],
                    "expected_answer":   q.get("expected_answer", ""),
                    "hint":              q.get("hint", ""),
                    "difficulty":        q_diff,
                })

    random.shuffle(candidate_technical)
    for q in candidate_technical:
        if q["question_text"] not in used_texts and len(questions) < n_tech:
            questions.append(q)
            used_texts.add(q["question_text"])

    # Fill remaining with General
    if len(questions) < n_tech:
        for q in TECHNICAL_QUESTIONS.get("General", []):
            if q["text"] not in used_texts and len(questions) < n_tech:
                questions.append({
                    "question_text":     q["text"],
                    "question_type":     "technical",
                    "category":          "General",
                    "expected_keywords": q["keywords"],
                    "expected_answer":   q.get("expected_answer", ""),
                    "hint":              q.get("hint", ""),
                    "difficulty":        q.get("difficulty", "medium"),
                })
                used_texts.add(q["text"])

    # Behavioral questions
    beh_pool = BEHAVIORAL_QUESTIONS.copy()
    random.shuffle(beh_pool)
    for q in beh_pool:
        if q["text"] not in used_texts and len(questions) < n_tech + n_beh:
            questions.append({
                "question_text":     q["text"],
                "question_type":     "behavioral",
                "category":          q["category"],
                "expected_keywords": q["keywords"],
                "expected_answer":   q.get("expected_answer", ""),
                "hint":              q.get("hint", ""),
                "difficulty":        q.get("difficulty", "medium"),
            })
            used_texts.add(q["text"])

    for i, q in enumerate(questions):
        q["order_index"] = i

    return questions


def _get_relevant_categories(role: str, skills: List[str]) -> List[str]:
    categories = set(ROLE_QUESTIONS.get(role, ROLE_QUESTIONS.get("Software Engineer", [])))
    skills_lower = [s.lower() for s in skills]
    skill_map = {
        "python": "Python", "machine learning": "Machine Learning",
        "deep learning": "Machine Learning", "react": "React",
        "javascript": "JavaScript", "typescript": "JavaScript",
        "sql": "SQL", "mysql": "SQL", "postgresql": "SQL",
        "docker": "Docker", "aws": "AWS", "azure": "AWS",
        "data science": "Data Science", "pandas": "Data Science",
        "numpy": "Data Science",
    }
    for skill in skills_lower:
        for key, cat in skill_map.items():
            if key in skill:
                categories.add(cat)
    return list(categories)
