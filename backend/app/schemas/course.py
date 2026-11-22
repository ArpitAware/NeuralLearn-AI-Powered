from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class ReviewRequest(BaseModel):
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = Field(None, max_length=1000)

class CourseCreateRequest(BaseModel):
    title: str = Field(..., min_length=1)
    category: str
    level: Optional[str] = "Beginner"
    price: float = Field(..., ge=0)
    discountPrice: Optional[float] = None
    description: str
    shortDescription: Optional[str] = None
    thumbnail: Optional[str] = ""
    previewVideo: Optional[str] = ""
    duration: Optional[str] = "0h"
    tags: Optional[List[str]] = []
    requirements: Optional[List[str]] = []
    outcomes: Optional[List[str]] = []
    sections: Optional[List[Dict[str, Any]]] = []
    isPublished: Optional[bool] = False
    isFeatured: Optional[bool] = False
    language: Optional[str] = "English"
    certificate: Optional[bool] = True

class CourseUpdateRequest(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    level: Optional[str] = None
    price: Optional[float] = None
    discountPrice: Optional[float] = None
    description: Optional[str] = None
    shortDescription: Optional[str] = None
    thumbnail: Optional[str] = None
    previewVideo: Optional[str] = None
    duration: Optional[str] = None
    tags: Optional[List[str]] = None
    requirements: Optional[List[str]] = None
    outcomes: Optional[List[str]] = None
    sections: Optional[List[Dict[str, Any]]] = None
    isPublished: Optional[bool] = None
    isFeatured: Optional[bool] = None
    language: Optional[str] = None
    certificate: Optional[bool] = None
