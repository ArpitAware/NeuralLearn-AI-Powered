from pydantic import BaseModel, Field
from typing import Optional, List

class PostCreateRequest(BaseModel):
    title: str = Field(..., max_length=300)
    content: str
    tags: Optional[List[str]] = []

class PostUpdateRequest(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    tags: Optional[List[str]] = None

class CommentCreateRequest(BaseModel):
    content: str = Field(..., min_length=1, max_length=2000)
