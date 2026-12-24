
import random
import json
from datetime import datetime, timezone


LAB_NAME = "COMPUTER-LAB-1"
DEVICE_COUNT = 80


def generate_devices(count=DEVICE_COUNT):
    devices = []

    for number in range(1, count + 1):
        device_id = f"LAB-PC-{number:03d}"

        # Simulate approximately 80% online devices.
        status = random.choices(
            ["online", "offline"],
            weights=[80, 20],
            k=1
        )[0]

        devices.append({
            "device_id": device_id,
            "hostname": device_id,
            "ip_address": f"192.0.2.{number}",
            "mac_address": (
                f"02:00:00:{number // 65536:02X}:"
                f"{(number // 256) % 256:02X}:"
                f"{number % 256:02X}"
            ),
            "operating_system": random.choice([
                "Windows 10",
                "Windows 11"
            ]),
            "status": status,
            "lab": LAB_NAME,
            "simulated": True
        })

    return devices


if __name__ == "__main__":
    devices = generate_devices()

    online = sum(
        device["status"] == "online"
        for device in devices
    )

    offline = len(devices) - online

    output = {
        "lab_name": LAB_NAME,
        "total_devices": len(devices),
        "online_devices": online,
        "offline_devices": offline,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "devices": devices
    }

    with open("simulated_devices.json", "w") as file:
        json.dump(output, file, indent=4)

    print("NetDiff Live Monitoring Simulator")
    print("=================================")
    print(f"Total devices : {len(devices)}")
    print(f"Online devices: {online}")
    print(f"Offline devices: {offline}")
    print("Simulation completed successfully.")
    print("Output: simulated_devices.json")
