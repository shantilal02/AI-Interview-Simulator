from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class InterviewStart(BaseModel):
    role: str  # python_developer, data_analyst, java_developer, hr
    difficulty: str = "medium"  # easy, medium, hard
    resume_id: Optional[str] = None

class QAEntry(BaseModel):
    question: str
    answer: str
    emotion: Optional[str] = None
    confidence_score: Optional[float] = None
    voice_analysis: Optional[dict] = None
    timestamp: datetime = datetime.utcnow()

class InterviewSession(BaseModel):
    user_id: str
    role: str
    difficulty: str
    qa_history: List[QAEntry] = []
    started_at: datetime = datetime.utcnow()
    status: str = "active"