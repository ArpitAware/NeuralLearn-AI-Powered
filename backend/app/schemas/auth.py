from pydantic import BaseModel, Field
from typing import Optional, Any, Dict, List

class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=80)
    email: str = Field(..., min_length=3, max_length=150)
    password: str = Field(..., min_length=6)
    role: Optional[str] = "student"

class LoginRequest(BaseModel):
    email: str
    password: str

class UpdateMeRequest(BaseModel):
    name: Optional[str] = None
    bio: Optional[str] = None
    avatar: Optional[str] = None
    resume: Optional[Dict[str, Any]] = None

class UpdatePasswordRequest(BaseModel):
    currentPassword: str
    newPassword: str = Field(..., min_length=6)
