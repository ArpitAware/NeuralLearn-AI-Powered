from datetime import datetime, timezone
import random
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import func, desc
from app.database import get_db
from app.models.user import User
from app.models.course import Course
from app.models.progress import Progress
from app.models.post import Post
from app.api.deps import get_current_user, require_role

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/admin")
async def get_admin_analytics(
    current_user: User = Depends(require_role("admin")),
    db: AsyncSession = Depends(get_db)
):
    total_users = (await db.execute(select(func.count(User.id)))).scalar_one()
    total_courses = (await db.execute(select(func.count(Course.id)).where(Course.is_published == True))).scalar_one()
    total_posts = (await db.execute(select(func.count(Post.id)))).scalar_one()

    # Progress and revenue
    p_result = await db.execute(select(Progress))
    all_progress = p_result.scalars().all()

    total_revenue = 0.0
    completed_courses = 0
    for p in all_progress:
        if p.course and p.course.price:
            total_revenue += p.course.price
        if p.completed:
            completed_courses += 1

    completion_rate = (
        round((completed_courses / len(all_progress)) * 100) if all_progress else 0
    )

    months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    current_month = datetime.now().month - 1
    revenue_by_month = [
        (30000 + random.randint(0, 20000)) if i <= current_month else 0
        for i in range(12)
    ]
    enrollments_by_month = [
        random.randint(150, 450) if i <= current_month else 0
        for i in range(12)
    ]

    top_courses_res = await db.execute(
        select(Course).where(Course.is_published == True).order_by(desc(Course.total_students)).limit(5)
    )
    top_courses = [
        {
            "_id": c.id,
            "id": c.id,
            "title": c.title,
            "totalStudents": c.total_students,
            "rating": c.rating,
            "price": c.price,
            "thumbnail": c.thumbnail or ""
        }
        for c in top_courses_res.scalars().all()
    ]

    recent_users_res = await db.execute(
        select(User).order_by(desc(User.created_at)).limit(5)
    )
    recent_users = [
        {
            "_id": u.id,
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "role": u.role,
            "avatar": u.avatar or "",
            "createdAt": u.created_at.isoformat() if u.created_at else None
        }
        for u in recent_users_res.scalars().all()
    ]

    return {
        "success": True,
        "data": {
            "totalUsers": total_users,
            "totalCourses": total_courses,
            "totalPosts": total_posts,
            "totalRevenue": total_revenue,
            "completionRate": completion_rate,
            "revenueByMonth": revenue_by_month,
            "enrollmentsByMonth": enrollments_by_month,
            "months": months,
            "topCourses": top_courses,
            "recentUsers": recent_users,
        }
    }

@router.get("/student")
async def get_student_analytics(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(Progress).where(Progress.user_id == current_user.id)
    result = await db.execute(stmt)
    progresses = result.scalars().all()

    total_seconds = sum(p.time_spent or 0 for p in progresses)
    total_hours = round(total_seconds / 3600, 1)
    completed = sum(1 for p in progresses if p.completed)
    avg_progress = (
        round(sum(p.progress_percent or 0 for p in progresses) / len(progresses))
        if progresses else 0
    )

    # Weekly activity
    now = datetime.now(timezone.utc)
    weekly_activity = [0] * 7
    for p in progresses:
        if p.last_accessed:
            la = p.last_accessed
            if getattr(la, "tzinfo", None) is None:
                la = la.replace(tzinfo=timezone.utc)
            days_ago = (now - la).days
            if 0 <= days_ago < 7:
                idx = 6 - days_ago
                weekly_activity[idx] += max(1, round((p.time_spent or 3600) / 3600))

    # Skill map
    skill_map = {}
    for p in progresses:
        if p.course and p.course.category:
            cat = p.course.category
            skill_map[cat] = max(skill_map.get(cat, 0), p.progress_percent or 0)

    certificates = sum(1 for p in progresses if p.certificate_issued)

    return {
        "success": True,
        "data": {
            "totalHours": total_hours,
            "completed": completed,
            "enrolled": len(progresses),
            "avgProgress": avg_progress,
            "certificates": certificates,
            "weeklyActivity": weekly_activity,
            "skillMap": skill_map,
            "progresses": [p.to_dict() for p in progresses],
        }
    }
