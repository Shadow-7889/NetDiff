
import json
import requests
from pathlib import Path

API_URL = "http://localhost:3000/api/security-events"

JSON_FILE = Path(__file__).parent / "simulated_security_events.json"


def send_events():
    if not JSON_FILE.exists():
        print("Error: Simulation JSON file not found.")
        return

    with open(JSON_FILE, "r", encoding="utf-8") as file:
        data = json.load(file)

    events = data.get("events", [])

    if not events:
        print("No simulated events found.")
        return

    print("NETDIFF SECURITY EVENT IMPORT")
    print("=" * 40)

    print(f"Events to import: {len(events)}")

    try:
        response = requests.post(
            API_URL,
            json=events[0],
            timeout=15
        )

        # The API accepts one event per request.
        # Import the remaining events individually.
        results = [response]

        for event in events[1:]:
            results.append(
                requests.post(
                    API_URL,
                    json=event,
                    timeout=15
                )
            )

        successful = 0

        for index, result in enumerate(results, start=1):
            if result.status_code == 201:
                successful += 1
                print(f"Event {index}: Imported successfully")
            elif result.status_code == 401 or result.status_code == 403:
                print(
                    f"Event {index}: Authentication required "
                    f"({result.status_code})"
                )
            else:
                print(
                    f"Event {index}: Failed "
                    f"({result.status_code}) - {result.text}"
                )

        print("=" * 40)
        print(f"Successful imports: {successful}/{len(events)}")

    except requests.RequestException as error:
        print("Connection error:", error)


if __name__ == "__main__":
    send_events()
