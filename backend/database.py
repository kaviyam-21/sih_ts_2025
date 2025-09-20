from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient
import os
import asyncio
from typing import Optional
from models import User, StudentProfile, FacultyProfile, Certificate, StudentUser

# MongoDB connection string
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DATABASE_NAME = os.getenv("DATABASE_NAME", "turbosmurfs")

# Global client variable
client: Optional[AsyncIOMotorClient] = None

class DatabaseNotInitializedError(Exception):
    """Raised when database is accessed before initialization."""
    pass

class DatabaseConnectionError(Exception):
    """Raised when database connection fails."""
    pass

async def init_database():
    """Initialize MongoDB connection and Beanie."""
    global client
    
    try:
        # Create MongoDB client
        client = AsyncIOMotorClient(MONGODB_URL)
        
        # Test the connection
        await client.admin.command('ping')
        print("✅ MongoDB connection established")
        
        # Initialize Beanie with the Document classes and a database
        await init_beanie(
            database=client[DATABASE_NAME], 
            document_models=[User, StudentProfile, FacultyProfile, Certificate, StudentUser]
        )
        print("✅ Beanie initialized successfully")
        
    except Exception as e:
        print(f"❌ Database initialization failed: {e}")
        if client:
            client.close()
            client = None
        raise DatabaseConnectionError(f"Failed to initialize database: {e}")

async def close_database():
    """Close MongoDB connection."""
    global client
    if client:
        try:
            client.close()
            print("✅ Database connection closed")
        except Exception as e:
            print(f"⚠️ Error closing database connection: {e}")
        finally:
            client = None

def get_database():
    """Get database instance."""
    global client
    if client is None:
        raise DatabaseNotInitializedError("Database not initialized. Call init_database() first.")
    return client[DATABASE_NAME]

async def is_database_connected() -> bool:
    """Check if database is connected and responsive."""
    global client
    if client is None:
        return False
    
    try:
        await client.admin.command('ping')
        return True
    except Exception:
        return False