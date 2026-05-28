from fastapi import APIRouter, Depends
from services.emotion_service import analyze_emotion_from_base64, analyze_eye_contact
# FIX: helpers.py nahi, auth_middleware use karo (synchronous MongoDB avoid karo)
from utils.auth_middleware import get_current_user

router = APIRouter(prefix="/api/emotion", tags=["emotion"])


@router.post("/analyze")
async def analyze_emotion(
    payload: dict,
    current_user: dict = Depends(get_current_user)
):
    image_b64 = payload.get("image", "")
    emotion_result = analyze_emotion_from_base64(image_b64)
    eye_result = analyze_eye_contact(image_b64)
    return {**emotion_result, **eye_result}