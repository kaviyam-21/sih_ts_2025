from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from models import User, Certificate
import os
from dotenv import load_dotenv

# Load environment variables (with error handling)
try:
    load_dotenv()
except:
    pass  # Continue without .env file

# Configuration from environment variables
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-super-secret-jwt-key-change-in-production-12345")
ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))

# Password hashing: verify both pbkdf2_sha256 and bcrypt; prefer pbkdf2_sha256 for new hashes
pwd_context = CryptContext(schemes=["pbkdf2_sha256", "bcrypt"], deprecated="auto")

# Bearer token scheme
security = HTTPBearer()

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plain password against its hash."""
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password: str) -> str:
    """Hash a password (uses pbkdf2_sha256 by default)."""
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """Create a JWT access token."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(token: str) -> Optional[dict]:
    """Verify and decode a JWT token."""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            return None
        return payload
    except JWTError:
        return None

async def get_user_by_username(username: str) -> Optional[User]:
    """Get user by username from database."""
    return await User.find_one(User.username == username)

async def get_user_by_email(email: str) -> Optional[User]:
    """Get user by email from database."""
    return await User.find_one(User.email == email)

async def get_user_by_identifier(identifier: str) -> Optional[User]:
    """Get user by either username or email based on the identifier."""
    if "@" in identifier:
        return await get_user_by_email(identifier)
    return await get_user_by_username(identifier)

async def authenticate_user(identifier: str, password: str) -> Optional[User]:
    """Authenticate user with username or email and password."""
    user = await get_user_by_identifier(identifier)
    if not user:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user

async def authenticate_certificate_user(student_name: str) -> Optional[Certificate]:
    """Authenticate user based on certificate (student_name must exist in certificates collection)."""
    certificate = await Certificate.find_one(Certificate.student_name == student_name)
    return certificate

async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> User:
    """Get current user from JWT token."""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    token = credentials.credentials
    payload = verify_token(token)
    
    if payload is None:
        raise credentials_exception
    
    username: str = payload.get("sub")
    if username is None:
        raise credentials_exception
    
    user = await get_user_by_username(username)
    if user is None:
        raise credentials_exception
    
    return user

async def get_current_student(current_user: User = Depends(get_current_user)) -> User:
    """Get current user and verify they are a student."""
    if current_user.role != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Student role required."
        )
    return current_user

async def get_current_faculty(current_user: User = Depends(get_current_user)) -> User:
    """Get current user and verify they are faculty."""
    if current_user.role != "faculty":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied. Faculty role required."
        )
    return current_user