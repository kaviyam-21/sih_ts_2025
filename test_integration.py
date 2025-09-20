#!/usr/bin/env python3
"""
Test script to verify the integration between frontend and backend
"""

import requests
import json

def test_api_endpoints():
    """Test the main API endpoints"""
    base_url = "http://localhost:8000"
    
    print("🧪 Testing API Integration...")
    
    # Test health endpoint
    try:
        response = requests.get(f"{base_url}/health")
        if response.status_code == 200:
            print("✅ Health endpoint working")
        else:
            print(f"❌ Health endpoint failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Health endpoint error: {e}")
    
    # Test all certificates endpoint
    try:
        response = requests.get(f"{base_url}/all-certificates")
        if response.status_code == 200:
            certificates = response.json()
            print(f"✅ All certificates endpoint working - found {len(certificates)} certificates")
            if certificates:
                print(f"   Sample certificate: {certificates[0]['event']} by {certificates[0]['student_name']}")
        else:
            print(f"❌ All certificates endpoint failed: {response.status_code}")
    except Exception as e:
        print(f"❌ All certificates endpoint error: {e}")
    
    # Test demo user login
    try:
        login_data = {"username": "faculty1", "password": "demo123"}
        response = requests.post(f"{base_url}/users/login", json=login_data)
        if response.status_code == 200:
            token_data = response.json()
            print("✅ Faculty login working")
            
            # Test authenticated endpoint
            headers = {"Authorization": f"Bearer {token_data['access_token']}"}
            response = requests.get(f"{base_url}/users/me", headers=headers)
            if response.status_code == 200:
                user_data = response.json()
                print(f"✅ User info endpoint working - user: {user_data['username']}")
            else:
                print(f"❌ User info endpoint failed: {response.status_code}")
        else:
            print(f"❌ Faculty login failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Faculty login error: {e}")
    
    # Test student login
    try:
        login_data = {"username": "student1", "password": "demo123"}
        response = requests.post(f"{base_url}/users/login", json=login_data)
        if response.status_code == 200:
            token_data = response.json()
            print("✅ Student login working")
        else:
            print(f"❌ Student login failed: {response.status_code}")
    except Exception as e:
        print(f"❌ Student login error: {e}")
    
    print("\n🎉 Integration test completed!")

if __name__ == "__main__":
    test_api_endpoints()
