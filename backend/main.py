from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from logic import full_analysis, ai_explain, ai_chat
from db import save_project
from datetime import datetime
from dotenv import load_dotenv
import os

load_dotenv()
from github_connec import extract_repo_info, collect_files, priority_filter, fetch_file_content

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from typing import Any

class AnalysisResponse(BaseModel):
    scores: dict
    ml: dict
    issues: dict
    ai_explanation: Any

class AnalyzeRequest(BaseModel):
    code: str
    project_name: str

class GithubAnalyzeRequest(BaseModel):
    github_url: str
    mode: str
    project_name: str

class ChatRequest(BaseModel):
    message: str


@app.post("/analyze")
async def analyze(req: AnalyzeRequest):
    result = full_analysis(req.code)

    project = {
        "name": req.project_name,
        "code": req.code,
        "scores": result["scores"],
        "issues": result["issues"],
        "created_at": datetime.now().isoformat()
    }

    save_project(project)

    return result


@app.post("/analyze_github")
async def analyze_github(req: GithubAnalyzeRequest):
    owner, repo = extract_repo_info(req.github_url)
    if not owner:
        return {"error": "Invalid GitHub URL"}
        
    FAST_MODE = (req.mode == "quick")
    all_files = collect_files(owner, repo)
    selected = priority_filter(all_files, FAST_MODE)
    data = fetch_file_content(selected, FAST_MODE)
    
    if not data:
        return {"error": "No valid files found or failed to fetch."}
    
    finalCode = "\n".join([f"--- FILE: {f['path']} ---\n{f['content']}\n" for f in data])
    result = full_analysis(finalCode)
    
    project = {
        "name": req.project_name,
        "code": f"GitHub Repo: {req.github_url} ({len(data)} files)",
        "scores": result["scores"],
        "issues": result["issues"],
        "created_at": datetime.now().isoformat()
    }
    
    save_project(project)
    
    return result


@app.post("/chat")
async def chat(req: ChatRequest):
    return {"response": ai_chat(req.message)}