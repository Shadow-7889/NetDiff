
import json
import random
import uuid
import os
from pathlib import Path
from datetime import datetime, timezone

import requests

LAB_ID = "COMPUTER-LAB-1"
API_URL = "http://localhost:3000/api/simulator/events"
ENV_PATH = Path(__file__).parent.parent / ".env.local"

SIMULATED_EVENTS = [
    {
        "source": "network",
        "eventType": "phishing_attempt",
        "severity": "high",
        "title": "Simulated Phishing Website Attempt",
        "description": "A simulated workstation attempted to access a known test phishing domain.",
        "domain": "phishing-test.example",
        "detectionDetails": {
            "category": "Phishing",
            "detectionMethod": "Simulated DNS monitoring",
            "riskScore": 85
        }
    },
    {
        "source": "network",
        "eventType": "port_scan",
        "severity": "high",
        "title": "Simulated Port Scan Pattern",
        "description": "A simulated device generated connection attempts across multiple test ports.",
        "sourceIp": "192.0.2.15",
        "destinationIp": "192.0.2.1",
        "detectionDetails": {
            "category": "Network Reconnaissance",
            "detectionMethod": "Synthetic traffic pattern",
            "riskScore": 80
        }
    },
    {
        "source": "endpoint",
        "eventType": "failed_login",
        "severity": "medium",
        "title": "Repeated Failed Login Attempts",
        "description": "A simulated workstation recorded multiple unsuccessful login attempts.",
        "detectionDetails": {
            "failedAttempts": 8,
            "timeWindow": "2 minutes",
            "detectionMethod": "Simulated Windows Event Log",
            "riskScore": 65
        }
    },
    {
        "source": "network",
        "eventType": "bandwidth_anomaly",
        "severity": "medium",
        "title": "Unusual Bandwidth Activity",
        "description": "A simulated workstation generated an unusual network traffic spike.",
        "detectionDetails": {
            "traffic": "450 MB",
            "normalTraffic": "80 MB",
            "detectionMethod": "Simulated traffic analysis",
            "riskScore": 60
        }
    },
    {
        "source": "endpoint",
        "eventType": "malware_detected",
        "severity": "critical",
        "title": "Simulated Malware Detection",
        "description": "A synthetic endpoint security event represents a malware detection alert.",
        "detectionDetails": {
            "threatName": "Test.Malware.Simulation",
            "detectionMethod": "Synthetic antivirus alert",
            "riskScore": 95
        }
    }
]


def load_simulator_token():
    """Read the private simulator token from agent/.env."""

    if not ENV_PATH.exists():
        raise FileNotFoundError(
            "agent/.env file not found. Create it and configure the simulator token."
        )

    for line in ENV_PATH.read_text(encoding="utf-8").splitlines():
        line = line.strip()

        if line.startswith("NETDIFF_SIMULATOR_TOKEN="):
            token = line.split("=", 1)[1].strip().strip('"').strip("'")

            if token:
                return token

    raise ValueError("NETDIFF_SIMULATOR_TOKEN is missing from agent/.env")


def generate_events():
    events = []

    selected_events = random.sample(
        SIMULATED_EVENTS,
        k=len(SIMULATED_EVENTS)
    )

    for template in selected_events:
        event = template.copy()

        # Generate one device identity and reuse it.
        device_number = random.randint(1, 80)
        device_id = f"LAB-PC-{device_number:03d}"

        event["eventId"] = str(uuid.uuid4())
        event["labId"] = LAB_ID
        event["deviceId"] = device_id
        event["hostname"] = device_id
        event["simulated"] = True
        event["detectedAt"] = datetime.now(timezone.utc).isoformat()

        events.append(event)

    return events


def submit_events(events):
    """Submit simulated events to the local NetDiff API."""

    try:
        token = load_simulator_token()

        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json"
        }

        response = requests.post(
            API_URL,
            headers=headers,
            json={"events": events},
            timeout=15
        )

        if response.status_code == 201:
            result = response.json()

            print("\n[API] Events submitted successfully!")
            print(f"[API] Events accepted: {result.get('count', 0)}")

            return True

        print("\n[API] Event submission failed.")
        print(f"[API] HTTP Status: {response.status_code}")

        try:
            print(f"[API] Message: {response.json().get('message', 'Unknown error')}")
        except ValueError:
            print("[API] Server returned an unreadable response.")

        return False

    except requests.exceptions.ConnectionError:
        print("\n[API] Cannot connect to NetDiff.")
        print("[API] Check whether the Next.js server is running.")

    except requests.exceptions.Timeout:
        print("\n[API] Request timed out.")

    except (FileNotFoundError, ValueError) as error:
        print(f"\n[CONFIGURATION ERROR] {error}")

    except requests.exceptions.RequestException as error:
        print(f"\n[API ERROR] {error}")

    return False


if __name__ == "__main__":
    events = generate_events()

    output = {
        "labId": LAB_ID,
        "simulated": True,
        "totalEvents": len(events),
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "events": events
    }

    output_path = Path(__file__).parent / "simulated_security_events.json"

    # Always save a local backup before attempting API submission.
    with open(output_path, "w", encoding="utf-8") as file:
        json.dump(output, file, indent=4)

    print("=" * 45)
    print("       NETDIFF SECURITY SIMULATOR")
    print("=" * 45)

    for event in events:
        print(f"[{event['severity'].upper()}] {event['title']}")
        print(f"Device ID: {event['deviceId']}")
        print(f"Hostname : {event['hostname']}")
        print(f"Source   : {event['source']}")
        print("-" * 45)

    print(f"Total simulated events: {len(events)}")
    print(f"Backup saved: {output_path.name}")

    print("\nConnecting to NetDiff...")

    success = submit_events(events)

    print("\n" + "=" * 45)

    if success:
        print("SIMULATION AND API SUBMISSION SUCCESSFUL")
    else:
        print("SIMULATION COMPLETED - API SUBMISSION FAILED")
        print("Your local JSON backup is preserved.")

    print("=" * 45)
