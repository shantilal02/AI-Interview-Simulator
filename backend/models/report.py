from pydantic import BaseModel
from typing import Optional, List

class ScoreBreakdown(BaseModel):
    technical_score: float = 0
    communication_score: float = 0
    confidence_score: float = 0
    emotional_stability: float = 0
    eye_contact_score: float = 0
    overall_score: float = 0

class FinalReport(BaseModel):
    interview_id: str
    user_id: str
    role: str
    scores: ScoreBreakdown
    strengths: List[str] = []
    weaknesses: List[str] = []
    suggestions: List[str] = []
    summary: str = ""
    hiring_recommendation: str = ""
    skill_gaps: List[str] = []
    emotion_timeline: List[dict] = []