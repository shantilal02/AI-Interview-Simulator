


# from fastapi import APIRouter, Depends, HTTPException
# from services.ai_service import get_ai_question, evaluate_answer
# from services.rag_service import search_resume
# from database.db import (
#     interviews_col,
#     resume_col,
#     emotion_logs_col,
#     voice_logs_col,
# )
# from models.interview import InterviewStart
# from utils.auth_middleware import get_current_user
# from datetime import datetime
# from bson import ObjectId

# router = APIRouter(prefix="/api/interview", tags=["interview"])


# @router.post("/start")
# async def start_interview(
#     data: InterviewStart,
#     current_user: dict = Depends(get_current_user)
# ):
#     print(current_user)

#     session = {
#         "user_id": str(current_user["sub"]),
#         "role": data.role,
#         "difficulty": data.difficulty,
#         "qa_history": [],
#         "status": "active",
#         "started_at": datetime.utcnow(),
#     }

#     result = await interviews_col.insert_one(session)

#     resume = await resume_col.find_one({
#         "user_id": str(current_user["sub"])
#     })

#     resume_text = resume.get("raw_text", "") if resume else ""

#     question = await get_ai_question(
#         data.role,
#         [],
#         resume_text,
#         data.difficulty
#     )

#     return {
#         "interview_id": str(result.inserted_id),
#         "question": question
#     }


# @router.post("/{interview_id}/answer")
# async def submit_answer(
#     interview_id: str,
#     payload: dict,
#     current_user: dict = Depends(get_current_user)
# ):
#     answer = payload.get("answer", "")
#     emotion_data = payload.get("emotion_data", {})
#     voice_data = payload.get("voice_data", {})

#     interview = await interviews_col.find_one({
#         "_id": ObjectId(interview_id)
#     })

#     if not interview:
#         raise HTTPException(
#             status_code=404,
#             detail="Interview not found"
#         )

#     qa_history = interview.get("qa_history", [])

#     last_question = payload.get("question", "")

#     evaluation, next_question = await asyncio.gather(
#         evaluate_answer(last_question, answer, interview["role"]),
#         get_ai_question(interview["role"], updated_history, resume_text, interview.get("difficulty","medium"))
#     )

#     qa_entry = {
#         "question": last_question,
#         "answer": answer,
#         "emotion": emotion_data.get(
#             "dominant_emotion",
#             "neutral"
#         ),
#         "confidence_score": emotion_data.get(
#             "confidence_score",
#             50
#         ),
#         "evaluation": evaluation,
#         "timestamp": datetime.utcnow().isoformat(),
#     }

#     await interviews_col.update_one(
#         {"_id": ObjectId(interview_id)},
#         {"$push": {"qa_history": qa_entry}}
#     )

#     if emotion_data:
#         await emotion_logs_col.insert_one({
#             "interview_id": interview_id,
#             **emotion_data,
#             "timestamp": datetime.utcnow()
#         })

#     if voice_data:
#         await voice_logs_col.insert_one({
#             "interview_id": interview_id,
#             **voice_data,
#             "timestamp": datetime.utcnow()
#         })

#     resume = await resume_col.find_one({
#         "user_id": str(current_user["sub"])
#     })

#     resume_text = (
#         search_resume(
#             last_question,
#             str(current_user["sub"])
#         )
#         if resume else ""
#     )

#     updated_history = qa_history + [qa_entry]

#     next_question = await get_ai_question(
#         interview["role"],
#         updated_history,
#         resume_text,
#         interview.get("difficulty", "medium")
#     )

#     return {
#         "next_question": next_question,
#         "evaluation": evaluation,
#         "qa_count": len(updated_history),
#     }


# @router.post("/{interview_id}/end")
# async def end_interview(
#     interview_id: str,
#     current_user: dict = Depends(get_current_user)
# ):
#     await interviews_col.update_one(
#         {"_id": ObjectId(interview_id)},
#         {
#             "$set": {
#                 "status": "completed",
#                 "ended_at": datetime.utcnow()
#             }
#         }
#     )

#     return {
#         "message": "Interview ended",
#         "interview_id": interview_id
#     }


# @router.get("/history")
# async def interview_history(
#     current_user: dict = Depends(get_current_user)
# ):
#     cursor = interviews_col.find({
#         "user_id": str(current_user["sub"])
#     }).sort("started_at", -1).limit(10)

#     interviews = []

#     async for iv in cursor:
#         iv["_id"] = str(iv["_id"])

#         iv["started_at"] = (
#             iv["started_at"].isoformat()
#             if "started_at" in iv
#             else ""
#         )

#         interviews.append(iv)

#     return interviews


# import asyncio
# from fastapi import APIRouter, Depends, HTTPException
# from services.ai_service import get_ai_question, evaluate_answer
# from services.rag_service import search_resume
# from database.db import (
#     interviews_col, resume_col,
#     emotion_logs_col, voice_logs_col,
# )
# from models.interview import InterviewStart
# from utils.auth_middleware import get_current_user
# from datetime import datetime
# from bson import ObjectId

# router = APIRouter(prefix="/api/interview", tags=["interview"])


