from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
from routers import users, students, faculty, portfolio, chatbot, events, certificates
from database import init_database, close_database
from models import Certificate, StudentUser
from schemas import CertificateCreate, CertificateResponse, CertificateLogin, CertificateSubmissionResponse, Token
from auth import create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES, verify_token
from file_utils import save_uploaded_file, get_file_url
from datetime import timedelta, datetime
import os

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_database()
    # Ensure upload directory exists
    os.makedirs("uploads", exist_ok=True)
    print("✅ MongoDB connected")
    yield
    # Shutdown
    await close_database()

app = FastAPI(
    title="TurboSmurfs API", 
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Broadened for local testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for serving uploaded files
app.mount("/files", StaticFiles(directory="uploads"), name="files")

# Include routers
app.include_router(users.router, prefix="/users", tags=["users"])
app.include_router(students.router, prefix="/students", tags=["students"])
app.include_router(faculty.router, prefix="/faculty", tags=["faculty"])
app.include_router(portfolio.router, prefix="/portfolio", tags=["portfolio"])
app.include_router(chatbot.router, prefix="/chatbot", tags=["chatbot"])
app.include_router(events.router, prefix="/events", tags=["events"])
app.include_router(certificates.router, prefix="/certificates", tags=["certificates"])

@app.get("/")
async def root():
    return {"message": "Welcome to TurboSmurfs API"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# JWT Authentication dependency
async def get_current_student_from_token(authorization: str = Depends(lambda: None)):
    """Extract and validate JWT token to get current student."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid authorization header",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    token = authorization.split(" ")[1]
    payload = verify_token(token)
    
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    student_name = payload.get("sub")
    if not student_name:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    return student_name

# New Skillfolio endpoints for MongoDB integration
@app.post("/submit-certificate", response_model=CertificateSubmissionResponse)
async def submit_certificate(
    event: str = Form(...),
    date: str = Form(...),
    issuer: str = Form(...),
    file: UploadFile = File(...),
    authorization: str = Depends(lambda: None)
):
    """Submit certificate with file upload. Requires JWT authentication."""
    # Get current student from JWT token
    student_name = await get_current_student_from_token(authorization)
    
    # Parse date
    try:
        parsed_date = datetime.fromisoformat(date.replace('Z', '+00:00'))
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid date format. Use ISO format."
        )
    
    # Check if certificate already exists for this student and event
    existing_cert = await Certificate.find_one(
        Certificate.student_name == student_name,
        Certificate.event == event
    )
    
    if existing_cert:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Certificate already exists for this student and event"
        )
    
    # Save uploaded file
    file_info = await save_uploaded_file(file, student_name)
    
    # Create new certificate
    certificate = Certificate(
        student_name=student_name,
        event=event,
        date=parsed_date,
        issuer=issuer,
        file_url=file_info["file_url"],
        file_name=file_info["file_name"],
        file_size=file_info["file_size"],
        file_type=file_info["file_type"]
    )
    
    await certificate.insert()
    
    print(f"✅ Certificate submitted for {student_name}: {event}")
    
    return CertificateSubmissionResponse(
        message="Certificate submitted successfully",
        certificate_id=str(certificate.id)
    )

@app.get("/certificates", response_model=list[CertificateResponse])
async def get_student_certificates(authorization: str = Depends(lambda: None)):
    """Fetch certificates for the current student. Requires JWT authentication."""
    # Get current student from JWT token
    student_name = await get_current_student_from_token(authorization)
    
    try:
        certificates = await Certificate.find(Certificate.student_name == student_name).to_list()
        print(f"Found {len(certificates)} certificates for {student_name}")
        
        # Convert each certificate to response format
        result = []
        for cert in certificates:
            try:
                cert_data = cert.model_dump()
                cert_data["id"] = str(cert_data["_id"])  # Convert ObjectId to string and rename to id
                del cert_data["_id"]  # Remove the original _id field
                # Convert file_url to accessible URL
                if cert_data.get("file_url"):
                    cert_data["file_url"] = get_file_url(cert_data["file_url"])
                response_cert = CertificateResponse(**cert_data)
                result.append(response_cert)
            except Exception as e:
                print(f"Error converting certificate {cert.id}: {e}")
                continue
        
        return result
    except Exception as e:
        print(f"Error in get_student_certificates: {e}")
        import traceback
        traceback.print_exc()
        raise

@app.get("/all-certificates", response_model=list[CertificateResponse])
async def get_all_certificates():
    """Fetch all certificates from the database (admin/debug endpoint)."""
    try:
        certificates = await Certificate.find_all().to_list()
        print(f"Found {len(certificates)} certificates")
        
        # Convert each certificate to response format
        result = []
        for cert in certificates:
            try:
                cert_data = cert.model_dump()
                cert_data["id"] = str(cert_data["_id"])  # Convert ObjectId to string and rename to id
                del cert_data["_id"]  # Remove the original _id field
                # Convert file_url to accessible URL
                if cert_data.get("file_url"):
                    cert_data["file_url"] = get_file_url(cert_data["file_url"])
                response_cert = CertificateResponse(**cert_data)
                result.append(response_cert)
            except Exception as e:
                print(f"Error converting certificate {cert.id}: {e}")
                continue
        
        return result
    except Exception as e:
        print(f"Error in get_all_certificates: {e}")
        import traceback
        traceback.print_exc()
        raise

@app.post("/login", response_model=Token)
async def certificate_login(login_data: CertificateLogin):
    """Login using student name authentication (student_name must exist in users collection)."""
    from fastapi import HTTPException, status
    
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