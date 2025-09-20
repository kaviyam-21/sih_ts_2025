import os
import aiofiles
import uuid
from typing import Optional
from fastapi import UploadFile, HTTPException, status
from datetime import datetime

# Configuration
UPLOAD_DIR = "uploads"
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
ALLOWED_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png"}
ALLOWED_MIME_TYPES = {
    "application/pdf",
    "image/jpeg", 
    "image/jpg",
    "image/png"
}

def ensure_upload_dir():
    """Ensure upload directory exists."""
    if not os.path.exists(UPLOAD_DIR):
        os.makedirs(UPLOAD_DIR)
        print(f"✅ Created upload directory: {UPLOAD_DIR}")

def validate_file(file: UploadFile) -> None:
    """Validate uploaded file."""
    # Check file size
    if hasattr(file, 'size') and file.size and file.size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"File too large. Maximum size is {MAX_FILE_SIZE // (1024*1024)}MB"
        )
    
    # Check file extension
    if file.filename:
        file_ext = os.path.splitext(file.filename)[1].lower()
        if file_ext not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid file type. Allowed types: {', '.join(ALLOWED_EXTENSIONS)}"
            )
    
    # Check MIME type
    if file.content_type and file.content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid file type. Allowed MIME types: {', '.join(ALLOWED_MIME_TYPES)}"
        )

async def save_uploaded_file(file: UploadFile, student_name: str) -> dict:
    """Save uploaded file and return file information."""
    ensure_upload_dir()
    validate_file(file)
    
    # Generate unique filename
    file_ext = os.path.splitext(file.filename)[1].lower()
    unique_filename = f"{student_name}_{uuid.uuid4().hex}{file_ext}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)
    
    try:
        # Save file
        async with aiofiles.open(file_path, 'wb') as f:
            content = await file.read()
            await f.write(content)
        
        # Get file info
        file_size = len(content)
        file_type = file.content_type or "application/octet-stream"
        
        print(f"✅ File saved: {file_path} ({file_size} bytes)")
        
        return {
            "file_url": file_path,
            "file_name": file.filename,
            "file_size": file_size,
            "file_type": file_type
        }
        
    except Exception as e:
        # Clean up file if it was partially written
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save file: {str(e)}"
        )

def get_file_url(file_path: str) -> str:
    """Convert file path to accessible URL."""
    return f"/files/{os.path.basename(file_path)}"
