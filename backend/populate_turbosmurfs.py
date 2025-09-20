#!/usr/bin/env python3
"""
Script to populate MongoDB with sample students and teachers data for TurboSmurfs
"""
import asyncio
import sys
import os

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import init_database
from models import User, StudentProfile, FacultyProfile
from auth import get_password_hash

async def create_turbosmurfs_data():
    """Create sample students and teachers data for TurboSmurfs."""
    
    print("🚀 Initializing TurboSmurfs database connection...")
    await init_database()
    
    print("📚 Creating sample students for TurboSmurfs...")
    
    # Sample Students for TurboSmurfs
    students_data = [
        {
            "username": "alex_smith",
            "email": "alex.smith@turbosmurfs.edu",
            "full_name": "Alex Smith",
            "student_id": "TS001",
            "major": "Computer Science",
            "year_of_study": "2nd Year",
            "gpa": "3.9",
            "university": "TurboSmurfs University",
            "bio": "Passionate about game development and AI"
        },
        {
            "username": "sarah_johnson",
            "email": "sarah.johnson@turbosmurfs.edu", 
            "full_name": "Sarah Johnson",
            "student_id": "TS002",
            "major": "Software Engineering",
            "year_of_study": "3rd Year",
            "gpa": "3.8",
            "university": "TurboSmurfs University",
            "bio": "Interested in mobile app development and UX design"
        },
        {
            "username": "mike_chen",
            "email": "mike.chen@turbosmurfs.edu",
            "full_name": "Mike Chen", 
            "student_id": "TS003",
            "major": "Data Science",
            "year_of_study": "1st Year",
            "gpa": "3.7",
            "university": "TurboSmurfs University",
            "bio": "Machine learning enthusiast and data visualization expert"
        },
        {
            "username": "emma_wilson",
            "email": "emma.wilson@turbosmurfs.edu",
            "full_name": "Emma Wilson",
            "student_id": "TS004",
            "major": "Cybersecurity",
            "year_of_study": "4th Year",
            "gpa": "3.9",
            "university": "TurboSmurfs University",
            "bio": "Security researcher and ethical hacker"
        }
    ]
    
    # Sample Teachers for TurboSmurfs
    teachers_data = [
        {
            "username": "prof_robert_brown",
            "email": "robert.brown@turbosmurfs.edu",
            "full_name": "Prof. Robert Brown",
            "employee_id": "TSF001",
            "department": "Computer Science",
            "position": "Professor",
            "university": "TurboSmurfs University"
        },
        {
            "username": "dr_lisa_davis",
            "email": "lisa.davis@turbosmurfs.edu", 
            "full_name": "Dr. Lisa Davis",
            "employee_id": "TSF002",
            "department": "Software Engineering",
            "position": "Associate Professor",
            "university": "TurboSmurfs University"
        },
        {
            "username": "prof_james_miller",
            "email": "james.miller@turbosmurfs.edu",
            "full_name": "Prof. James Miller",
            "employee_id": "TSF003", 
            "department": "Data Science",
            "position": "Assistant Professor",
            "university": "TurboSmurfs University"
        },
        {
            "username": "dr_anna_taylor",
            "email": "anna.taylor@turbosmurfs.edu",
            "full_name": "Dr. Anna Taylor",
            "employee_id": "TSF004",
            "department": "Cybersecurity",
            "position": "Professor",
            "university": "TurboSmurfs University"
        }
    ]
    
    created_students = []
    created_teachers = []
    
    # Create Students
    for student_data in students_data:
        # Check if user already exists
        existing_user = await User.find_one(User.username == student_data["username"])
        if existing_user:
            print(f"⚠️  Student {student_data['username']} already exists, skipping...")
            continue
            
        # Create user
        user = User(
            username=student_data["username"],
            email=student_data["email"],
            hashed_password=get_password_hash("turbosmurfs123"),
            role="student",
            full_name=student_data["full_name"]
        )
        await user.insert()
        
        # Create student profile
        student_profile = StudentProfile(
            user_id=user.id,
            student_id=student_data["student_id"],
            major=student_data["major"],
            year_of_study=student_data["year_of_study"],
            gpa=student_data["gpa"],
            university=student_data["university"],
            bio=student_data["bio"]
        )
        await student_profile.insert()
        
        created_students.append(student_data["username"])
        print(f"✅ Created student: {student_data['full_name']} ({student_data['student_id']})")
    
    # Create Teachers
    for teacher_data in teachers_data:
        # Check if user already exists
        existing_user = await User.find_one(User.username == teacher_data["username"])
        if existing_user:
            print(f"⚠️  Teacher {teacher_data['username']} already exists, skipping...")
            continue
            
        # Create user
        user = User(
            username=teacher_data["username"],
            email=teacher_data["email"],
            hashed_password=get_password_hash("turbosmurfs123"),
            role="faculty",
            full_name=teacher_data["full_name"]
        )
        await user.insert()
        
        # Create faculty profile
        faculty_profile = FacultyProfile(
            user_id=user.id,
            employee_id=teacher_data["employee_id"],
            department=teacher_data["department"],
            position=teacher_data["position"],
            university=teacher_data["university"]
        )
        await faculty_profile.insert()
        
        created_teachers.append(teacher_data["username"])
        print(f"✅ Created teacher: {teacher_data['full_name']} ({teacher_data['employee_id']})")
    
    print("\n🎉 TurboSmurfs database population complete!")
    print(f"📊 Created {len(created_students)} students and {len(created_teachers)} teachers")
    print("\n📋 Login credentials:")
    print("Students: username/password")
    for student in created_students:
        print(f"  - {student} / turbosmurfs123")
    print("\nTeachers: username/password") 
    for teacher in created_teachers:
        print(f"  - {teacher} / turbosmurfs123")
    
    print("\n🔍 Check your MongoDB to see the 'turbosmurfs' database with:")
    print("  - users collection (all users)")
    print("  - student_profiles collection (student data)")
    print("  - faculty_profiles collection (teacher data)")

if __name__ == "__main__":
    asyncio.run(create_turbosmurfs_data())
