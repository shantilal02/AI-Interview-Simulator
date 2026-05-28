import cv2
import numpy as np
import base64
from deepface import DeepFace


def analyze_emotion_from_base64(image_b64: str) -> dict:
    try:
        img_bytes = base64.b64decode(image_b64.split(',')[-1])
        np_arr = np.frombuffer(img_bytes, np.uint8)
        frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

        if frame is None:
            return _default_emotion()

        result = DeepFace.analyze(
            frame, actions=['emotion'],
            enforce_detection=False, silent=True
        )

        if isinstance(result, list):
            result = result[0]

        emotions_raw = result.get('emotion', {})
        dominant = result.get('dominant_emotion', 'neutral')

        # FIX: numpy.float32 ko plain Python float mein convert karo
        emotions = {k: round(float(v), 2) for k, v in emotions_raw.items()}

        confidence_map = {
            'happy': 85, 'neutral': 65, 'surprise': 60,
            'sad': 35, 'fear': 30, 'angry': 25, 'disgust': 20
        }
        confidence_score = int(confidence_map.get(dominant, 50))

        stress_level = "Low"
        if float(emotions_raw.get('fear', 0)) > 30 or float(emotions_raw.get('angry', 0)) > 30:
            stress_level = "High"
        elif float(emotions_raw.get('sad', 0)) > 25:
            stress_level = "Medium"

        return {
            "dominant_emotion": str(dominant),
            "emotions": emotions,
            "confidence_score": confidence_score,
            "stress_level": stress_level,
            # FIX: numpy.bool_ ki jagah plain bool
            "smile_detected": bool(float(emotions_raw.get('happy', 0)) > 40),
        }
    except Exception as e:
        print("Emotion error:", e)
        return _default_emotion()


def analyze_eye_contact(image_b64: str) -> dict:
    try:
        img_bytes = base64.b64decode(image_b64.split(',')[-1])
        np_arr = np.frombuffer(img_bytes, np.uint8)
        frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

        if frame is None:
            return {"eye_contact": False, "focus_level": 50, "head_centered": False}

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        face_cascade = cv2.CascadeClassifier(
            cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
        )
        faces = face_cascade.detectMultiScale(gray, 1.1, 4)

        if len(faces) == 0:
            return {"eye_contact": False, "focus_level": 20, "head_centered": False}

        h, w = frame.shape[:2]
        x, y, fw, fh = faces[0]
        face_center_x = int(x + fw // 2)
        face_center_y = int(y + fh // 2)

        # FIX: bool() wrap karo
        centered = bool(
            abs(face_center_x - w // 2) < w // 4 and
            abs(face_center_y - h // 2) < h // 3
        )
        focus = 85 if centered else 45

        return {
            "eye_contact": centered,
            "focus_level": int(focus),
            "head_centered": centered,
            "face_detected": True,
            "multiple_faces": bool(len(faces) > 1),
        }
    except Exception as e:
        print("Eye contact error:", e)
        return {"eye_contact": False, "focus_level": 50, "head_centered": False}


def _default_emotion():
    return {
        "dominant_emotion": "neutral",
        "emotions": {"neutral": 100.0},
        "confidence_score": 50,
        "stress_level": "Low",
        "smile_detected": False,
    }