# @router.post("/start")
# async def start_interview(
#     data: InterviewStart,
#     current_user: dict = Depends(get_current_user)
# ):
#     print(current_user)
#     session = {
#         "user_id": str(current_user["sub"]),
#         "role": data.role,
#         "difficulty": data.difficulty,
#         "qa_history": [],
#         "status": "active",
#         "started_at": datetime.utcnow(),
#     }
#     result = await interviews_col.insert_one(session)
#     resume = await resume_col.find_one({"user_id": str(current_user["sub"])})
#     resume_text = resume.get("raw_text", "") if resume else ""
#     question = await get_ai_question(data.role, [], resume_text, data.difficulty)
#     return {"interview_id": str(result.inserted_id), "question": question}


# @router.post("/{interview_id}/answer")
# async def submit_answer(
#     interview_id: str,
#     payload: dict,
#     current_user: dict = Depends(get_current_user)
# ):
#     answer = payload.get("answer", "")
#     emotion_data = payload.get("emotion_data", {})
#     voice_data = payload.get("voice_data", {})
#     time_taken = payload.get("time_taken", 0)

#     interview = await interviews_col.find_one({"_id": ObjectId(interview_id)})
#     if not interview:
#         raise HTTPException(status_code=404, detail="Interview not found")

#     qa_history = interview.get("qa_history", [])
#     last_question = payload.get("question", "")

#     # SPEED FIX: evaluate + next question parallel chalao
#     resume = await resume_col.find_one({"user_id": str(current_user["sub"])})
#     resume_text = search_resume(last_question, str(current_user["sub"])) if resume else ""

#     evaluation, next_question = await asyncio.gather(
#         evaluate_answer(last_question, answer, interview["role"]),
#         get_ai_question(
#             interview["role"],
#             qa_history,
#             resume_text,
#             interview.get("difficulty", "medium")
#         )
#     )

#     qa_entry = {
#         "question": last_question,
#         "answer": answer,
#         "emotion": emotion_data.get("dominant_emotion", "neutral"),
#         "confidence_score": emotion_data.get("confidence_score", 50),
#         "evaluation": evaluation,
#         "time_taken": time_taken,
#         "timestamp": datetime.utcnow().isoformat(),
#     }

#     await interviews_col.update_one(
#         {"_id": ObjectId(interview_id)},
#         {"$push": {"qa_history": qa_entry}}
#     )

#     # Background mein logs save karo (user ko wait nahi)
#     if emotion_data:
#         asyncio.create_task(
#             emotion_logs_col.insert_one({
#                 "interview_id": interview_id,
#                 **emotion_data,
#                 "timestamp": datetime.utcnow()
#             })
#         )

#     updated_history = qa_history + [qa_entry]

#     return {
#         "next_question": next_question,
#         "evaluation": evaluation,
#         "qa_count": len(updated_history),
#     }


# # NEW: Skip question route
# @router.post("/{interview_id}/skip")
# async def skip_question(
#     interview_id: str,
#     payload: dict,
#     current_user: dict = Depends(get_current_user)
# ):
#     interview = await interviews_col.find_one({"_id": ObjectId(interview_id)})
#     if not interview:
#         raise HTTPException(status_code=404, detail="Interview not found")

#     qa_history = interview.get("qa_history", [])
#     skipped_question = payload.get("question", "")

#     # Skipped question — score 0
#     qa_entry = {
#         "question": skipped_question,
#         "answer": "(Skipped)",
#         "emotion": "neutral",
#         "confidence_score": 0,
#         "evaluation": {"score": 0, "feedback": "Question skip kiya gaya"},
#         "time_taken": 0,
#         "skipped": True,
#         "timestamp": datetime.utcnow().isoformat(),
#     }

#     await interviews_col.update_one(
#         {"_id": ObjectId(interview_id)},
#         {"$push": {"qa_history": qa_entry}}
#     )

#     # Next question lao
#     resume = await resume_col.find_one({"user_id": str(current_user["sub"])})
#     resume_text = search_resume(skipped_question, str(current_user["sub"])) if resume else ""

#     next_question = await get_ai_question(
#         interview["role"],
#         qa_history + [qa_entry],
#         resume_text,
#         interview.get("difficulty", "medium")
#     )

#     return {
#         "next_question": next_question,
#         "qa_count": len(qa_history) + 1,
#     }


# @router.post("/{interview_id}/end")
# async def end_interview(
#     interview_id: str,
#     current_user: dict = Depends(get_current_user)
# ):
#     await interviews_col.update_one(
#         {"_id": ObjectId(interview_id)},
#         {"$set": {"status": "completed", "ended_at": datetime.utcnow()}}
#     )
#     return {"message": "Interview ended", "interview_id": interview_id}


# @router.get("/history")
# async def interview_history(
#     current_user: dict = Depends(get_current_user)
# ):
#     cursor = interviews_col.find(
#         {"user_id": str(current_user["sub"])}
#     ).sort("started_at", -1).limit(10)
#     interviews = []
#     async for iv in cursor:
#         iv["_id"] = str(iv["_id"])
#         iv["started_at"] = iv["started_at"].isoformat() if "started_at" in iv else ""
#         interviews.append(iv)
#     return interviews


