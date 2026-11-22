from typing import Optional
from math import ceil
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, or_, desc, asc
from app.database import get_db
from app.models.user import User
from app.models.course import Course, slugify
from app.models.progress import Progress
from app.schemas.course import CourseCreateRequest, CourseUpdateRequest, ReviewRequest
from app.api.deps import get_current_user, require_role
from app.core.security import generate_id

router = APIRouter(prefix="/courses", tags=["Courses"])

@router.get("")
async def get_courses(
    category: Optional[str] = Query(None),
    level: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    sort: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=100),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Course).where(Course.is_published == True)
    
    if category and category != "All":
        stmt = stmt.where(Course.category == category)
    if level and level != "All":
        stmt = stmt.where(Course.level == level)
    if search:
        search_pattern = f"%{search.lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(Course.title).like(search_pattern),
                func.lower(Course.description).like(search_pattern)
            )
        )
        
    # Sorting
    if sort == "rating":
        stmt = stmt.order_by(desc(Course.rating))
    elif sort == "popular":
        stmt = stmt.order_by(desc(Course.total_students))
    elif sort == "price-asc":
        stmt = stmt.order_by(asc(Course.price))
    elif sort == "price-desc":
        stmt = stmt.order_by(desc(Course.price))
    else:
        stmt = stmt.order_by(desc(Course.created_at))
        
    # Count total
    count_stmt = select(func.count()).select_from(stmt.subquery())
    total_result = await db.execute(count_stmt)
    total = total_result.scalar_one()
    
    skip = (page - 1) * limit
    stmt = stmt.offset(skip).limit(limit)
    result = await db.execute(stmt)
    courses = result.scalars().all()
    
    return {
        "success": True,
        "courses": [c.to_dict() for c in courses],
        "total": total,
        "page": page,
        "pages": ceil(total / limit) if limit else 1
    }

@router.get("/featured")
async def get_featured_courses(db: AsyncSession = Depends(get_db)):
    stmt = select(Course).where(Course.is_published == True, Course.is_featured == True).order_by(desc(Course.rating)).limit(6)
    result = await db.execute(stmt)
    courses = result.scalars().all()
    
    if not courses:
        stmt = select(Course).where(Course.is_published == True).order_by(desc(Course.rating), desc(Course.total_students)).limit(6)
        result = await db.execute(stmt)
        courses = result.scalars().all()
        
    return {"success": True, "courses": [c.to_dict() for c in courses]}

@router.get("/{slug}")
async def get_course(slug: str, db: AsyncSession = Depends(get_db)):
    # Support lookup either by slug or by id
    stmt = select(Course).where(or_(Course.slug == slug, Course.id == slug))
    result = await db.execute(stmt)
    course = result.scalar_one_or_none()
    
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "Course not found"})
        
    return {"success": True, "course": course.to_dict()}

@router.post("", status_code=status.HTTP_201_CREATED)
async def create_course(
    req: CourseCreateRequest,
    current_user: User = Depends(require_role("instructor", "admin")),
    db: AsyncSession = Depends(get_db)
):
    base_slug = slugify(req.title)
    slug = base_slug
    idx = 1
    while (await db.execute(select(Course).where(Course.slug == slug))).scalar_one_or_none():
        slug = f"{base_slug}-{idx}"
        idx += 1

    course = Course(
        title=req.title,
        slug=slug,
        instructor_id=current_user.id,
        category=req.category,
        level=req.level or "Beginner",
        price=req.price,
        discount_price=req.discountPrice,
        description=req.description,
        short_description=req.shortDescription,
        thumbnail=req.thumbnail or "",
        preview_video=req.previewVideo or "",
        duration=req.duration or "0h",
        tags=req.tags or [],
        requirements=req.requirements or [],
        outcomes=req.outcomes or [],
        sections=req.sections or [],
        is_published=req.isPublished or False,
        is_featured=req.isFeatured or False,
        language=req.language or "English",
        certificate=req.certificate if req.certificate is not None else True
    )
    course.recalculate_metrics()
    
    db.add(course)
    
    # Add to instructor's created_courses
    created_list = list(current_user.created_courses or [])
    created_list.append(course.id)
    current_user.created_courses = created_list
    
    await db.commit()
    await db.refresh(course)
    return {"success": True, "course": course.to_dict()}

