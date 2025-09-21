#!/usr/bin/env python3
"""
Script to populate MongoDB with sample certificates for testing
"""
import asyncio
import sys
import os
from datetime import datetime

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import init_database
from models import Certificate

async def create_sample_certificates():
    """Create sample certificates for testing."""
    
    print("🚀 Initializing TurboSmurfs database connection...")
    await init_database()
    
    print("📜 Creating sample certificates...")
    
    # Sample certificates
    certificates_data = [
        {
            "student_name": "Aakash S",
            "event": "Python Programming Workshop",
            "date": datetime(2024, 1, 15),
            "issuer": "Tech Academy",
            "pdf_filename": "john_doe_python_workshop.pdf"
        },
        {
            "student_name": "Jane Smith",
            "event": "Machine Learning Bootcamp",
            "date": datetime(2024, 2, 20),
            "issuer": "AI Institute",
            "pdf_filename": "jane_smith_ml_bootcamp.pdf"
        },
        {
            "student_name": "Mike Johnson",
            "event": "Web Development Course",
            "date": datetime(2024, 3, 10),
            "issuer": "Code Academy",
            "pdf_filename": "mike_johnson_web_dev.pdf"
        },
        {
            "student_name": "Sarah Wilson",
            "event": "Data Science Certification",
            "date": datetime(2024, 4, 5),
            "issuer": "Data Institute",
            "pdf_filename": "sarah_wilson_data_science.pdf"
        },
        {
            "student_name": "Alex Brown",
            "event": "Cybersecurity Training",
            "date": datetime(2024, 5, 12),
            "issuer": "Security Academy",
            "pdf_filename": "alex_brown_cybersecurity.pdf"
        }
    ]
    
    created_certificates = []
    
    # Create certificates
    for cert_data in certificates_data:
        # Check if certificate already exists
        existing_cert = await Certificate.find_one(
            Certificate.student_name == cert_data["student_name"],
            Certificate.event == cert_data["event"]
        )
        
        if existing_cert:
            print(f"⚠️  Certificate for {cert_data['student_name']} - {cert_data['event']} already exists, skipping...")
            continue
            
        # Create certificate
        certificate = Certificate(
            student_name=cert_data["student_name"],
            event=cert_data["event"],
            date=cert_data["date"],
            issuer=cert_data["issuer"],
            pdf_filename=cert_data["pdf_filename"]
        )
        
        await certificate.insert()
        created_certificates.append(cert_data["student_name"])
        print(f"✅ Created certificate: {cert_data['student_name']} - {cert_data['event']}")
    
    print(f"\n🎉 Certificate population complete!")
    print(f"📊 Created {len(created_certificates)} certificates")
    print("\n📋 Available student names for login:")
    for student in created_certificates:
        print(f"  - {student}")
    
    print("\n🔍 Check your MongoDB to see the 'turbosmurfs' database with:")
    print("  - certificates collection (certificate data)")
    print("\n🧪 Test login with any of the student names above!")

if __name__ == "__main__":
    asyncio.run(create_sample_certificates())
