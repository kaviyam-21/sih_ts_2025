from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from routers import users, students, faculty, portfolio, chatbot, events, certificates
from database import init_database, close_database
from models import Certificate, StudentUser
from schemas import CertificateCreate, CertificateResponse, CertificateLogin, CertificateSubmissionResponse, Token
from auth import create_access_token, ACCESS_TOKEN_EXPIRE_MINUTES
from datetime import timedelta

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await init_database()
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

# New Skillfolio endpoints for MongoDB integration
@app.post("/submit-certificate", response_model=CertificateSubmissionResponse)
async def submit_certificate(certificate_data: CertificateCreate):
    """Submit certificate data and store it in the database."""
    from fastapi import HTTPException, status
    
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
        print(f"✅ Added {certificate_data.student_name} to users collection")
    
    return CertificateSubmissionResponse(
        message="Certificate submitted successfully",
        certificate_id=str(certificate.id)
    )

@app.get("/certificates", response_model=list[CertificateResponse])
async def get_all_certificates():
    """Fetch all certificates from the database."""
    try:
        certificates = await Certificate.find_all().to_list()
        print(f"Found {len(certificates)} certificates")
        
        # Convert each certificate to response format
        result = []
        for cert in certificates:
            try:
                cert_data = cert.model_dump()
                cert_data["_id"] = str(cert_data["_id"])  # Convert ObjectId to string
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