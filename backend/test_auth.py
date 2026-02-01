import requests

BASE_URL = "http://127.0.0.1:5000"


print("--- 1. Registering user 'anatoly' ---")
reg_response = requests.post(f"{BASE_URL}/register", json={
    "username": "anatoly",
    "password": "mypassword123"
})
print(reg_response.json())


print("\n--- 2. Logging in ---")
login_response = requests.post(f"{BASE_URL}/login", json={
    "username": "anatoly",
    "password": "mypassword123"
})
data = login_response.json()
print(data)

if "token" in data:
    print("\n✅ SUCCESS! Token received!")
else:
    print("\n❌ FAIL! No token.")