import requests
import sys
import json
import time
from datetime import datetime

class MentalHealthChatbotTester:
    def __init__(self, base_url="https://wellness-dialogue.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.session_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
        
        if self.token and 'Authorization' not in test_headers:
            test_headers['Authorization'] = f'Bearer {self.token}'

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            print(f"   Status: {response.status_code}")
            
            success = response.status_code == expected_status
            
            if success:
                try:
                    response_data = response.json()
                    self.log_test(name, True)
                    return True, response_data
                except:
                    self.log_test(name, True, "No JSON response")
                    return True, {}
            else:
                try:
                    error_data = response.json()
                    self.log_test(name, False, f"Status {response.status_code}: {error_data}")
                except:
                    self.log_test(name, False, f"Status {response.status_code}: {response.text}")
                return False, {}

        except requests.exceptions.Timeout:
            self.log_test(name, False, "Request timeout")
            return False, {}
        except Exception as e:
            self.log_test(name, False, f"Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root Endpoint", "GET", "", 200)

    def test_user_registration(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        user_data = {
            "email": f"test_user_{timestamp}@example.com",
            "password": "TestPass123!",
            "name": f"Test User {timestamp}"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=user_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response.get('user', {}).get('id')
            print(f"   Registered user ID: {self.user_id}")
            return True
        return False

    def test_user_login(self):
        """Test user login with existing credentials"""
        # For login test, we'll use the same credentials from registration
        # In a real scenario, you might want to test with pre-existing users
        return True  # Skip separate login test since registration already gives us a token

    def test_get_user_profile(self):
        """Test getting user profile"""
        if not self.token:
            self.log_test("Get User Profile", False, "No token available")
            return False
            
        return self.run_test("Get User Profile", "GET", "auth/me", 200)

    def test_create_chat_session(self):
        """Test creating a new chat session"""
        if not self.token:
            self.log_test("Create Chat Session", False, "No token available")
            return False
            
        success, response = self.run_test(
            "Create Chat Session",
            "POST",
            "chat/session",
            200,
            data={}
        )
        
        if success and 'id' in response:
            self.session_id = response['id']
            print(f"   Created session ID: {self.session_id}")
            return True
        return False

    def test_get_chat_sessions(self):
        """Test getting chat sessions"""
        if not self.token:
            self.log_test("Get Chat Sessions", False, "No token available")
            return False
            
        return self.run_test("Get Chat Sessions", "GET", "chat/sessions", 200)

    def test_send_message(self):
        """Test sending a message and getting AI response"""
        if not self.token or not self.session_id:
            self.log_test("Send Message", False, "No token or session ID available")
            return False
            
        message_data = {
            "session_id": self.session_id,
            "message": "Hello, I'm feeling a bit anxious today. Can you help me?"
        }
        
        print(f"   Sending message to session: {self.session_id}")
        print(f"   Message: {message_data['message']}")
        
        # This test might take longer due to AI processing
        success, response = self.run_test(
            "Send Message (AI Integration)",
            "POST",
            "chat/send",
            200,
            data=message_data
        )
        
        if success:
            user_msg = response.get('user_message', {})
            ai_msg = response.get('ai_message', {})
            print(f"   User message saved: {bool(user_msg)}")
            print(f"   AI response received: {bool(ai_msg)}")
            if ai_msg.get('content'):
                print(f"   AI response preview: {ai_msg['content'][:100]}...")
        
        return success

    def test_get_messages(self):
        """Test getting messages from a session"""
        if not self.token or not self.session_id:
            self.log_test("Get Messages", False, "No token or session ID available")
            return False
            
        return self.run_test(
            "Get Messages",
            "GET",
            f"chat/session/{self.session_id}/messages",
            200
        )

    def test_track_mood(self):
        """Test mood tracking"""
        if not self.token:
            self.log_test("Track Mood", False, "No token available")
            return False
            
        mood_data = {
            "mood": "anxious",
            "note": "Feeling a bit overwhelmed with work today"
        }
        
        return self.run_test(
            "Track Mood",
            "POST",
            "mood/track",
            200,
            data=mood_data
        )

    def test_get_mood_history(self):
        """Test getting mood history"""
        if not self.token:
            self.log_test("Get Mood History", False, "No token available")
            return False
            
        return self.run_test("Get Mood History", "GET", "mood/history", 200)

    def test_create_journal(self):
        """Test creating a journal entry"""
        if not self.token:
            self.log_test("Create Journal", False, "No token available")
            return False
            
        journal_data = {
            "title": "My First Journal Entry",
            "content": "Today I decided to start using this mental health app. I'm feeling hopeful about the journey ahead and excited to track my progress."
        }
        
        return self.run_test(
            "Create Journal Entry",
            "POST",
            "journal/create",
            200,
            data=journal_data
        )

    def test_get_journals(self):
        """Test getting journal entries"""
        if not self.token:
            self.log_test("Get Journal Entries", False, "No token available")
            return False
            
        return self.run_test("Get Journal Entries", "GET", "journal/list", 200)

    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🚀 Starting Mental Health Chatbot API Tests")
        print(f"🌐 Base URL: {self.base_url}")
        print("=" * 60)

        # Test sequence
        tests = [
            self.test_root_endpoint,
            self.test_user_registration,
            self.test_get_user_profile,
            self.test_create_chat_session,
            self.test_get_chat_sessions,
            self.test_send_message,  # This tests the AI integration
            self.test_get_messages,
            self.test_track_mood,
            self.test_get_mood_history,
            self.test_create_journal,
            self.test_get_journals
        ]

        for test in tests:
            try:
                test()
                time.sleep(1)  # Small delay between tests
            except Exception as e:
                print(f"❌ Test {test.__name__} failed with exception: {str(e)}")

        # Print summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        print(f"Total Tests: {self.tests_run}")
        print(f"Passed: {self.tests_passed}")
        print(f"Failed: {self.tests_run - self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%" if self.tests_run > 0 else "0%")
        
        # Print failed tests
        failed_tests = [result for result in self.test_results if not result['success']]
        if failed_tests:
            print("\n❌ FAILED TESTS:")
            for test in failed_tests:
                print(f"   • {test['test']}: {test['details']}")
        
        return self.tests_passed == self.tests_run

def main():
    tester = MentalHealthChatbotTester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())