from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from models import User, StudentProfile, FacultyProfile
from schemas import (
    UserCreate, UserLogin, UserResponse, UserWithProfile, 
    Token, StudentProfileCreate, FacultyProfileCreate
)
from auth import (
    get_password_hash, authenticate_user, create_access_token,
    get_current_user, ACCESS_TOKEN_EXPIRE_MINUTES,
    get_user_by_username, get_user_by_email
)

router = APIRouter()

@router.post("/register", response_model=UserResponse)
async def register_user(user: UserCreate):
    """Register a new user (student or faculty)."""
    
    # Check if username already exists
    if await get_user_by_username(user.username):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )
    
    # Check if email already exists
    if await get_user_by_email(user.email):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Validate role
    if user.role not in ["student", "faculty"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Role must be either 'student' or 'faculty'"
        )
    
    # Create new user
    hashed_password = get_password_hash(user.password)
    db_user = User(
        username=user.username,
        email=user.email,
        hashed_password=hashed_password,
        role=user.role,
        full_name=user.full_name
    )
    
    await db_user.insert()
    
    # Create profile based on role
    if user.role == "student":
        student_profile = StudentProfile(user_id=db_user.id)
        await student_profile.insert()
    elif user.role == "faculty":
        faculty_profile = FacultyProfile(user_id=db_user.id)
        await faculty_profile.insert()
    
    return db_user

@router.post("/login", response_model=Token)
async def login_user(user_credentials: UserLogin):
    """Authenticate user (teacher/faculty) and return JWT token."""
    
    user = await authenticate_user(user_credentials.username, user_credentials.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User account is inactive"
        )
    
    # Check if user is a teacher/faculty
    if user.role != "faculty":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. This endpoint is for teachers/faculty only. Students should use certificate-based login."
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": user.username, "type": "user", "role": user.role}, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=UserWithProfile)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """Get current user information with profile."""
    return current_user

@router.get("/profile")
async def get_user_profile(current_user: User = Depends(get_current_user)):
    """Get user profile based on role."""
    if current_user.role == "student":
        profile = await StudentProfile.find_one(StudentProfile.user_id == current_user.id)
        return profile
    elif current_user.role == "faculty":
        profile = await FacultyProfile.find_one(FacultyProfile.user_id == current_user.id)
        return profile
    else:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Profile not found"
        )

@router.put("/profile")
async def update_user_profile(
    profile_data: dict,
    current_user: User = Depends(get_current_user)
):
    """Update user profile based on role."""
    
    if current_user.role == "student":
        profile = await StudentProfile.find_one(StudentProfile.user_id == current_user.id)
        
        if not profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Student profile not found"
            )
        
        # Update allowed fields
        allowed_fields = ["student_id", "major", "year_of_study", "gpa", "university", "bio"]
        for field, value in profile_data.items():
            if field in allowed_fields and hasattr(profile, field):
                setattr(profile, field, value)
        
        await profile.save()
    
    elif current_user.role == "faculty":
        profile = await FacultyProfile.find_one(FacultyProfile.user_id == current_user.id)
        
        if not profile:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Faculty profile not found"
            )
        
        # Update allowed fields
        allowed_fields = ["employee_id", "department", "position", "university"]
        for field, value in profile_data.items():
            if field in allowed_fields and hasattr(profile, field):
                setattr(profile, field, value)
        
        await profile.save()
    
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user role"
        )
    
    return {"message": "Profile updated successfully", "profile": profile}

@router.post("/seed_demo")
async def seed_demo_users():
    """Create demo student and faculty users if they don't exist."""
    created = []
    users = [
        {"username": "student1", "email": "student1@example.com", "role": "student"},
        {"username": "faculty1", "email": "faculty1@example.com", "role": "faculty"},
    ]
    for u in users:
        existing = await get_user_by_username(u["username"]) or await get_user_by_email(u["email"])
        if not existing:
            db_user = User(
                username=u["username"],
                email=u["email"],
                hashed_password=get_password_hash("demo123"),
                role=u["role"],
                full_name=u["username"].title()
            )
            await db_user.insert()
            if u["role"] == "student":
                student_profile = StudentProfile(user_id=db_user.id)
                await student_profile.insert()
            else:
                faculty_profile = FacultyProfile(user_id=db_user.id)
                await faculty_profile.insert()
            created.append(u["username"])
    return {"created": created}

@router.post("/reset_demo")
async def reset_demo_passwords():
    """Reset demo users' passwords to 'demo123' with current hashing scheme."""
    usernames = ["student1", "faculty1"]
    updated = []
    for uname in usernames:
        user = await get_user_by_username(uname)
        if user:
            user.hashed_password = get_password_hash("demo123")
            await user.save()
            updated.append(uname)
    return {"updated": updated}