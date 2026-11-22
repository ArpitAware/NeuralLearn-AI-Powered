from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, DateTime, Integer, Text, JSON, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base
from app.core.security import generate_id

class Post(Base):
    __tablename__ = "posts"

    id = Column(String(24), primary_key=True, default=generate_id)
    author_id = Column(String(24), ForeignKey("users.id"), nullable=False, index=True)
    title = Column(String(300), nullable=False)
    content = Column(Text, nullable=False)
    tags = Column(JSON, default=list)
    likes = Column(JSON, default=list)        # list of user ids
    comments = Column(JSON, default=list)     # [{ id, user: { _id, name, avatar }, content, createdAt }]
    views = Column(Integer, default=0)
    is_pinned = Column(Boolean, default=False)
    image = Column(String(500), nullable=True)

    created_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    author = relationship("User", foreign_keys=[author_id], lazy="joined")

    def to_dict(self):
        author_data = None
        if self.author:
            author_data = {
                "_id": self.author.id,
                "id": self.author.id,
                "name": self.author.name,
                "avatar": self.author.avatar or "",
                "role": self.author.role,
            }

        return {
            "_id": self.id,
            "id": self.id,
            "author": author_data or {"_id": self.author_id, "id": self.author_id, "name": "Author", "role": "student"},
            "title": self.title,
            "content": self.content,
            "tags": self.tags or [],
            "likes": self.likes or [],
            "comments": self.comments or [],
            "views": self.views,
            "isPinned": self.is_pinned,
            "image": self.image,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
            "updatedAt": self.updated_at.isoformat() if self.updated_at else None,
        }
