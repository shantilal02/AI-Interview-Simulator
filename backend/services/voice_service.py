import whisper
import librosa
import numpy as np
import os
import tempfile
import base64

whisper_model = whisper.load_model("base")

FILLER_WORDS = ["umm", "uh", "like", "basically", "actually", "you know", "kind of", "sort of", "right", "so"]

def transcribe_audio(audio_b64: str) -> str:
    try:
        audio_bytes = base64.b64decode(audio_b64.split(',')[-1])
        with tempfile.NamedTemporaryFile(suffix=".webm", delete=False) as f:
            f.write(audio_bytes)
            tmp_path = f.name
        
        result = whisper_model.transcribe(tmp_path, language="en")
        os.unlink(tmp_path)
        return result["text"].strip()
    except Exception as e:
        return ""

def analyze_speech(audio_b64: str, transcript: str) -> dict:
    filler_count = sum(transcript.lower().count(fw) for fw in FILLER_WORDS)
    found_fillers = [fw for fw in FILLER_WORDS if fw in transcript.lower()]
    
    words = transcript.split()
    word_count = len(words)
    
    try:
        audio_bytes = base64.b64decode(audio_b64.split(',')[-1])
        with tempfile.NamedTemporaryFile(suffix=".webm", delete=False) as f:
            f.write(audio_bytes)
            tmp_path = f.name
        
        y, sr = librosa.load(tmp_path, sr=None)
        duration = librosa.get_duration(y=y, sr=sr)
        os.unlink(tmp_path)
        
        wpm = int(word_count / (duration / 60)) if duration > 0 else 0
        
        rms = librosa.feature.rms(y=y)[0]
        voice_energy = float(np.mean(rms))
        
        # Detect pauses
        intervals = librosa.effects.split(y, top_db=30)
        pause_count = max(0, len(intervals) - 1)
        
    except:
        wpm = 100
        voice_energy = 0.1
        pause_count = 0
        duration = 0
    
    # Confidence score from voice
    confidence = 70
    if 100 <= wpm <= 160:
        confidence += 15
    if filler_count == 0:
        confidence += 10
    elif filler_count > 5:
        confidence -= 20
    if pause_count > 5:
        confidence -= 10
    confidence = max(10, min(100, confidence))
    
    # Communication quality
    if confidence >= 80:
        quality = "Excellent"
    elif confidence >= 60:
        quality = "Good"
    elif confidence >= 40:
        quality = "Average"
    else:
        quality = "Needs Improvement"
    
    return {
        "transcript": transcript,
        "word_count": word_count,
        "speaking_speed_wpm": wpm,
        "filler_word_count": filler_count,
        "filler_words_found": found_fillers,
        "pause_count": pause_count,
        "voice_confidence": confidence,
        "communication_quality": quality,
        "duration_seconds": round(duration, 2),
    }