@router.put("/{course_id}")
async def update_course(
    course_id: str,
    req: CourseUpdateRequest,
    current_user: User = Depends(require_role("instructor", "admin")),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "Course not found"})
        
    if course.instructor_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail={"success": False, "message": "Not authorized"})

    update_data = req.model_dump(exclude_unset=True)
    if "title" in update_data and update_data["title"]:
        course.title = update_data["title"]
        course.slug = slugify(course.title)
    if "category" in update_data: course.category = update_data["category"]
    if "level" in update_data: course.level = update_data["level"]
    if "price" in update_data: course.price = update_data["price"]
    if "discountPrice" in update_data: course.discount_price = update_data["discountPrice"]
    if "description" in update_data: course.description = update_data["description"]
    if "shortDescription" in update_data: course.short_description = update_data["shortDescription"]
    if "thumbnail" in update_data: course.thumbnail = update_data["thumbnail"]
    if "previewVideo" in update_data: course.preview_video = update_data["previewVideo"]
    if "duration" in update_data: course.duration = update_data["duration"]
    if "tags" in update_data: course.tags = update_data["tags"]
    if "requirements" in update_data: course.requirements = update_data["requirements"]
    if "outcomes" in update_data: course.outcomes = update_data["outcomes"]
    if "sections" in update_data: course.sections = update_data["sections"]
    if "isPublished" in update_data: course.is_published = update_data["isPublished"]
    if "isFeatured" in update_data: course.is_featured = update_data["isFeatured"]
    if "language" in update_data: course.language = update_data["language"]
    if "certificate" in update_data: course.certificate = update_data["certificate"]
    
    course.recalculate_metrics()
    await db.commit()
    await db.refresh(course)
    return {"success": True, "course": course.to_dict()}

@router.delete("/{course_id}")
async def delete_course(
    course_id: str,
    current_user: User = Depends(require_role("instructor", "admin")),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "Course not found"})
        
    if course.instructor_id != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail={"success": False, "message": "Not authorized"})
        
    await db.delete(course)
    await db.commit()
    return {"success": True, "message": "Course deleted"}

@router.post("/{course_id}/enroll")
async def enroll_course(
    course_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "Course not found"})
        
    enrolled_list = list(current_user.enrolled_courses or [])
    if course.id in enrolled_list:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail={"success": False, "message": "Already enrolled"})
        
    enrolled_list.append(course.id)
    current_user.enrolled_courses = enrolled_list
    course.total_students = (course.total_students or 0) + 1
    
    # Create or reset progress
    prog_result = await db.execute(
        select(Progress).where(Progress.user_id == current_user.id, Progress.course_id == course.id)
    )
    progress = prog_result.scalar_one_or_none()
    if not progress:
        progress = Progress(user_id=current_user.id, course_id=course.id)
        db.add(progress)
        
    await db.commit()
    return {"success": True, "message": "Enrolled successfully"}

@router.post("/{course_id}/reviews")
async def add_review(
    course_id: str,
    req: ReviewRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()
    if not course:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail={"success": False, "message": "Course not found"})
        
    reviews = list(course.reviews or [])
    for r in reviews:
        user_info = r.get("user", {})
        existing_uid = user_info.get("_id") or user_info.get("id") if isinstance(user_info, dict) else str(user_info)
        if existing_uid == current_user.id:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail={"success": False, "message": "Already reviewed"})
            
    new_review = {
        "id": generate_id(),
        "_id": generate_id(),
        "user": {
            "_id": current_user.id,
            "id": current_user.id,
            "name": current_user.name,
            "avatar": current_user.avatar or ""
        },
        "rating": req.rating,
        "comment": req.comment or "",
        "createdAt": datetime.now(timezone.utc).isoformat()
    }
    reviews.append(new_review)
    course.reviews = reviews
    course.recalculate_metrics()
    
    await db.commit()
    await db.refresh(course)
    return {"success": True, "course": course.to_dict()}
