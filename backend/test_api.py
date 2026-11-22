"""
Automated Smoke Test Suite for NeuralLearn Python Backend
Uses Python standard library (urllib.request) - requires zero external dependencies.
"""
import urllib.request
import urllib.error
import json
import sys

BASE_URL = "http://127.0.0.1:5000"

def request(path, method="GET", body=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    data = json.dumps(body).encode("utf-8") if body else None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            content = resp.read().decode("utf-8")
            try:
                return resp.status, json.loads(content)
            except Exception:
                return resp.status, content
    except urllib.error.HTTPError as e:
        content = e.read().decode("utf-8")
        try:
            return e.code, json.loads(content)
        except Exception:
            return e.code, content

def run_tests():
    print("\n🔍 Running NeuralLearn Python Backend Smoke Tests...\n")
    tests_passed = 0
    total_tests = 0

    def check(name, condition, extra=""):
        nonlocal tests_passed, total_tests
        total_tests += 1
        if condition:
            tests_passed += 1
            print(f"  ✅ PASS: {name}")
        else:
            print(f"  ❌ FAIL: {name} - {extra}")

    # 1. Health check
    status, res = request("/")
    check("Root Endpoint ('/')", status == 200 and "NeuralLearn Backend Running" in str(res), f"Got {status}: {res}")

    status, res = request("/api/health")
    check("API Health ('/api/health')", status == 200 and res.get("status") == "ok", f"Got {status}: {res}")

    # 2. Login as admin
    status, res = request("/api/auth/login", method="POST", body={
        "email": "admin@neurallearn.io",
        "password": "password123"
    })
    admin_token = res.get("token") if isinstance(res, dict) else None
    check("Admin Login ('/api/auth/login')", status == 200 and admin_token is not None, f"Got {status}: {res}")

    # 3. Get Auth Me
    if admin_token:
        status, res = request("/api/auth/me", token=admin_token)
        check("Auth Me ('/api/auth/me')", status == 200 and res.get("user", {}).get("email") == "admin@neurallearn.io", f"Got {status}: {res}")

    # 4. Courses
    status, res = request("/api/courses")
    check("Get All Courses ('/api/courses')", status == 200 and len(res.get("courses", [])) > 0, f"Got {status}: {res}")

    status, res = request("/api/courses/featured")
    check("Get Featured Courses ('/api/courses/featured')", status == 200 and len(res.get("courses", [])) > 0, f"Got {status}: {res}")

    # 5. Jobs
    status, res = request("/api/jobs")
    check("Get Jobs ('/api/jobs')", status == 200 and len(res.get("jobs", [])) > 0, f"Got {status}: {res}")

    # 6. Community
    status, res = request("/api/community")
    check("Get Community Posts ('/api/community')", status == 200 and len(res.get("posts", [])) > 0, f"Got {status}: {res}")

    # 7. Admin Analytics
    if admin_token:
        status, res = request("/api/analytics/admin", token=admin_token)
        check("Admin Analytics ('/api/analytics/admin')", status == 200 and "totalUsers" in res.get("data", {}), f"Got {status}: {res}")

    # 8. Student Login & Student Analytics
    status, res = request("/api/auth/login", method="POST", body={
        "email": "alex@neurallearn.io",
        "password": "password123"
    })
    student_token = res.get("token") if isinstance(res, dict) else None
    check("Student Login ('/api/auth/login')", status == 200 and student_token is not None, f"Got {status}: {res}")

    if student_token:
        status, res = request("/api/analytics/student", token=student_token)
        check("Student Analytics ('/api/analytics/student')", status == 200 and "weeklyActivity" in res.get("data", {}), f"Got {status}: {res}")

        status, res = request("/api/progress", token=student_token)
        check("Student Progress List ('/api/progress')", status == 200 and len(res.get("progress", [])) > 0, f"Got {status}: {res}")

    print(f"\n==========================================")
    print(f"Summary: {tests_passed}/{total_tests} tests passed.")
    print(f"==========================================\n")
    if tests_passed == total_tests:
        sys.exit(0)
    else:
        sys.exit(1)

if __name__ == "__main__":
    run_tests()
