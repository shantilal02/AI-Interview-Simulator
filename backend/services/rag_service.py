import PyPDF2
import pdfplumber
import numpy as np
from sentence_transformers import SentenceTransformer
import faiss
import pickle
import os

model = SentenceTransformer('all-MiniLM-L6-v2')

def extract_text_from_pdf(file_path: str) -> str:
    text = ""
    try:
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                text += page.extract_text() or ""
    except:
        with open(file_path, 'rb') as f:
            reader = PyPDF2.PdfReader(f)
            for page in reader.pages:
                text += page.extract_text() or ""
    return text.strip()

def extract_resume_info(text: str) -> dict:
    skills_keywords = ["python", "java", "sql", "react", "node", "machine learning", "deep learning",
                       "tensorflow", "pytorch", "pandas", "numpy", "docker", "kubernetes", "aws",
                       "fastapi", "django", "spring", "microservices", "git", "linux"]
    
    found_skills = [s for s in skills_keywords if s.lower() in text.lower()]
    
    lines = text.split('\n')
    name = lines[0].strip() if lines else "Candidate"
    
    return {
        "raw_text": text[:2000],
        "skills": found_skills,
        "name": name,
        "word_count": len(text.split())
    }

def create_resume_embeddings(resume_text: str, user_id: str):
    chunks = [resume_text[i:i+200] for i in range(0, min(len(resume_text), 2000), 150)]
    embeddings = model.encode(chunks)
    
    index = faiss.IndexFlatL2(embeddings.shape[1])
    index.add(embeddings.astype(np.float32))
    
    os.makedirs("resume_indexes", exist_ok=True)
    faiss.write_index(index, f"resume_indexes/{user_id}.index")
    with open(f"resume_indexes/{user_id}_chunks.pkl", "wb") as f:
        pickle.dump(chunks, f)
    
    return True

def search_resume(query: str, user_id: str, top_k: int = 3) -> str:
    index_path = f"resume_indexes/{user_id}.index"
    chunks_path = f"resume_indexes/{user_id}_chunks.pkl"
    
    if not os.path.exists(index_path):
        return ""
    
    index = faiss.read_index(index_path)
    with open(chunks_path, "rb") as f:
        chunks = pickle.load(f)
    
    query_emb = model.encode([query]).astype(np.float32)
    distances, indices = index.search(query_emb, top_k)
    
    relevant = [chunks[i] for i in indices[0] if i < len(chunks)]
    return " ".join(relevant)