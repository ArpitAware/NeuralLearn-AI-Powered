from typing import Optional
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, or_, desc
from app.database import get_db
from app.models.user import User
from app.models.post import Post
from app.schemas.community import PostCreateRequest, PostUpdateRequest, CommentCreateRequest
from app.api.deps import get_current_user
from app.core.security import generate_id

router = APIRouter(prefix="/community", tags=["Community"])

@router.get("")
async def get_posts(
    search: Optional[str] = Query(None),
    tag: Optional[str] = Query(None),
    sort: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Post)
    if search:
        search_pattern = f"%{search.lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(Post.title).like(search_pattern),
                func.lower(Post.content).like(search_pattern)
            )
        )
    # Check if tag is in json tags array or string
    # We can filter in python or if tag is given
    count_stmt = select(func.count()).select_from(stmt.subquery())
    total_result = await db.execute(count_stmt)
    total = total_result.scalar_one()

    if sort == "popular":
        # Sort by views or likes
        stmt = stmt.order_by(desc(Post.views), desc(Post.created_at))
    else:
        stmt = stmt.order_by(desc(Post.is_pinned), desc(Post.created_at))

    skip = (page - 1) * limit
    stmt = stmt.offset(skip).limit(limit)
    result = await db.execute(stmt)
    posts = result.scalars().all()

    if tag:
        posts = [p for p in posts if tag in (p.tags or [])]

    return {
        "success": True,
        "posts": [p.to_dict() for p in posts],
        "total": total
    }

@router.get("/{post_id}")
async def get_post(post_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Post).where(Post.id == post_id))
    post = result.scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "Post not found"})

    post.views = (post.views or 0) + 1
    await db.commit()
    await db.refresh(post)
    return {"success": True, "post": post.to_dict()}

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_post(
    req: PostCreateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    post = Post(
        author_id=current_user.id,
        title=req.title,
        content=req.content,
        tags=req.tags or []
    )
    db.add(post)
    await db.commit()
    await db.refresh(post)
    return {"success": True, "post": post.to_dict()}

@router.put("/{post_id}")
async def update_post(
    post_id: str,
    req: PostUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Post).where(Post.id == post_id))
    post = result.scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "Post not found"})

    if post.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail={"success": False, "message": "Not authorized"})

    if req.title is not None: post.title = req.title
    if req.content is not None: post.content = req.content
    if req.tags is not None: post.tags = req.tags

    await db.commit()
    await db.refresh(post)
    return {"success": True, "post": post.to_dict()}

@router.delete("/{post_id}")
async def delete_post(
    post_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Post).where(Post.id == post_id))
    post = result.scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "Post not found"})

    if post.author_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail={"success": False, "message": "Not authorized"})

    await db.delete(post)
    await db.commit()
    return {"success": True, "message": "Post deleted"}

@router.post("/{post_id}/like")
async def like_post(
    post_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Post).where(Post.id == post_id))
    post = result.scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "Post not found"})

    likes = list(post.likes or [])
    liked = current_user.id in likes
    if liked:
        likes = [uid for uid in likes if uid != current_user.id]
    else:
        likes.append(current_user.id)
    post.likes = likes

    await db.commit()
    await db.refresh(post)
    return {"success": True, "likes": len(likes), "liked": not liked}

@router.post("/{post_id}/comments")
async def add_comment(
    post_id: str,
    req: CommentCreateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Post).where(Post.id == post_id))
    post = result.scalar_one_or_none()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "Post not found"})

    comments = list(post.comments or [])
    new_comment = {
        "id": generate_id(),
        "_id": generate_id(),
        "user": {
            "_id": current_user.id,
            "id": current_user.id,
            "name": current_user.name,
            "avatar": current_user.avatar or ""
        },
        "content": req.content,
        "createdAt": datetime.now(timezone.utc).isoformat()
    }
    comments.append(new_comment)
    post.comments = comments

    await db.commit()
    await db.refresh(post)
    return {"success": True, "comments": post.comments}
