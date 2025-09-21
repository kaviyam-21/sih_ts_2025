#!/usr/bin/env python3
"""
Script to populate test users in the MongoDB database for Skillfolio testing.
Run this script to add some test students that can login.
"""

import asyncio
import os
from datetime import datetime
from dotenv import load_dotenv
from database import init_database, close_database
from models import StudentUser, Certificate

# Load environment variables
load_dotenv()

async def populate_test_data():
    """Populate the database with test users and certificates."""
    try:
        # Initialize database connection
        await init_database()
        print("✅ Database connected")
        
        # Test users to add
        test_users = [
            "Aakash S",
            "Jane Smith", 
            "Alice Johnson",
            "Bob Wilson",
            "Carol Brown"
        ]
        
        # Add test users
        for user_name in test_users:
            existing_user = await StudentUser.find_one(StudentUser.student_name == user_name)
            if not existing_user:
                student_user = StudentUser(student_name=user_name)
                await student_user.insert()
                print(f"✅ Added user: {user_name}")
            else:
                print(f"⚠️ User already exists: {user_name}")
        
        # Add some sample certificates
        sample_certificates = [
            {
                "student_name": "Aakash S",
                "event": "Python Programming Workshop",
                "date": datetime(2024, 1, 15),
                "issuer": "Tech Academy",
                "file_name": "python_cert.pdf",
                "file_size": 1024000,
                "file_type": "application/pdf"
            },
            {
                "student_name": "Jane Smith",
                "event": "Web Development Bootcamp",
                "date": datetime(2024, 2, 20),
                "issuer": "Code Institute",
                "file_name": "webdev_cert.pdf",
                "file_size": 2048000,
                "file_type": "application/pdf"
            },
            {
                "student_name": "Alice Johnson",
                "event": "Data Science Fundamentals",
                "date": datetime(2024, 3, 10),
                "issuer": "Data University",
                "file_name": "datascience_cert.pdf",
                "file_size": 1536000,
                "file_type": "application/pdf"
            }
        ]
        
        # Add sample certificates
        for cert_data in sample_certificates:
            existing_cert = await Certificate.find_one(
                Certificate.student_name == cert_data["student_name"],
                Certificate.event == cert_data["event"]
            )
            if not existing_cert:
                certificate = Certificate(**cert_data)
                await certificate.insert()
                print(f"✅ Added certificate: {cert_data['event']} for {cert_data['student_name']}")
            else:
                print(f"⚠️ Certificate already exists: {cert_data['event']} for {cert_data['student_name']}")
        
        print("\n🎉 Test data population completed!")
        print("\nTest users you can login with:")
        for user in test_users:
            print(f"  - {user}")
        
    except Exception as e:
        print(f"❌ Error populating test data: {e}")
        import traceback
        traceback.print_exc()
    finally:
        await close_database()

if __name__ == "__main__":
    asyncio.run(populate_test_data())
