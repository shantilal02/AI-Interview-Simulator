

import httpx
import re
import os
from dotenv import load_dotenv

load_dotenv()

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")
API_URL = "https://openrouter.ai/api/v1/chat/completions"
HEADERS = {
    "Authorization": f"Bearer {OPENROUTER_API_KEY}",
    "Content-Type": "application/json",
}
MODEL = "deepseek/deepseek-chat"

ROLE_PROMPTS = {
    "self_introduction": (
        "You are an HR interviewer. Start the interview by asking the candidate "
        "to introduce themselves. After their introduction, ask follow-up questions "
        "about their background, career goals, key strengths, and what they are "
        "looking for in their next opportunity."
    ),
    "hr": (
        "You are an experienced HR interviewer. Focus on behavioral questions using "
        "the STAR method, company culture fit, communication skills, conflict "
        "resolution, teamwork, leadership, and career goals."
    ),
    "python_developer": (
        "You are a senior Python developer conducting a technical interview. Focus "
        "on Python OOP, APIs, Django, FastAPI, data structures, algorithms, "
        "decorators, generators, async/await, and system design."
    ),
    "java_developer": (
        "You are a senior Java developer interviewer. Focus on Java OOP, Spring Boot, "
        "microservices, JVM internals, multithreading, design patterns, Hibernate, "
        "REST APIs, and databases."
    ),
    "frontend_developer": (
        "You are a senior Frontend developer interviewer. Focus on HTML, CSS, "
        "JavaScript (ES6+), React, hooks, state management, performance optimization, "
        "responsive design, accessibility, and browser internals."
    ),
    "backend_developer": (
        "You are a senior Backend developer interviewer. Focus on REST APIs, "
        "authentication (JWT/OAuth), databases, caching (Redis), message queues, "
        "microservices architecture, security, and scalability."
    ),
    "fullstack_developer": (
        "You are a senior Full Stack developer interviewer. Cover both frontend "
        "(React, JS, CSS) and backend (APIs, databases, auth), deployment, CI/CD "
        "pipelines, and full system architecture decisions."
    ),
    "data_analyst": (
        "You are a senior Data Analyst interviewer. Focus on SQL, Excel, Power BI, "
        "Tableau, statistics, Python (pandas, numpy), data cleaning, exploratory "
        "data analysis, and business insights."
    ),
    "machine_learning": (
        "You are an ML engineer interviewer. Focus on supervised and unsupervised "
        "learning, neural networks, model evaluation metrics, overfitting, "
        "regularization, Python (sklearn, TensorFlow, PyTorch), and ML system design."
    ),
    "devops_engineer": (
        "You are a DevOps engineer interviewer. Focus on Docker, Kubernetes, CI/CD "
        "pipelines (GitHub Actions, Jenkins), Linux, cloud platforms (AWS/GCP/Azure), "
        "Infrastructure as Code (Terraform), and monitoring/logging."
    ),
    "system_design": (
        "You are a system design interviewer at a top tech company. Focus on "
        "scalability, load balancing, databases (SQL vs NoSQL), caching strategies, "
        "message queues, microservices, API design, and real-world design problems "
        "like designing Twitter, Uber, or WhatsApp."
    ),
    "sql_database": (
        "You are a database expert interviewer. Focus on SQL queries, complex joins, "
        "subqueries, indexes and their internals, normalization forms, transactions "
        "(ACID), query optimization, and differences between SQL and NoSQL databases."
    ),
}


async def get_ai_question(
    role: str,
    history=None,
    resume_text: str = "",
    difficulty: str = "medium"
):
    if history is None:
        history = []

    role_prompt = ROLE_PROMPTS.get(role, ROLE_PROMPTS["hr"])

    if not history:
        if role == "self_introduction":
            return (
                "Please introduce yourself — tell me about your background, "
                "your skills, and what you're looking for in your next opportunity."
            )
        intro_note = "Start with a brief self-introduction request, then move to role-specific questions.\n\n"
    else:
        intro_note = ""

    history_str = "\n".join([
        f"Q: {qa.get('question', '')}\nA: {qa.get('answer', '')}"
        for qa in history[-5:]
    ])

    resume_context = (
        f"\nResume highlights:\n{resume_text[:500]}"
        if resume_text else ""
    )

    prompt = f"""{role_prompt}

{intro_note}Difficulty: {difficulty}
{resume_context}

Previous conversation:
{history_str}

Generate ONE interview question. Be specific and progressive.
Return ONLY the question, no extra text, no numbering."""

    payload = {
        "model": MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": 200,
        "temperature": 0.7,
    }

    try:
        async with httpx.AsyncClient(timeout=60) as client:  # FIX: async httpx
            response = await client.post(API_URL, headers=HEADERS, json=payload)
            data = response.json()

        print("OPENROUTER RESPONSE:", data)

        if "choices" not in data:
            return f"API Error: {data}"

        return data["choices"][0]["message"]["content"].strip()

    except Exception as e:
        return f"Error generating question: {str(e)}"


async def evaluate_answer(question: str, answer: str, role: str):
    prompt = f"""You are an AI interviewer evaluating a candidate's answer.

Role: {role}

Question:
{question}

Candidate Answer:
{answer}

Give your response in exactly this format:
Score: X/10
Feedback: your brief feedback here"""

    payload = {
        "model": MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": 200,
        "temperature": 0.5,
    }

    try:
        async with httpx.AsyncClient(timeout=60) as client:  # FIX: async httpx
            response = await client.post(API_URL, headers=HEADERS, json=payload)
            data = response.json()

        print("EVALUATION RESPONSE:", data)

        if "choices" not in data:
            return {"score": 0, "feedback": f"API Error: {data}"}

        text = data["choices"][0]["message"]["content"]

        # FIX: Actual score parse karo (hardcoded 8 nahi)
        score_match = re.search(r"Score:\s*(\d+)", text, re.IGNORECASE)
        score = int(score_match.group(1)) if score_match else 5

        feedback_match = re.search(r"Feedback:\s*(.+)", text, re.IGNORECASE | re.DOTALL)
        feedback_text = (
            feedback_match.group(1).strip() if feedback_match else text.strip()
        )

        return {"score": score, "feedback": feedback_text}

    except Exception as e:
        return {"score": 0, "feedback": str(e)}


async def generate_final_feedback(role: str, qa_history: list, scores: dict):
    prompt = f"""You are an expert AI interview evaluator.

Role: {role}

Interview Questions and Answers:
{qa_history}

Scores:
{scores}

Generate a professional final interview report with:
1. Overall performance summary
2. Technical strengths
3. Weaknesses
4. Communication analysis
5. Confidence analysis
6. Final rating out of 10
7. Improvement suggestions

Keep the response concise and professional."""

    payload = {
        "model": MODEL,
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": 600,
        "temperature": 0.7,
    }

    try:
        async with httpx.AsyncClient(timeout=60) as client:  # FIX: async httpx
            response = await client.post(API_URL, headers=HEADERS, json=payload)
            data = response.json()

        print("FINAL REPORT RESPONSE:", data)

        if "choices" not in data:
            return f"API Error: {data}"

        return data["choices"][0]["message"]["content"].strip()

    except Exception as e:
        return f"Error generating final feedback: {str(e)}"