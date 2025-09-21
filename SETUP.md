# Skillfolio - Full-Stack MongoDB Integration Setup

This guide will help you set up the complete Skillfolio application with MongoDB integration, JWT authentication, and file uploads.

## 🚀 Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- MongoDB (local or cloud)
- Git

### 1. Backend Setup

```bash
# Navigate to backend directory
cd turbosmurfs/backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp env_example.txt .env

# Edit .env file with your MongoDB connection
# MONGODB_URL=mongodb://localhost:27017
# DATABASE_NAME=turbosmurfs
# JWT_SECRET_KEY=your-super-secret-jwt-key-change-in-production-12345
```

### 2. Frontend Setup

```bash
# Navigate to project root
cd turbosmurfs

# Install dependencies
npm install

# Start development server
npm run dev
```

### 3. Database Setup

```bash
# Make sure MongoDB is running
# Then populate test data
cd backend
python populate_test_users.py
```

### 4. Start Backend Server

```bash
# In backend directory with venv activated
python run_server.py
# or
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## 🧪 Testing

### Test Backend API
```bash
# Run the test script
python test_backend.py
```

### Test Complete Flow
1. **Login**: Use any of these test users:
   - Aakash S
   - Jane Smith
   - Alice Johnson
   - Bob Wilson
   - Carol Brown

2. **Upload Certificate**: 
   - Go to Certificate Submission page
   - Upload a PDF/JPG/PNG file
   - Fill in event details
   - Submit

3. **View Dashboard**: 
   - Check your certificates appear
   - Click "View Certificate" links to see uploaded files

## 📁 Project Structure

```
turbosmurfs/
├── backend/
│   ├── main.py                 # FastAPI app with JWT auth & file upload
│   ├── models.py               # MongoDB models (Beanie)
│   ├── schemas.py              # Pydantic schemas
│   ├── auth.py                 # JWT authentication
│   ├── database.py             # MongoDB connection
│   ├── file_utils.py           # File upload utilities
│   ├── populate_test_users.py  # Test data population
│   └── requirements.txt        # Python dependencies
├── src/
│   ├── components/
│   │   ├── Login.tsx           # JWT-based login
│   │   ├── CertificateSubmission.tsx  # File upload form
│   │   └── StudentDashboard.tsx       # Real-time certificates
│   ├── services/
│   │   └── api.ts              # API client with JWT
│   └── hooks/
│       └── useAuth.tsx         # Authentication hook
└── test_backend.py             # Backend testing script
```

## 🔧 API Endpoints

### Authentication
- `POST /login` - Login with student name (returns JWT)
- `GET /certificates` - Get student's certificates (requires JWT)
- `GET /all-certificates` - Get all certificates (admin/debug)

### File Upload
- `POST /submit-certificate` - Upload certificate with file (requires JWT)
  - Form data: `event`, `date`, `issuer`, `file`
  - Returns: certificate ID and success message

### File Serving
- `GET /files/{filename}` - Serve uploaded files

## 🗄️ Database Schema

### Collections

#### `student_users`
```json
{
  "_id": "ObjectId",
  "student_name": "string (unique)",
  "created_at": "datetime"
}
```

#### `certificates`
```json
{
  "_id": "ObjectId",
  "student_name": "string",
  "event": "string",
  "date": "datetime",
  "issuer": "string",
  "file_url": "string (path to file)",
  "file_name": "string (original filename)",
  "file_size": "number (bytes)",
  "file_type": "string (MIME type)",
  "created_at": "datetime",
  "updated_at": "datetime"
}
```

## 🔐 Security Features

- **JWT Authentication**: Secure token-based auth
- **File Validation**: Type and size validation
- **CORS Configuration**: Proper cross-origin setup
- **Input Sanitization**: Pydantic model validation

## 📝 File Upload Details

- **Supported Formats**: PDF, JPG, PNG
- **Max Size**: 10MB
- **Storage**: Local `uploads/` directory
- **Access**: Files served via `/files/{filename}` endpoint

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**
   - Check if MongoDB is running
   - Verify connection string in `.env`
   - Check firewall settings

2. **JWT Token Invalid**
   - Check JWT_SECRET_KEY in `.env`
   - Verify token expiration (30 minutes default)

3. **File Upload Failed**
   - Check file size (max 10MB)
   - Verify file type (PDF, JPG, PNG only)
   - Ensure `uploads/` directory exists

4. **CORS Errors**
   - Backend CORS is configured for all origins
   - Check if backend is running on port 8000

### Logs
- Backend logs show MongoDB connection status
- File upload logs show file details
- JWT authentication logs show token validation

## 🎯 Success Criteria

✅ **Student Login**: Students can login using names from `student_users` collection  
✅ **File Upload**: Students can upload certificate files (PDF/JPG/PNG)  
✅ **Database Storage**: Certificates and file metadata stored in MongoDB  
✅ **Real-time Dashboard**: Dashboard shows certificates from database  
✅ **File Access**: Uploaded files accessible via direct links  
✅ **JWT Security**: All endpoints properly authenticated  

## 🚀 Production Deployment

For production deployment:

1. **Environment Variables**:
   - Use strong JWT_SECRET_KEY
   - Set proper MONGODB_URL
   - Configure CORS origins

2. **File Storage**:
   - Consider cloud storage (AWS S3, etc.)
   - Implement file cleanup policies
   - Add CDN for file serving

3. **Security**:
   - Enable HTTPS
   - Implement rate limiting
   - Add input validation
   - Use environment-specific configs

4. **Monitoring**:
   - Add logging
   - Implement health checks
   - Monitor file upload success rates
