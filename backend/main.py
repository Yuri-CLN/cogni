from fastapi import FastAPI, HTTPException, UploadFile, File, Request
from fastapi import Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import json
import os
from datetime import datetime
import uuid

app = FastAPI(title="CogDebrief API", version="1.0.0")

# Auth configuration (edev)
# - When running behind edev nginx (`https://edev-athena.cliniphai.com`),
#   the frontend sets `access_token` cookie after login. We can enforce that
#   cookie presence for local API calls if desired.
REQUIRE_AUTH = os.getenv("COGDEBRIEF_REQUIRE_AUTH", "false").lower() == "true"

# Basic auth middleware: require `access_token` cookie for all `/api/*` endpoints.
@app.middleware("http")
async def require_auth_middleware(request: Request, call_next):
    if REQUIRE_AUTH and request.url.path.startswith("/api/"):
        token = request.cookies.get("access_token")
        if not token or token == "mock-token":
            return JSONResponse(status_code=401, content={"detail": "Unauthorized"})
    return await call_next(request)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite frontend
        "http://localhost:3000",  # Next.js default
        "http://localhost:3004",  # Next.js CogDebrief frontend
        "https://edev-athena.cliniphai.com",  # edev nginx
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Data storage directory
DATA_DIR = "data"
os.makedirs(DATA_DIR, exist_ok=True)

# Pydantic models
class ScaleItem(BaseModel):
    itemId: str
    itemText: str
    responseOptions: List[str]
    concept: Optional[str] = None

class Scale(BaseModel):
    scaleName: str
    language: str
    version: Optional[str] = None
    items: List[ScaleItem]

class DemographicField(BaseModel):
    id: str
    name: str
    label: str
    type: str  # 'text' | 'number' | 'date' | 'select' | 'multiselect'
    options: Optional[List[str]] = None
    required: bool

class Project(BaseModel):
    id: str
    name: str
    targetLanguage: str
    targetLanguageLabel: str
    sponsor: Optional[str] = None
    targetDate: Optional[str] = None
    status: str  # 'draft' | 'active' | 'completed' | 'archived'
    scale: Optional[Scale] = None
    demographicTemplate: str  # 'minimal' | 'extended' | 'custom'
    customDemographicFields: List[DemographicField] = []
    createdAt: str
    updatedAt: str

class ProjectCreate(BaseModel):
    name: str
    targetLanguage: str
    targetLanguageLabel: str
    sponsor: Optional[str] = None
    targetDate: Optional[str] = None
    scale: Optional[Scale] = None
    demographicTemplate: str = "minimal"
    customDemographicFields: List[DemographicField] = []

class Participant(BaseModel):
    id: str
    projectId: str
    codedId: str
    demographics: Dict[str, Any]
    status: str  # 'draft' | 'approved' | 'archived' | 'enrolled' | 'interviewed' | 'study completed'
    createdAt: str

class InterviewGuide(BaseModel):
    id: str
    projectId: str
    version: int
    surveyJson: Dict[str, Any]
    interviewerNotes: Dict[str, str] = {}
    isActive: bool
    createdAt: str

class Document(BaseModel):
    id: str
    projectId: str
    name: str
    type: str  # 'concept' | 'support'
    mimeType: str
    size: int
    dataBase64: str
    uploadedAt: str

# Helper functions
def load_data(filename: str) -> List[Dict]:
    filepath = os.path.join(DATA_DIR, filename)
    if not os.path.exists(filepath):
        return []
    with open(filepath, 'r', encoding='utf-8') as f:
        return json.load(f)

def save_data(filename: str, data: List[Dict]):
    filepath = os.path.join(DATA_DIR, filename)
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

# API Routes

@app.get("/")
def root():
    return {"message": "CogDebrief API", "version": "1.0.0"}

@app.get("/api/projects")
def get_projects():
    projects = load_data("projects.json")
    return projects


@app.get("/api/projects/page")
def get_projects_page(
    page: int = Query(1, ge=1),
    per_page: int = Query(25, ge=1, le=500),
):
    """
    Paged projects endpoint for data grids.

    Returns:
      - projects: slice of projects for requested page (sorted by updatedAt desc)
      - total_count: total number of projects
      - nextPage: next page number if exists, otherwise null
    """
    projects = load_data("projects.json")
    total_count = len(projects)

    # Sort by updatedAt desc; fall back to createdAt; unknown formats treated as oldest.
    def _parse_dt_optional(value: Any) -> Optional[datetime]:
        if not value or not isinstance(value, str):
            return None
        try:
            # Support "Z" suffix (ISO) by converting to offset format
            v = value.replace("Z", "+00:00")
            return datetime.fromisoformat(v)
        except Exception:
            return None

    projects_sorted = sorted(
        projects,
        key=lambda p: (
            _parse_dt_optional(p.get("updatedAt"))
            or _parse_dt_optional(p.get("createdAt"))
            or datetime.min
        ),
        reverse=True,
    )

    start = (page - 1) * per_page
    end = start + per_page
    page_projects = projects_sorted[start:end] if start < total_count else []

    next_page = page + 1 if end < total_count else None

    return {
        "projects": page_projects,
        "total_count": total_count,
        "nextPage": next_page,
    }

