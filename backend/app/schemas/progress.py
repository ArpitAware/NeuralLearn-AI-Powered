from pydantic import BaseModel
from typing import Optional

class TimeSpentRequest(BaseModel):
    seconds: int

class NoteRequest(BaseModel):
    lessonId: Optional[str] = None
    content: str
