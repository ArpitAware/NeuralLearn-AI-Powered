from typing import Optional, Dict, Any
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, or_, desc
from app.database import get_db
from app.models.user import User
from app.schemas.user import UpdateUserAdminRequest
from app.api.deps import get_current_user, require_role

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("")
async def get_users(
    role: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: User = Depends(require_role("admin")),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(User)
    if role:
        stmt = stmt.where(User.role == role)
    if search:
        search_pattern = f"%{search.lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(User.name).like(search_pattern),
                func.lower(User.email).like(search_pattern)
            )
        )
    stmt = stmt.order_by(desc(User.created_at))
    
    count_stmt = select(func.count()).select_from(stmt.subquery())
    total_result = await db.execute(count_stmt)
    total = total_result.scalar_one()
    
    skip = (page - 1) * limit
    stmt = stmt.offset(skip).limit(limit)
    result = await db.execute(stmt)
    users = result.scalars().all()
    
    return {
        "success": True,
        "users": [u.to_dict() for u in users],
        "total": total
    }

@router.get("/notifications")
async def get_notifications(
    current_user: User = Depends(get_current_user)
):
    notifications = list(current_user.notifications or [])
    notifications.sort(key=lambda n: n.get("createdAt", ""), reverse=True)
    return {"success": True, "notifications": notifications}

@router.put("/notifications/read-all")
async def mark_all_notifications_read(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    notifications = list(current_user.notifications or [])
    for n in notifications:
        n["read"] = True
    current_user.notifications = notifications
    await db.commit()
    return {"success": True}

@router.put("/notifications/{notif_id}/read")
async def mark_notification_read(
    notif_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    notifications = list(current_user.notifications or [])
    for n in notifications:
        if str(n.get("id")) == str(notif_id) or str(n.get("_id")) == str(notif_id):
            n["read"] = True
            break
    current_user.notifications = notifications
    await db.commit()
    return {"success": True}

@router.put("/resume")
async def update_resume(
    resume_data: Dict[str, Any],
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    current_user.resume = resume_data
    await db.commit()
    await db.refresh(current_user)
    return {"success": True, "resume": current_user.resume}

@router.get("/{user_id}")
async def get_user(
    user_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "User not found"})
    return {"success": True, "user": user.to_dict()}

@router.put("/{user_id}")
async def update_user(
    user_id: str,
    req: UpdateUserAdminRequest,
    current_user: User = Depends(require_role("admin")),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "User not found"})
        
    if req.name is not None: user.name = req.name
    if req.email is not None: user.email = req.email.lower()
    if req.role is not None: user.role = req.role
    if req.isActive is not None: user.is_active = req.isActive
    
    await db.commit()
    await db.refresh(user)
    return {"success": True, "user": user.to_dict()}

@router.delete("/{user_id}")
async def delete_user(
    user_id: str,
    current_user: User = Depends(require_role("admin")),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "User not found"})
        
    await db.delete(user)
    await db.commit()
    return {"success": True, "message": "User deleted"}
