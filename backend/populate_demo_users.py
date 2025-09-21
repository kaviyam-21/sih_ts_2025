#!/usr/bin/env python3
"""
Script to populate demo users in the MongoDB database for testing.
This creates both regular users (for login) and student users (for certificates).
"""

import asyncio
import os
from datetime import datetime
from dotenv import load_dotenv
from database import init_database, close_database
from models import User, StudentUser, Certificate, StudentProfile, FacultyProfile
from auth import get_password_hash

# Load environment variables
load_dotenv()

async def populate_demo_data():
    """Populate the database with demo users and certificates."""
    try:
        # Initialize database connection
        await init_database()
        print("✅ Database connected")
        
        # Demo users for regular login
        demo_users = [
            {
                "username": "student1",
                "email": "student1@university.edu",
                "password": "demo123",
                "role": "student",
                "full_name": "Aakash S"
            },
            {
                "username": "faculty1", 
                "email": "faculty1@university.edu",
                "password": "demo123",
                "role": "faculty",
                "full_name": "Dr. Taylor Smith"
            }
        ]
        
        # Add demo users
        for user_data in demo_users:
            existing_user = await User.find_one(User.username == user_data["username"])
            if not existing_user:
                hashed_password = get_password_hash(user_data["password"])
                user = User(
                    username=user_data["username"],
                    email=user_data["email"],
                    hashed_password=hashed_password,
                    role=user_data["role"],
                    full_name=user_data["full_name"],
                    is_active=True
                )
                await user.insert()
                
                # Create profile based on role
                if user_data["role"] == "student":
                    student_profile = StudentProfile(
                        user_id=user.id,
                        student_id="CS2021001",
                        major="Computer Science",
                        year_of_study="3rd Year",
                        gpa="8.7",
                        university="Demo University",
                        bio="Aspiring software engineer."
                    )
                    await student_profile.insert()
                elif user_data["role"] == "faculty":
                    faculty_profile = FacultyProfile(
                        user_id=user.id,
                        employee_id="EMP1023",
                        department="CSE",
                        position="Associate Professor",
                        university="Demo University"
                    )
                    await faculty_profile.insert()
                
                print(f"✅ Added user: {user_data['username']} ({user_data['role']})")
            else:
                print(f"⚠️ User already exists: {user_data['username']}")
        
        # Add student users for certificate-based login
        student_names = [
            "Aakash S",
            "Jane Smith", 
            "Alice Johnson",
            "Bob Wilson",
            "Carol Brown"
        ]
        
        for student_name in student_names:
            existing_student = await StudentUser.find_one(StudentUser.student_name == student_name)
            if not existing_student:
                student_user = StudentUser(student_name=student_name)
                await student_user.insert()
                print(f"✅ Added student user: {student_name}")
            else:
                print(f"⚠️ Student user already exists: {student_name}")
        
        # Add some sample certificates
        sample_certificates = [
            {
                "student_name": "Aakash S",
                "event": "Python Programming Workshop",
                "date": datetime(2024, 1, 15),
                "issuer": "Tech Academy",
                "file_name": "python_cert.pdf",
                "file_size": 1024000,
                "file_type": "application/pdf",
                "file_url": "/files/python_cert.pdf"
            },
            {
                "student_name": "Jane Smith",
                "event": "Web Development Bootcamp",
                "date": datetime(2024, 2, 20),
                "issuer": "Code Institute",
                "file_name": "webdev_cert.pdf",
                "file_size": 2048000,
                "file_type": "application/pdf",
                "file_url": "/files/webdev_cert.pdf"
            },
            {
                "student_name": "Alice Johnson",
                "event": "Data Science Fundamentals",
                "date": datetime(2024, 3, 10),
                "issuer": "Data University",
                "file_name": "datascience_cert.pdf",
                "file_size": 1536000,
                "file_type": "application/pdf",
                "file_url": "/files/datascience_cert.pdf"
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
        
        print("\n🎉 Demo data population completed!")
        print("\nDemo login credentials:")
        print("  Students:")
        print("    - Username: student1, Password: demo123")
        print("  Faculty:")
        print("    - Username: faculty1, Password: demo123")
        print("\nCertificate-based login (student names):")
        for name in student_names:
            print(f"    - {name}")
        
    except Exception as e:
        print(f"❌ Error populating demo data: {e}")
        import traceback
        traceback.print_exc()
    finally:
        await close_database()

if __name__ == "__main__":
    asyncio.run(populate_demo_data())
