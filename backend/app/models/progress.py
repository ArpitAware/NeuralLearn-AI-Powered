from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, DateTime, Float, Integer, JSON, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base
from app.core.security import generate_id

class Progress(Base):
    __tablename__ = "progress"

    id = Column(String(24), primary_key=True, default=generate_id)
    user_id = Column(String(24), ForeignKey("users.id"), nullable=False, index=True)
    course_id = Column(String(24), ForeignKey("courses.id"), nullable=False, index=True)
    
    completed_lessons = Column(JSON, default=list)  # list of lesson id strings
    current_lesson = Column(String(50), nullable=True)
    progress_percent = Column(Integer, default=0)
    time_spent = Column(Integer, default=0)         # in seconds
    quiz_scores = Column(JSON, default=list)        # [{ lessonId, score, maxScore, completedAt }]
    completed = Column(Boolean, default=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    certificate_issued = Column(Boolean, default=False)
    last_accessed = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    notes = Column(JSON, default=list)              # [{ lessonId, content, createdAt }]

    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    user = relationship("User", foreign_keys=[user_id], lazy="joined")
    course = relationship("Course", foreign_keys=[course_id], lazy="joined")

    def to_dict(self):
        course_data = None
        if self.course:
            course_data = {
                "_id": self.course.id,
                "id": self.course.id,
                "title": self.course.title,
                "thumbnail": self.course.thumbnail or "",
                "category": self.course.category,
                "totalLessons": self.course.total_lessons,
                "slug": self.course.slug,
                "rating": self.course.rating,
                "instructor": self.course.instructor.name if self.course.instructor else "Instructor",
                "duration": self.course.duration,
                "price": self.course.price,
                "sections": self.course.sections or [],
            }

        return {
            "_id": self.id,
            "id": self.id,
            "user": self.user_id,
            "course": course_data or self.course_id,
            "completedLessons": self.completed_lessons or [],
            "currentLesson": self.current_lesson,
            "progressPercent": self.progress_percent,
            "timeSpent": self.time_spent,
            "quizScores": self.quiz_scores or [],
            "completed": self.completed,
            "completedAt": self.completed_at.isoformat() if self.completed_at else None,
            "certificateIssued": self.certificate_issued,
            "lastAccessed": self.last_accessed.isoformat() if self.last_accessed else None,
            "notes": self.notes or [],
            "createdAt": self.created_at.isoformat() if self.created_at else None,
            "updatedAt": self.updated_at.isoformat() if self.updated_at else None,
        }
