from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.database import get_db
from app.models.user import User
from app.models.course import Course
from app.models.progress import Progress
from app.schemas.progress import TimeSpentRequest, NoteRequest
from app.api.deps import get_current_user

router = APIRouter(prefix="/progress", tags=["Progress"])

@router.get("")
async def get_progress(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Progress).where(Progress.user_id == current_user.id)
    result = await db.execute(stmt)
    progress_list = result.scalars().all()
    return {"success": True, "progress": [p.to_dict() for p in progress_list]}

@router.get("/{course_id}")
async def get_course_progress(
    course_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Progress).where(Progress.user_id == current_user.id, Progress.course_id == course_id)
    result = await db.execute(stmt)
    progress = result.scalar_one_or_none()
    
    if not progress:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail={"success": False, "message": "Progress not found"}
        )
    return {"success": True, "progress": progress.to_dict()}

@router.post("/{course_id}/lessons/{lesson_id}/complete")
async def mark_lesson_complete(
    course_id: str,
    lesson_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    # Fetch course
    c_result = await db.execute(select(Course).where(Course.id == course_id))
    course = c_result.scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "Course not found"})

    # Fetch or create progress
    p_result = await db.execute(
        select(Progress).where(Progress.user_id == current_user.id, Progress.course_id == course_id)
    )
    progress = p_result.scalar_one_or_none()
    if not progress:
        progress = Progress(user_id=current_user.id, course_id=course_id)
        db.add(progress)

    completed_lessons = list(progress.completed_lessons or [])
    if lesson_id not in [str(l) for l in completed_lessons]:
        completed_lessons.append(lesson_id)
    progress.completed_lessons = completed_lessons
    progress.current_lesson = lesson_id
    progress.last_accessed = datetime.now(timezone.utc)

    # Compute progress percentage
    total_lessons = 0
    if course.sections:
        for sec in course.sections:
            total_lessons += len(sec.get("lessons", []))

    progress.progress_percent = (
        round((len(completed_lessons) / total_lessons) * 100) if total_lessons > 0 else 0
    )

    if progress.progress_percent >= 100 and not progress.completed:
        progress.completed = True
        progress.completed_at = datetime.now(timezone.utc)
        progress.certificate_issued = True

    await db.commit()
    await db.refresh(progress)
    return {"success": True, "progress": progress.to_dict()}

@router.post("/{course_id}/time")
async def update_time_spent(
    course_id: str,
    req: TimeSpentRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Progress).where(Progress.user_id == current_user.id, Progress.course_id == course_id)
    result = await db.execute(stmt)
    progress = result.scalar_one_or_none()
    if not progress:
        progress = Progress(user_id=current_user.id, course_id=course_id)
        db.add(progress)

    progress.time_spent = (progress.time_spent or 0) + req.seconds
    progress.last_accessed = datetime.now(timezone.utc)
    
    # Also update user total_hours
    current_user.total_hours = round((current_user.total_hours or 0.0) + (req.seconds / 3600), 2)

    await db.commit()
    await db.refresh(progress)
    return {"success": True, "progress": progress.to_dict()}

@router.post("/{course_id}/notes")
async def add_note(
    course_id: str,
    req: NoteRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Progress).where(Progress.user_id == current_user.id, Progress.course_id == course_id)
    result = await db.execute(stmt)
    progress = result.scalar_one_or_none()
    if not progress:
        progress = Progress(user_id=current_user.id, course_id=course_id)
        db.add(progress)

    notes = list(progress.notes or [])
    notes.append({
        "id": datetime.now(timezone.utc).timestamp(),
        "lessonId": req.lessonId,
        "content": req.content,
        "createdAt": datetime.now(timezone.utc).isoformat()
    })
    progress.notes = notes

    await db.commit()
    await db.refresh(progress)
    return {"success": True, "progress": progress.to_dict()}
