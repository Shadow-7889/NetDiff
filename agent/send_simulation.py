
import json
import requests

API_URL = "http://localhost:3000/api/lab-devices"

with open("simulated_devices.json", "r") as file:
    data = json.load(file)

payload = {
    "labId": data["lab_name"],
    "devices": data["devices"]
}

response = requests.post(
    API_URL,
    json=payload,
    timeout=30
)

print("Status Code:", response.status_code)
print("Response:", response.text)
