from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, or_, desc
from app.database import get_db
from app.models.user import User
from app.models.job import Job
from app.schemas.job import JobCreateRequest
from app.api.deps import get_current_user, require_role

router = APIRouter(prefix="/jobs", tags=["Jobs"])

@router.get("")
async def get_jobs(
    search: Optional[str] = Query(None),
    type: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Job).where(Job.is_active == True)
    if type and type != "All":
        stmt = stmt.where(Job.type == type)
    if search:
        search_pattern = f"%{search.lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(Job.title).like(search_pattern),
                func.lower(Job.company).like(search_pattern)
            )
        )
    stmt = stmt.order_by(desc(Job.created_at))
    result = await db.execute(stmt)
    jobs = result.scalars().all()
    return {"success": True, "jobs": [j.to_dict() for j in jobs]}

@router.get("/{job_id}")
async def get_job(job_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Job).where(Job.id == job_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "Job not found"})

    applicant_details = []
    if job.applicants:
        u_stmt = select(User).where(User.id.in_(job.applicants))
        u_result = await db.execute(u_stmt)
        users = u_result.scalars().all()
        applicant_details = [{"_id": u.id, "id": u.id, "name": u.name, "avatar": u.avatar or ""} for u in users]

    return {"success": True, "job": job.to_dict(applicant_details=applicant_details)}

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_job(
    req: JobCreateRequest,
    current_user: User = Depends(require_role("admin")),
    db: AsyncSession = Depends(get_db)
):
    job = Job(
        title=req.title,
        company=req.company,
        location=req.location,
        salary=req.salary,
        type=req.type or "Full-time",
        description=req.description,
        requirements=req.requirements or [],
        tags=req.tags or [],
        apply_url=req.applyUrl,
        logo=req.logo or "",
        posted_by=current_user.id
    )
    db.add(job)
    await db.commit()
    await db.refresh(job)
    return {"success": True, "job": job.to_dict()}

@router.post("/{job_id}/apply")
async def apply_job(
    job_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Job).where(Job.id == job_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "Job not found"})

    applicants = list(job.applicants or [])
    if current_user.id in applicants:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail={"success": False, "message": "Already applied"})

    applicants.append(current_user.id)
    job.applicants = applicants
    await db.commit()
    return {"success": True, "message": "Application submitted"}

@router.delete("/{job_id}")
async def delete_job(
    job_id: str,
    current_user: User = Depends(require_role("admin")),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Job).where(Job.id == job_id))
    job = result.scalar_one_or_none()
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "Job not found"})

    await db.delete(job)
    await db.commit()
    return {"success": True, "message": "Job deleted"}
