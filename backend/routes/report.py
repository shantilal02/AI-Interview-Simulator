# from fastapi import APIRouter, Depends
# from fastapi.responses import Response
# from services.report_service import generate_pdf_report, calculate_scores
# from services.ai_service import generate_final_feedback
# from database.db import interviews_col, reports_col, emotion_logs_col, voice_logs_col
# from utils.helpers import get_current_user
# from bson import ObjectId
# from datetime import datetime

# router = APIRouter(prefix="/api/report", tags=["report"])

# @router.post("/generate/{interview_id}")
# async def generate_report(interview_id: str, current_user: dict = Depends(get_current_user)):

#     interview = await interviews_col.find_one({
#         "_id": ObjectId(interview_id)
#     })

#     if not interview:
#         return {
#             "error": "Interview not found"
#         }

#     qa_history = interview.get("qa_history", [])

#     emotion_cursor = emotion_logs_col.find({
#         "interview_id": interview_id
#     })

#     emotion_logs = [
#         e async for e in emotion_cursor
#     ]

#     voice_cursor = voice_logs_col.find({
#         "interview_id": interview_id
#     })

#     voice_logs = [
#         v async for v in voice_cursor
#     ]

#     scores = calculate_scores(
#         qa_history,
#         emotion_logs,
#         voice_logs
#     )

#     feedback = await generate_final_feedback(
#         interview["role"],
#         qa_history,
#         scores
#     )

#     print("FINAL FEEDBACK:", feedback)

#     # SAFE FIX
#     if isinstance(feedback, str):

#         feedback = {
#             "summary": feedback,
#             "strengths": [],
#             "weaknesses": [],
#             "suggestions": [],
#             "hiring_recommendation": "Maybe",
#             "skill_gaps": []
#         }

#     report_data = {

#         "interview_id": interview_id,

#         "user_id": str(current_user["_id"]),

#         "role": interview["role"],

#         "scores": scores,

#         "strengths": feedback.get(
#             "strengths",
#             []
#         ),

#         "weaknesses": feedback.get(
#             "weaknesses",
#             []
#         ),

#         "suggestions": feedback.get(
#             "suggestions",
#             []
#         ),

#         "summary": feedback.get(
#             "summary",
#             ""
#         ),

#         "hiring_recommendation": feedback.get(
#             "hiring_recommendation",
#             "Maybe"
#         ),

#         "skill_gaps": feedback.get(
#             "skill_gaps",
#             []
#         ),

#         "emotion_timeline": [

#             {
#                 "emotion": e.get("dominant_emotion"),

#                 "timestamp": str(
#                     e.get("timestamp", "")
#                 )
#             }

#             for e in emotion_logs[:20]
#         ],

#         "generated_at": datetime.utcnow(),
#     }

#     await reports_col.update_one(

#         {
#             "interview_id": interview_id
#         },

#         {
#             "$set": report_data
#         },

#         upsert=True
#     )

#     return report_data


# @router.get("/pdf/{interview_id}")
# async def download_pdf(
#     interview_id: str,
#     current_user: dict = Depends(get_current_user)
# ):

#     report = await reports_col.find_one({
#         "interview_id": interview_id
#     })

#     if not report:
#         return {
#             "error": "Report not found"
#         }

#     report["_id"] = str(report["_id"])

#     pdf_bytes = generate_pdf_report(report)

#     return Response(

#         content=pdf_bytes,

#         media_type="application/pdf",

#         headers={
#             "Content-Disposition":
#             f"attachment; filename=interview_report_{interview_id}.pdf"
#         }
#     )


# @router.get("/my-reports")
# async def my_reports(
#     current_user: dict = Depends(get_current_user)
# ):

#     cursor = reports_col.find({
#         "user_id": str(current_user["_id"])
#     }).sort("generated_at", -1)

#     reports = []

#     async for r in cursor:

#         r["_id"] = str(r["_id"])

#         r["generated_at"] = (
#             r["generated_at"].isoformat()
#             if "generated_at" in r
#             else ""
#         )

#         reports.append(r)

#     return reports


from fastapi import APIRouter, Depends
from fastapi.responses import Response
from services.report_service import generate_pdf_report, calculate_scores
from services.ai_service import generate_final_feedback
from database.db import interviews_col, reports_col, emotion_logs_col, voice_logs_col
from utils.auth_middleware import get_current_user
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/report", tags=["report"])


@router.post("/generate/{interview_id}")
async def generate_report(
    interview_id: str,
    current_user: dict = Depends(get_current_user)
):
    interview = await interviews_col.find_one({
        "_id": ObjectId(interview_id)
    })

    if not interview:
        return {"error": "Interview not found"}

    qa_history = interview.get("qa_history", [])

    emotion_cursor = emotion_logs_col.find({"interview_id": interview_id})
    emotion_logs = [e async for e in emotion_cursor]

    voice_cursor = voice_logs_col.find({"interview_id": interview_id})
    voice_logs = [v async for v in voice_cursor]

    scores = calculate_scores(qa_history, emotion_logs, voice_logs)

    feedback = await generate_final_feedback(
        interview["role"],
        qa_history,
        scores
    )

    print("FINAL FEEDBACK:", feedback)

    if isinstance(feedback, str):
        feedback = {
            "summary": feedback,
            "strengths": [],
            "weaknesses": [],
            "suggestions": [],
            "hiring_recommendation": "Maybe",
            "skill_gaps": []
        }

    report_data = {
        "interview_id": interview_id,
        "user_id": str(current_user["sub"]),  # FIX: sub use karo
        "role": interview["role"],
        "scores": scores,
        "strengths": feedback.get("strengths", []),
        "weaknesses": feedback.get("weaknesses", []),
        "suggestions": feedback.get("suggestions", []),
        "summary": feedback.get("summary", ""),
        "hiring_recommendation": feedback.get("hiring_recommendation", "Maybe"),
        "skill_gaps": feedback.get("skill_gaps", []),
        "emotion_timeline": [
            {
                "emotion": e.get("dominant_emotion"),
                "timestamp": str(e.get("timestamp", ""))
            }
            for e in emotion_logs[:20]
        ],
        "generated_at": datetime.utcnow(),
    }

    await reports_col.update_one(
        {"interview_id": interview_id},
        {"$set": report_data},
        upsert=True
    )

    return report_data


@router.get("/pdf/{interview_id}")
async def download_pdf(
    interview_id: str,
    current_user: dict = Depends(get_current_user)
):
    report = await reports_col.find_one({"interview_id": interview_id})

    if not report:
        return {"error": "Report not found"}

    report["_id"] = str(report["_id"])
    pdf_bytes = generate_pdf_report(report)

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
                f"attachment; filename=interview_report_{interview_id}.pdf"
        }
    )


@router.get("/my-reports")
async def my_reports(
    current_user: dict = Depends(get_current_user)
):
    cursor = reports_col.find({
        "user_id": str(current_user["sub"])  # FIX: sub use karo
    }).sort("generated_at", -1)

    reports = []

    async for r in cursor:
        r["_id"] = str(r["_id"])
        r["generated_at"] = (
            r["generated_at"].isoformat()
            if "generated_at" in r
            else ""
        )
        reports.append(r)

    return reports