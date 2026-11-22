from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, DateTime, Text, JSON, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base
from app.core.security import generate_id

class Job(Base):
    __tablename__ = "jobs"

    id = Column(String(24), primary_key=True, default=generate_id)
    title = Column(String(200), nullable=False)
    company = Column(String(200), nullable=False)
    location = Column(String(200), nullable=False)
    salary = Column(String(100), nullable=True)
    type = Column(String(50), default="Full-time")  # 'Full-time', 'Part-time', 'Contract', 'Internship'
    description = Column(Text, nullable=False)
    requirements = Column(JSON, default=list)
    tags = Column(JSON, default=list)
    apply_url = Column(String(500), nullable=True)
    logo = Column(String(500), default="")
    is_active = Column(Boolean, default=True)
    
    # Store list of applicant user IDs
    applicants = Column(JSON, default=list)
    posted_by = Column(String(24), ForeignKey("users.id"), nullable=True)

    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    def to_dict(self, applicant_details: list = None):
        return {
            "_id": self.id,
            "id": self.id,
            "title": self.title,
            "company": self.company,
            "location": self.location,
            "salary": self.salary or "",
            "type": self.type,
            "description": self.description,
            "requirements": self.requirements or [],
            "tags": self.tags or [],
            "applyUrl": self.apply_url or "",
            "logo": self.logo or "",
            "isActive": self.is_active,
            "applicants": applicant_details if applicant_details is not None else (self.applicants or []),
            "postedBy": self.posted_by,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
            "updatedAt": self.updated_at.isoformat() if self.updated_at else None,
        }
