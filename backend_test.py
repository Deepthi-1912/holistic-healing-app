#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime, timedelta
import uuid

class HomeopathyAPITester:
    def __init__(self, base_url="https://patient-portal-app-2.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.patient_token = None
        self.doctor_token = None
        self.patient_user = None
        self.doctor_user = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            status = "✅ PASS"
        else:
            status = "❌ FAIL"
        
        result = f"{status} - {name}"
        if details:
            result += f" | {details}"
        
        print(result)
        self.test_results.append({
            "name": name,
            "success": success,
            "details": details
        })
        return success

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=headers, timeout=30)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if success and response.content:
                try:
                    response_data = response.json()
                    return self.log_test(name, True, details), response_data
                except:
                    return self.log_test(name, True, details), {}
            elif not success:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'Unknown error')}"
                except:
                    details += f", Response: {response.text[:100]}"
                return self.log_test(name, False, details), {}
            else:
                return self.log_test(name, success, details), {}

        except Exception as e:
            return self.log_test(name, False, f"Exception: {str(e)}"), {}

    def test_auth_registration(self):
        """Test user registration for both patient and doctor"""
        print("\n🔐 Testing Authentication - Registration")
        
        # Test patient registration
        patient_data = {
            "email": f"patient_{datetime.now().strftime('%H%M%S')}@test.com",
            "password": "TestPass123!",
            "full_name": "Test Patient",
            "role": "patient"
        }
        
        success, response = self.run_test(
            "Patient Registration",
            "POST",
            "auth/register",
            200,
            data=patient_data
        )
        
        if success and 'access_token' in response:
            self.patient_token = response['access_token']
            self.patient_user = response['user']
        
        # Test doctor registration
        doctor_data = {
            "email": f"doctor_{datetime.now().strftime('%H%M%S')}@test.com",
            "password": "TestPass123!",
            "full_name": "Dr. Test Doctor",
            "role": "doctor"
        }
        
        success, response = self.run_test(
            "Doctor Registration",
            "POST",
            "auth/register",
            200,
            data=doctor_data
        )
        
        if success and 'access_token' in response:
            self.doctor_token = response['access_token']
            self.doctor_user = response['user']

        return self.patient_token and self.doctor_token

    def test_auth_login(self):
        """Test login functionality"""
        print("\n🔑 Testing Authentication - Login")
        
        if not self.patient_user or not self.doctor_user:
            self.log_test("Login Test", False, "No users to test login with")
            return False
        
        # Test patient login
        login_data = {
            "email": self.patient_user['email'],
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "Patient Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        # Test doctor login
        login_data = {
            "email": self.doctor_user['email'],
            "password": "TestPass123!"
        }
        
        success, response = self.run_test(
            "Doctor Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        return success

    def test_auth_me(self):
        """Test get current user endpoint"""
        print("\n👤 Testing Authentication - Get Me")
        
        if not self.patient_token:
            self.log_test("Get Me Test", False, "No patient token available")
            return False
        
        headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.patient_token}'
        }
        
        success, response = self.run_test(
            "Get Current User",
            "GET",
            "auth/me",
            200,
            headers=headers
        )
        
        return success

    def test_doctors_list(self):
        """Test getting doctors list"""
        print("\n👨‍⚕️ Testing Doctors List")
        
        success, response = self.run_test(
            "Get Doctors List",
            "GET",
            "doctors",
            200
        )
        
        return success

    def test_appointments(self):
        """Test appointment functionality"""
        print("\n📅 Testing Appointments")
        
        if not self.patient_token or not self.doctor_token:
            self.log_test("Appointments Test", False, "Missing auth tokens")
            return False
        
        # Create appointment
        appointment_data = {
            "doctor_id": self.doctor_user['id'],
            "patient_id": self.patient_user['id'],
            "scheduled_time": (datetime.now() + timedelta(days=1)).isoformat(),
            "notes": "Test appointment"
        }
        
        headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.patient_token}'
        }
        
        success, response = self.run_test(
            "Create Appointment",
            "POST",
            "appointments",
            200,
            data=appointment_data,
            headers=headers
        )
        
        appointment_id = None
        if success and 'id' in response:
            appointment_id = response['id']
        
        # Get appointments (patient view)
        success, response = self.run_test(
            "Get Appointments (Patient)",
            "GET",
            "appointments",
            200,
            headers=headers
        )
        
        # Get appointments (doctor view)
        doctor_headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.doctor_token}'
        }
        
        success, response = self.run_test(
            "Get Appointments (Doctor)",
            "GET",
            "appointments",
            200,
            headers=doctor_headers
        )
        
        # Get specific appointment
        if appointment_id:
            success, response = self.run_test(
                "Get Specific Appointment",
                "GET",
                f"appointments/{appointment_id}",
                200,
                headers=headers
            )
            
            # Update appointment status (doctor only)
            success, response = self.run_test(
                "Update Appointment Status",
                "PATCH",
                f"appointments/{appointment_id}/status?status=completed",
                200,
                headers=doctor_headers
            )
        
        return True

    def test_symptoms(self):
        """Test symptom tracking"""
        print("\n💊 Testing Symptoms")
        
        if not self.patient_token:
            self.log_test("Symptoms Test", False, "No patient token available")
            return False
        
        headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.patient_token}'
        }
        
        # Create symptom
        symptom_data = {
            "patient_id": self.patient_user['id'],
            "symptom_name": "Test Headache",
            "severity": 7,
            "notes": "Test symptom notes"
        }
        
        success, response = self.run_test(
            "Create Symptom",
            "POST",
            "symptoms",
            200,
            data=symptom_data,
            headers=headers
        )
        
        # Get symptoms
        success, response = self.run_test(
            "Get Symptoms",
            "GET",
            f"symptoms?patient_id={self.patient_user['id']}",
            200,
            headers=headers
        )
        
        return success

    def test_habits(self):
        """Test habit tracking"""
        print("\n🏃 Testing Habits")
        
        if not self.patient_token:
            self.log_test("Habits Test", False, "No patient token available")
            return False
        
        headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.patient_token}'
        }
        
        # Create habit
        habit_data = {
            "patient_id": self.patient_user['id'],
            "habit_name": "Morning Walk",
            "completed": True
        }
        
        success, response = self.run_test(
            "Create Habit",
            "POST",
            "habits",
            200,
            data=habit_data,
            headers=headers
        )
        
        # Get habits
        success, response = self.run_test(
            "Get Habits",
            "GET",
            f"habits?patient_id={self.patient_user['id']}",
            200,
            headers=headers
        )
        
        return success

    def test_prescriptions(self):
        """Test prescription functionality"""
        print("\n💉 Testing Prescriptions")
        
        if not self.doctor_token:
            self.log_test("Prescriptions Test", False, "No doctor token available")
            return False
        
        headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.doctor_token}'
        }
        
        # Create prescription
        prescription_data = {
            "patient_id": self.patient_user['id'],
            "doctor_id": self.doctor_user['id'],
            "medicine_name": "Arnica Montana",
            "potency": "30C",
            "dosage": "3 pills twice daily",
            "duration": "2 weeks",
            "repertory_reference": "Kent's Repertory",
            "notes": "Take before meals"
        }
        
        success, response = self.run_test(
            "Create Prescription",
            "POST",
            "prescriptions",
            200,
            data=prescription_data,
            headers=headers
        )
        
        # Get prescriptions (doctor view)
        success, response = self.run_test(
            "Get Prescriptions (Doctor)",
            "GET",
            "prescriptions",
            200,
            headers=headers
        )
        
        # Get prescriptions (patient view)
        patient_headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.patient_token}'
        }
        
        success, response = self.run_test(
            "Get Prescriptions (Patient)",
            "GET",
            "prescriptions",
            200,
            headers=patient_headers
        )
        
        return success

    def test_diet_charts(self):
        """Test diet chart functionality"""
        print("\n🥗 Testing Diet Charts")
        
        if not self.doctor_token:
            self.log_test("Diet Charts Test", False, "No doctor token available")
            return False
        
        headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.doctor_token}'
        }
        
        # Create diet chart
        diet_data = {
            "patient_id": self.patient_user['id'],
            "doctor_id": self.doctor_user['id'],
            "breakfast": "Oatmeal with fruits",
            "lunch": "Vegetable soup with bread",
            "dinner": "Grilled fish with vegetables",
            "snacks": "Nuts and fruits",
            "foods_to_avoid": "Spicy foods, caffeine",
            "foods_to_include": "Fresh fruits, vegetables",
            "notes": "Drink plenty of water"
        }
        
        success, response = self.run_test(
            "Create Diet Chart",
            "POST",
            "diet-charts",
            200,
            data=diet_data,
            headers=headers
        )
        
        # Get diet charts (doctor view)
        success, response = self.run_test(
            "Get Diet Charts (Doctor)",
            "GET",
            "diet-charts",
            200,
            headers=headers
        )
        
        # Get diet charts (patient view)
        patient_headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.patient_token}'
        }
        
        success, response = self.run_test(
            "Get Diet Charts (Patient)",
            "GET",
            "diet-charts",
            200,
            headers=patient_headers
        )
        
        return success

    def test_patients_list(self):
        """Test getting patients list (doctor only)"""
        print("\n👥 Testing Patients List")
        
        if not self.doctor_token:
            self.log_test("Patients List Test", False, "No doctor token available")
            return False
        
        headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.doctor_token}'
        }
        
        success, response = self.run_test(
            "Get Patients List",
            "GET",
            "patients",
            200,
            headers=headers
        )
        
        return success

    def test_agora_token(self):
        """Test Agora token generation"""
        print("\n📹 Testing Agora Token")
        
        if not self.patient_token:
            self.log_test("Agora Token Test", False, "No patient token available")
            return False
        
        headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {self.patient_token}'
        }
        
        token_data = {
            "channel_name": "test_channel",
            "uid": 12345
        }
        
        success, response = self.run_test(
            "Generate Agora Token",
            "POST",
            "agora/token",
            200,
            data=token_data,
            headers=headers
        )
        
        return success

    def run_all_tests(self):
        """Run all API tests"""
        print("🏥 Starting Homeopathy Consultation App API Tests")
        print("=" * 60)
        
        # Test authentication first
        if not self.test_auth_registration():
            print("❌ Registration failed - stopping tests")
            return False
        
        self.test_auth_login()
        self.test_auth_me()
        
        # Test other endpoints
        self.test_doctors_list()
        self.test_appointments()
        self.test_symptoms()
        self.test_habits()
        self.test_prescriptions()
        self.test_diet_charts()
        self.test_patients_list()
        self.test_agora_token()
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests failed")
            return False

def main():
    tester = HomeopathyAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())