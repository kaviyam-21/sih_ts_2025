from pydantic import BaseModel, EmailStr, Field, ConfigDict
from typing import Optional
from datetime import datetime
from bson import ObjectId

# User schemas
class UserBase(BaseModel):
    username: str
    email: EmailStr
    full_name: Optional[str] = None

class UserCreate(UserBase):
    password: str
    role: str  # 'student' or 'faculty'

class UserLogin(BaseModel):
    username: str
    password: str

class UserResponse(UserBase):
    model_config = ConfigDict(arbitrary_types_allowed=True, from_attributes=True, populate_by_name=True)
    
    id: ObjectId = Field(alias="_id")
    role: str
    is_active: bool
    created_at: datetime

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# Student Profile schemas
class StudentProfileBase(BaseModel):
    student_id: Optional[str] = None
    major: Optional[str] = None
    year_of_study: Optional[str] = None
    gpa: Optional[str] = None
    university: Optional[str] = None
    bio: Optional[str] = None

class StudentProfileCreate(StudentProfileBase):
    pass

class StudentProfileResponse(StudentProfileBase):
    model_config = ConfigDict(arbitrary_types_allowed=True, from_attributes=True, populate_by_name=True)
    
    id: ObjectId = Field(alias="_id")
    user_id: ObjectId

# Faculty Profile schemas
class FacultyProfileBase(BaseModel):
    employee_id: Optional[str] = None
    department: Optional[str] = None
    position: Optional[str] = None
    university: Optional[str] = None

class FacultyProfileCreate(FacultyProfileBase):
    pass

class FacultyProfileResponse(FacultyProfileBase):
    model_config = ConfigDict(arbitrary_types_allowed=True, from_attributes=True, populate_by_name=True)
    
    id: ObjectId = Field(alias="_id")
    user_id: ObjectId

# Complete User with Profile
class UserWithProfile(UserResponse):
    student_profile: Optional[StudentProfileResponse] = None
    faculty_profile: Optional[FacultyProfileResponse] = None

# Certificate schemas
class CertificateBase(BaseModel):
    student_name: str
    event: str
    date: datetime
    issuer: str

class CertificateCreate(CertificateBase):
    pass  # File will be handled separately in multipart form

class CertificateResponse(CertificateBase):
    model_config = ConfigDict(arbitrary_types_allowed=True, from_attributes=True, populate_by_name=True)
    
    id: str = Field(alias="_id")
    file_url: Optional[str] = None
    file_name: Optional[str] = None
    file_size: Optional[int] = None
    file_type: Optional[str] = None
    created_at: datetime
    updated_at: datetime

# Certificate login schema
class CertificateLogin(BaseModel):
    student_name: str

# Certificate submission response
class CertificateSubmissionResponse(BaseModel):
    message: str
    certificate_id: str