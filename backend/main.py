from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import auth, interview, resume, emotion, voice, report
from database.db import db

app = FastAPI(title="AI Interview Simulator", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(interview.router)
app.include_router(resume.router)
app.include_router(emotion.router)
app.include_router(voice.router)
app.include_router(report.router)

@app.get("/")
async def root():
    return {"message": "AI Interview Simulator API Running"}