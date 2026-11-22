from datetime import datetime, timezone
import re
from sqlalchemy import Column, String, Boolean, DateTime, Float, Integer, Text, JSON, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base
from app.core.security import generate_id

def slugify(text: str) -> str:
    text = text.lower().strip()
    text = re.sub(r'[^a-z0-9]+', '-', text)
    return text.strip('-')

class Course(Base):
    __tablename__ = "courses"

    id = Column(String(24), primary_key=True, default=generate_id)
    title = Column(String(250), nullable=False)
    slug = Column(String(280), unique=True, index=True, nullable=False)
    instructor_id = Column(String(24), ForeignKey("users.id"), nullable=False, index=True)
    category = Column(String(60), nullable=False, index=True)
    level = Column(String(30), default="Beginner")
    price = Column(Float, nullable=False, default=0.0)
    discount_price = Column(Float, nullable=True)
    description = Column(Text, nullable=False)
    short_description = Column(Text, nullable=True)
    thumbnail = Column(String(500), default="")
    preview_video = Column(String(500), default="")
    duration = Column(String(50), default="0h")
    total_lessons = Column(Integer, default=0)
    rating = Column(Float, default=0.0)
    total_students = Column(Integer, default=0)
    
    tags = Column(JSON, default=list)
    requirements = Column(JSON, default=list)
    outcomes = Column(JSON, default=list)
    sections = Column(JSON, default=list)
    reviews = Column(JSON, default=list)
    
    is_published = Column(Boolean, default=False, index=True)
    is_featured = Column(Boolean, default=False, index=True)
    language = Column(String(50), default="English")
    certificate = Column(Boolean, default=True)
    
    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    instructor = relationship("User", foreign_keys=[instructor_id], lazy="joined")

    def recalculate_metrics(self):
        # Calculate total lessons from sections
        count = 0
        if self.sections:
            for s in self.sections:
                count += len(s.get("lessons", []))
        self.total_lessons = count

        # Calculate average rating from reviews
        if self.reviews and len(self.reviews) > 0:
            total_rating = sum(r.get("rating", 0) for r in self.reviews)
            self.rating = round(total_rating / len(self.reviews), 1)

    def to_dict(self):
        instructor_data = None
        if self.instructor:
            instructor_data = {
                "_id": self.instructor.id,
                "id": self.instructor.id,
                "name": self.instructor.name,
                "avatar": self.instructor.avatar or "",
                "bio": self.instructor.bio or "",
                "createdCourses": self.instructor.created_courses or [],
            }

        return {
            "_id": self.id,
            "id": self.id,
            "title": self.title,
            "slug": self.slug,
            "instructor": instructor_data or {"_id": self.instructor_id, "id": self.instructor_id, "name": "Instructor"},
            "category": self.category,
            "level": self.level,
            "price": self.price,
            "discountPrice": self.discount_price,
            "description": self.description,
            "shortDescription": self.short_description or "",
            "thumbnail": self.thumbnail or "",
            "previewVideo": self.preview_video or "",
            "duration": self.duration,
            "totalLessons": self.total_lessons,
            "rating": self.rating,
            "totalStudents": self.total_students,
            "tags": self.tags or [],
            "requirements": self.requirements or [],
            "outcomes": self.outcomes or [],
            "sections": self.sections or [],
            "reviews": self.reviews or [],
            "isPublished": self.is_published,
            "isFeatured": self.is_featured,
            "language": self.language,
            "certificate": self.certificate,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
            "updatedAt": self.updated_at.isoformat() if self.updated_at else None,
        }
