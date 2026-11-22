from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from app.database import get_db
from app.models.user import User
from app.schemas.auth import RegisterRequest, LoginRequest, UpdateMeRequest, UpdatePasswordRequest
from app.core.security import get_password_hash, verify_password, create_access_token
from app.api.deps import get_current_user

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(req: RegisterRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == req.email.lower()))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"success": False, "message": "Email already registered"}
        )
    
    role = "instructor" if req.role == "instructor" else "student"
    initial_notification = {
        "text": f"Welcome to NeuralLearn, {req.name}!",
        "icon": "🎉",
        "read": False,
        "createdAt": datetime.now(timezone.utc).isoformat()
    }
    
    user = User(
        name=req.name,
        email=req.email.lower(),
        hashed_password=get_password_hash(req.password),
        role=role,
        notifications=[initial_notification]
    )
    
    db.add(user)
    await db.commit()
    await db.refresh(user)
    
    token = create_access_token({"id": user.id, "role": user.role})
    return {"success": True, "token": token, "user": user.to_dict()}

@router.post("/login")
async def login(req: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == req.email.lower()))
    user = result.scalar_one_or_none()
    
    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail={"success": False, "message": "Invalid credentials"}
        )
        
    user.last_login = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(user)
    
    token = create_access_token({"id": user.id, "role": user.role})
    return {"success": True, "token": token, "user": user.to_dict()}

@router.get("/me")
async def get_me(current_user: User = Depends(get_current_user)):
    return {"success": True, "user": current_user.to_dict()}

@router.put("/me")
async def update_me(
    req: UpdateMeRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if req.name is not None:
        current_user.name = req.name
    if req.bio is not None:
        current_user.bio = req.bio
    if req.avatar is not None:
        current_user.avatar = req.avatar
    if req.resume is not None:
        current_user.resume = req.resume
        
    await db.commit()
    await db.refresh(current_user)
    return {"success": True, "user": current_user.to_dict()}

@router.put("/password")
async def update_password(
    req: UpdatePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if not verify_password(req.currentPassword, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail={"success": False, "message": "Current password incorrect"}
        )
        
    current_user.hashed_password = get_password_hash(req.newPassword)
    await db.commit()
    await db.refresh(current_user)
    
    token = create_access_token({"id": current_user.id, "role": current_user.role})
    return {"success": True, "token": token, "user": current_user.to_dict()}
