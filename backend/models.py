from beanie import Document, Indexed
from pydantic import Field, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime
from bson import ObjectId

class User(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    username: Indexed(str, unique=True)
    email: Indexed(EmailStr, unique=True)
    hashed_password: str
    role: str  # 'student' or 'faculty'
    full_name: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = True
    
    class Settings:
        name = "users"
        indexes = [
            "username",
            "email",
        ]

class StudentProfile(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    user_id: ObjectId
    student_id: Indexed(str, unique=True)
    major: Optional[str] = None
    year_of_study: Optional[str] = None
    gpa: Optional[str] = None
    university: Optional[str] = None
    bio: Optional[str] = None
    
    class Settings:
        name = "student_profiles"
        indexes = [
            "user_id",
            "student_id",
        ]

class FacultyProfile(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    user_id: ObjectId
    employee_id: Indexed(str, unique=True)
    department: Optional[str] = None
    position: Optional[str] = None
    university: Optional[str] = None
    
    class Settings:
        name = "faculty_profiles"
        indexes = [
            "user_id",
            "employee_id",
        ]

class StudentUser(Document):
    """Simple user model for student names that can login."""
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    student_name: Indexed(str, unique=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "student_users"
        indexes = [
            "student_name",
        ]

class Certificate(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    student_name: Indexed(str)
    event: str
    date: datetime
    issuer: str
    file_url: Optional[str] = None  # Path to uploaded file
    file_name: Optional[str] = None  # Original filename
    file_size: Optional[int] = None  # File size in bytes
    file_type: Optional[str] = None  # MIME type
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "certificates"
        indexes = [
            "student_name",
            "event",
            "date",
        ]