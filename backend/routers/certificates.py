from datetime import datetime
from fastapi import APIRouter, HTTPException, status
from models import Certificate, StudentUser
from schemas import (
    CertificateCreate, 
    CertificateResponse, 
    CertificateLogin,
    CertificateSubmissionResponse,
    Token
)
from auth import (
    authenticate_certificate_user, 
    create_access_token, 
    ACCESS_TOKEN_EXPIRE_MINUTES
)
from datetime import timedelta

router = APIRouter()

@router.post("/submit-certificate", response_model=CertificateSubmissionResponse)
async def submit_certificate(certificate_data: CertificateCreate):
    """Submit certificate data and store it in the database."""
    
    # Check if certificate already exists for this student and event
    existing_cert = await Certificate.find_one(
        Certificate.student_name == certificate_data.student_name,
        Certificate.event == certificate_data.event
    )
    
    if existing_cert:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Certificate already exists for this student and event"
        )
    
    # Create new certificate
    certificate = Certificate(
        student_name=certificate_data.student_name,
        event=certificate_data.event,
        date=certificate_data.date,
        issuer=certificate_data.issuer,
        pdf_filename=certificate_data.pdf_filename,
        pdf_data=certificate_data.pdf_data
    )
    
    await certificate.insert()
    
    # Add student_name to users collection if not already present
    existing_user = await StudentUser.find_one(
        StudentUser.student_name == certificate_data.student_name
    )
    
    if not existing_user:
        student_user = StudentUser(student_name=certificate_data.student_name)
        await student_user.insert()
    
    return CertificateSubmissionResponse(
        message="Certificate submitted successfully",
        certificate_id=str(certificate.id)
    )

@router.post("/login", response_model=Token)
async def certificate_login(login_data: CertificateLogin):
    """Login using student name authentication (student_name must exist in users collection)."""
    
    # Check if student_name exists in users collection
    user = await StudentUser.find_one(
        StudentUser.student_name == login_data.student_name
    )
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not authorized - student name not found in users",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create JWT token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": login_data.student_name, "type": "certificate", "role": "student"}, 
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/certificates", response_model=list[CertificateResponse])
async def get_all_certificates():
    """Fetch all certificates from the database for verification."""
    certificates = await Certificate.find_all().to_list()
    return certificates

@router.get("/certificates/{student_name}", response_model=list[CertificateResponse])
async def get_student_certificates(student_name: str):
    """Fetch all certificates for a specific student."""
    certificates = await Certificate.find(Certificate.student_name == student_name).to_list()
    
    if not certificates:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"No certificates found for student: {student_name}"
        )
    
    return certificates
