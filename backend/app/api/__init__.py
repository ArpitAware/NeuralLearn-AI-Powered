from fastapi import APIRouter
from app.api.auth import router as auth_router
from app.api.courses import router as courses_router
from app.api.progress import router as progress_router
from app.api.users import router as users_router
from app.api.jobs import router as jobs_router
from app.api.community import router as community_router
from app.api.analytics import router as analytics_router
from app.api.health import router as health_router

api_router = APIRouter(prefix="/api")

api_router.include_router(auth_router)
api_router.include_router(courses_router)
api_router.include_router(progress_router)
api_router.include_router(users_router)
api_router.include_router(jobs_router)
api_router.include_router(community_router)
api_router.include_router(analytics_router)

__all__ = ["api_router", "health_router"]
