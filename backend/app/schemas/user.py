from pydantic import BaseModel
from typing import Optional, Dict, Any, List

class UpdateUserAdminRequest(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    isActive: Optional[bool] = None

class UpdateResumeRequest(BaseModel):
    title: Optional[str] = ""
    summary: Optional[str] = ""
    skills: Optional[List[str]] = []
    experience: Optional[List[Dict[str, Any]]] = []
    education: Optional[List[Dict[str, Any]]] = []
    links: Optional[Dict[str, str]] = {}
