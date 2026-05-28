from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from services.rag_service import extract_text_from_pdf, extract_resume_info, create_resume_embeddings
from database.db import resume_col
from utils.helpers import get_current_user
import os, shutil
from datetime import datetime

router = APIRouter(prefix="/api/resume", tags=["resume"])

@router.post("/upload")
async def upload_resume(file: UploadFile = File(...), current_user: dict = Depends(get_current_user)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files allowed")
    
    os.makedirs("uploads", exist_ok=True)
    file_path = f"uploads/{current_user['_id']}_resume.pdf"
    
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)
    
    text = extract_text_from_pdf(file_path)
    info = extract_resume_info(text)
    create_resume_embeddings(text, str(current_user['_id']))
    
    resume_data = {
        "user_id": str(current_user['_id']),
        "file_path": file_path,
        "skills": info["skills"],
        "name": info["name"],
        "raw_text": info["raw_text"],
        "uploaded_at": datetime.utcnow(),
    }
    
    await resume_col.update_one(
        {"user_id": str(current_user['_id'])},
        {"$set": resume_data},
        upsert=True
    )
    
    return {"message": "Resume uploaded successfully", "skills": info["skills"], "name": info["name"]}

@router.get("/my-resume")
async def get_my_resume(current_user: dict = Depends(get_current_user)):
    resume = await resume_col.find_one({"user_id": str(current_user['_id'])})
    if not resume:
        return {"has_resume": False}
    return {"has_resume": True, "skills": resume.get("skills", []), "name": resume.get("name")}