@app.post("/api/projects")
def create_project(project_data: ProjectCreate):
    projects = load_data("projects.json")
    
    new_project = Project(
        id=str(uuid.uuid4()),
        name=project_data.name,
        targetLanguage=project_data.targetLanguage,
        targetLanguageLabel=project_data.targetLanguageLabel,
        sponsor=project_data.sponsor,
        targetDate=project_data.targetDate,
        status="draft",
        scale=project_data.scale,
        demographicTemplate=project_data.demographicTemplate,
        customDemographicFields=project_data.customDemographicFields,
        createdAt=datetime.now().isoformat(),
        updatedAt=datetime.now().isoformat()
    )
    
    projects.append(new_project.dict())
    save_data("projects.json", projects)
    return new_project

@app.get("/api/projects/{project_id}")
def get_project(project_id: str):
    projects = load_data("projects.json")
    project = next((p for p in projects if p["id"] == project_id), None)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@app.put("/api/projects/{project_id}")
def update_project(project_id: str, project_data: Dict[str, Any]):
    projects = load_data("projects.json")
    project_index = next((i for i, p in enumerate(projects) if p["id"] == project_id), None)
    if project_index is None:
        raise HTTPException(status_code=404, detail="Project not found")
    
    projects[project_index].update(project_data)
    projects[project_index]["updatedAt"] = datetime.now().isoformat()
    save_data("projects.json", projects)
    return projects[project_index]

@app.delete("/api/projects/{project_id}")
def delete_project(project_id: str):
    projects = load_data("projects.json")
    projects = [p for p in projects if p["id"] != project_id]
    save_data("projects.json", projects)
    return {"message": "Project deleted"}

@app.post("/api/projects/{project_id}/scale")
def upload_scale(project_id: str, scale: Scale):
    projects = load_data("projects.json")
    project_index = next((i for i, p in enumerate(projects) if p["id"] == project_id), None)
    if project_index is None:
        raise HTTPException(status_code=404, detail="Project not found")
    
    projects[project_index]["scale"] = scale.dict()
    projects[project_index]["updatedAt"] = datetime.now().isoformat()
    save_data("projects.json", projects)
    return {"message": "Scale uploaded successfully"}

@app.get("/api/projects/{project_id}/participants")
def get_participants(project_id: str):
    participants = load_data("participants.json")
    return [p for p in participants if p["projectId"] == project_id]

@app.post("/api/projects/{project_id}/participants")
def create_participant(project_id: str, participant_data: Dict[str, Any]):
    participants = load_data("participants.json")
    
    # Generate coded ID
    project_participants = [p for p in participants if p["projectId"] == project_id]
    next_num = len(project_participants) + 1
    coded_id = f"SUBJ-{next_num:03d}"
    
    new_participant = Participant(
        id=str(uuid.uuid4()),
        projectId=project_id,
        codedId=coded_id,
        demographics=participant_data.get("demographics", {}),
        status=participant_data.get("status", "draft"),
        createdAt=datetime.now().isoformat()
    )
    
    participants.append(new_participant.dict())
    save_data("participants.json", participants)
    return new_participant

@app.put("/api/projects/{project_id}/participants/{participant_id}")
def update_participant(project_id: str, participant_id: str, participant_data: Dict[str, Any]):
    participants = load_data("participants.json")
    participant_index = next(
        (i for i, p in enumerate(participants) 
         if p["id"] == participant_id and p["projectId"] == project_id), 
        None
    )
    if participant_index is None:
        raise HTTPException(status_code=404, detail="Participant not found")
    
    participants[participant_index].update(participant_data)
    save_data("participants.json", participants)
    return participants[participant_index]

@app.delete("/api/projects/{project_id}/participants/{participant_id}")
def delete_participant(project_id: str, participant_id: str):
    participants = load_data("participants.json")
    participants = [
        p for p in participants 
        if not (p["id"] == participant_id and p["projectId"] == project_id)
    ]
    save_data("participants.json", participants)
    return {"message": "Participant deleted"}

@app.get("/api/projects/{project_id}/guides")
def get_guides(project_id: str):
    guides = load_data("guides.json")
    return [g for g in guides if g["projectId"] == project_id]

@app.post("/api/projects/{project_id}/guides")
def create_guide(project_id: str, guide_data: Dict[str, Any]):
    guides = load_data("guides.json")
    
    # Deactivate previous versions
    for guide in guides:
        if guide["projectId"] == project_id:
            guide["isActive"] = False
    
    # Get version number
    project_guides = [g for g in guides if g["projectId"] == project_id]
    version = len(project_guides) + 1
    
    new_guide = InterviewGuide(
        id=str(uuid.uuid4()),
        projectId=project_id,
        version=version,
        surveyJson=guide_data.get("surveyJson", {}),
        interviewerNotes=guide_data.get("interviewerNotes", {}),
        isActive=True,
        createdAt=datetime.now().isoformat()
    )
    
    guides.append(new_guide.dict())
    save_data("guides.json", guides)
    return new_guide

@app.get("/api/projects/{project_id}/documents")
def get_documents(project_id: str):
    documents = load_data("documents.json")
    return [d for d in documents if d["projectId"] == project_id]

@app.post("/api/projects/{project_id}/documents")
async def upload_document(
    project_id: str,
    file: UploadFile = File(...),
    doc_type: str = "support"
):
    import base64
    
    content = await file.read()
    data_base64 = base64.b64encode(content).decode('utf-8')
    
    documents = load_data("documents.json")
    
    new_document = Document(
        id=str(uuid.uuid4()),
        projectId=project_id,
        name=file.filename,
        type=doc_type,
        mimeType=file.content_type or "application/octet-stream",
        size=len(content),
        dataBase64=data_base64,
        uploadedAt=datetime.now().isoformat()
    )
    
    documents.append(new_document.dict())
    save_data("documents.json", documents)
    return new_document

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