import asyncio
from fastapi import APIRouter, Depends, HTTPException
from services.ai_service import get_ai_question, evaluate_answer
from services.rag_service import search_resume
from database.db import (
    interviews_col, resume_col,
    emotion_logs_col, voice_logs_col,
)
from models.interview import InterviewStart
from utils.auth_middleware import get_current_user
from datetime import datetime
from bson import ObjectId

router = APIRouter(prefix="/api/interview", tags=["interview"])


# Helper: search_resume synchronous hai, thread mein chalao
async def get_resume_context(question: str, user_id: str) -> str:
    try:
        resume = await resume_col.find_one({"user_id": user_id})
        if not resume:
            return ""
        return await asyncio.to_thread(search_resume, question, user_id)
    except:
        return ""


@router.post("/start")
async def start_interview(
    data: InterviewStart,
    current_user: dict = Depends(get_current_user)
):
    print(current_user)
    session = {
        "user_id": str(current_user["sub"]),
        "role": data.role,
        "difficulty": data.difficulty,
        "qa_history": [],
        "status": "active",
        "started_at": datetime.utcnow(),
    }
    result = await interviews_col.insert_one(session)
    resume_text = await get_resume_context("", str(current_user["sub"]))
    question = await get_ai_question(data.role, [], resume_text, data.difficulty)
    return {"interview_id": str(result.inserted_id), "question": question}


@router.post("/{interview_id}/answer")
async def submit_answer(
    interview_id: str,
    payload: dict,
    current_user: dict = Depends(get_current_user)
):
    answer = payload.get("answer", "")
    emotion_data = payload.get("emotion_data", {})
    time_taken = payload.get("time_taken", 0)
    last_question = payload.get("question", "")

    interview = await interviews_col.find_one({"_id": ObjectId(interview_id)})
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")

    qa_history = interview.get("qa_history", [])
    user_id = str(current_user["sub"])
    resume_text = await get_resume_context(last_question, user_id)

    # Parallel: evaluate + next question ek saath
    evaluation, next_question = await asyncio.gather(
        evaluate_answer(last_question, answer, interview["role"]),
        get_ai_question(
            interview["role"],
            qa_history,
            resume_text,
            interview.get("difficulty", "medium")
        )
    )

    qa_entry = {
        "question": last_question,
        "answer": answer,
        "emotion": emotion_data.get("dominant_emotion", "neutral"),
        "confidence_score": emotion_data.get("confidence_score", 50),
        "evaluation": evaluation,
        "time_taken": time_taken,
        "timestamp": datetime.utcnow().isoformat(),
    }

    await interviews_col.update_one(
        {"_id": ObjectId(interview_id)},
        {"$push": {"qa_history": qa_entry}}
    )

    if emotion_data:
        asyncio.create_task(
            emotion_logs_col.insert_one({
                "interview_id": interview_id,
                **emotion_data,
                "timestamp": datetime.utcnow()
            })
        )

    return {
        "next_question": next_question,
        "evaluation": evaluation,
        "qa_count": len(qa_history) + 1,
    }


@router.post("/{interview_id}/skip")
async def skip_question(
    interview_id: str,
    payload: dict,
    current_user: dict = Depends(get_current_user)
):
    interview = await interviews_col.find_one({"_id": ObjectId(interview_id)})
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")

    qa_history = interview.get("qa_history", [])
    skipped_question = payload.get("question", "")
    user_id = str(current_user["sub"])

    qa_entry = {
        "question": skipped_question,
        "answer": "(Skipped)",
        "emotion": "neutral",
        "confidence_score": 0,
        "evaluation": {"score": 0, "feedback": "Question skip kiya gaya"},
        "time_taken": 0,
        "skipped": True,
        "timestamp": datetime.utcnow().isoformat(),
    }

    await interviews_col.update_one(
        {"_id": ObjectId(interview_id)},
        {"$push": {"qa_history": qa_entry}}
    )

    # Resume context aur next question
    resume_text = await get_resume_context(skipped_question, user_id)
    next_question = await get_ai_question(
        interview["role"],
        qa_history + [qa_entry],
        resume_text,
        interview.get("difficulty", "medium")
    )

    return {
        "next_question": next_question,
        "qa_count": len(qa_history) + 1,
    }


@router.post("/{interview_id}/end")
async def end_interview(
    interview_id: str,
    current_user: dict = Depends(get_current_user)
):
    await interviews_col.update_one(
        {"_id": ObjectId(interview_id)},
        {"$set": {"status": "completed", "ended_at": datetime.utcnow()}}
    )
    return {"message": "Interview ended", "interview_id": interview_id}


@router.get("/history")
async def interview_history(
    current_user: dict = Depends(get_current_user)
):
    cursor = interviews_col.find(
        {"user_id": str(current_user["sub"])}
    ).sort("started_at", -1).limit(10)
    interviews = []
    async for iv in cursor:
        iv["_id"] = str(iv["_id"])
        iv["started_at"] = iv["started_at"].isoformat() if "started_at" in iv else ""
        interviews.append(iv)
    return interviews