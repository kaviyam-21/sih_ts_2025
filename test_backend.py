#!/usr/bin/env python3
"""
Simple test script to verify the backend API is working correctly.
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_health():
    """Test the health endpoint."""
    try:
        response = requests.get(f"{BASE_URL}/health")
        print(f"✅ Health check: {response.status_code} - {response.json()}")
        return True
    except Exception as e:
        print(f"❌ Health check failed: {e}")
        return False

def test_login():
    """Test the login endpoint."""
    try:
        login_data = {"student_name": "Aakash S"}
        response = requests.post(f"{BASE_URL}/login", json=login_data)
        print(f"✅ Login test: {response.status_code}")
        if response.status_code == 200:
            token_data = response.json()
            print(f"   Token received: {token_data['access_token'][:20]}...")
            return token_data['access_token']
        else:
            print(f"   Error: {response.text}")
            return None
    except Exception as e:
        print(f"❌ Login test failed: {e}")
        return None

def test_certificates(token):
    """Test the certificates endpoint with JWT."""
    try:
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(f"{BASE_URL}/certificates", headers=headers)
        print(f"✅ Certificates test: {response.status_code}")
        if response.status_code == 200:
            certificates = response.json()
            print(f"   Found {len(certificates)} certificates")
            for cert in certificates:
                print(f"   - {cert['event']} by {cert['issuer']}")
        else:
            print(f"   Error: {response.text}")
    except Exception as e:
        print(f"❌ Certificates test failed: {e}")

def test_all_certificates():
    """Test the all-certificates endpoint (no auth required)."""
    try:
        response = requests.get(f"{BASE_URL}/all-certificates")
        print(f"✅ All certificates test: {response.status_code}")
        if response.status_code == 200:
            certificates = response.json()
            print(f"   Found {len(certificates)} total certificates")
        else:
            print(f"   Error: {response.text}")
    except Exception as e:
        print(f"❌ All certificates test failed: {e}")

def main():
    print("🧪 Testing Skillfolio Backend API")
    print("=" * 40)
    
    # Test health endpoint
    if not test_health():
        print("❌ Backend is not running. Please start the server first.")
        return
    
    print()
    
    # Test login
    token = test_login()
    if not token:
        print("❌ Login failed. Make sure test users are populated.")
        return
    
    print()
    
    # Test authenticated endpoints
    test_certificates(token)
    print()
    test_all_certificates()
    
    print("\n🎉 Backend tests completed!")

if __name__ == "__main__":
    main()
