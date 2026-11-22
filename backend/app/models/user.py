from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, DateTime, Float, Integer, Text, JSON, func
from app.database import Base
from app.core.security import generate_id

class User(Base):
    __tablename__ = "users"

    id = Column(String(24), primary_key=True, default=generate_id)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), default="student")  # 'student', 'instructor', 'admin'
    avatar = Column(String(500), default="")
    bio = Column(Text, default="")
    
    # Relationships / References stored as JSON for flexible document-like data
    enrolled_courses = Column(JSON, default=list)
    created_courses = Column(JSON, default=list)
    wishlist = Column(JSON, default=list)
    
    # Resume structure: title, summary, skills, experience, education, links
    resume = Column(JSON, default=lambda: {
        "title": "",
        "summary": "",
        "skills": [],
        "experience": [],
        "education": [],
        "links": {"github": "", "linkedin": "", "portfolio": ""}
    })
    
    # Notifications: [{ id, text, icon, read, createdAt }]
    notifications = Column(JSON, default=list)
    
    is_active = Column(Boolean, default=True)
    last_login = Column(DateTime(timezone=True), nullable=True)
    streak = Column(Integer, default=0)
    total_hours = Column(Float, default=0.0)
    
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    def to_dict(self, include_sensitive: bool = False):
        data = {
            "_id": self.id,
            "id": self.id,
            "name": self.name,
            "email": self.email,
            "role": self.role,
            "avatar": self.avatar or "",
            "bio": self.bio or "",
            "enrolledCourses": self.enrolled_courses or [],
            "createdCourses": self.created_courses or [],
            "wishlist": self.wishlist or [],
            "resume": self.resume or {},
            "notifications": self.notifications or [],
            "isActive": self.is_active,
            "lastLogin": self.last_login.isoformat() if self.last_login else None,
            "streak": self.streak,
            "totalHours": self.total_hours,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
            "updatedAt": self.updated_at.isoformat() if self.updated_at else None,
        }
        if include_sensitive:
            data["hashed_password"] = self.hashed_password
        return data
