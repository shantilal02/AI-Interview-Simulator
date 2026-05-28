from fastapi import APIRouter, Depends
from services.voice_service import transcribe_audio, analyze_speech
# FIX: helpers.py nahi, auth_middleware use karo
from utils.auth_middleware import get_current_user

router = APIRouter(prefix="/api/voice", tags=["voice"])


@router.post("/transcribe")
async def transcribe(
    payload: dict,
    current_user: dict = Depends(get_current_user)
):
    audio_b64 = payload.get("audio", "")

    # FIX: transcript pehle nikalo, phir analysis karo
    transcript = transcribe_audio(audio_b64)
    analysis = analyze_speech(audio_b64, transcript)

    # FIX: transcript field zaroor return karo frontend ke liye
    return {
        "transcript": transcript,
        **analysis
    }