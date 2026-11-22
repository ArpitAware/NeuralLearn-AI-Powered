from pydantic import BaseModel
from typing import Optional, List

class JobCreateRequest(BaseModel):
    title: str
    company: str
    location: str
    salary: Optional[str] = None
    type: Optional[str] = "Full-time"
    description: str
    requirements: Optional[List[str]] = []
    tags: Optional[List[str]] = []
    applyUrl: Optional[str] = None
    logo: Optional[str] = ""
