
import json
import platform
from datetime import datetime, timezone


def get_agent_info():
    """Return basic information about this monitoring agent."""
    return {
        "agent_name": "NetDiff Local Agent",
        "agent_version": "0.1.0",
        "operating_system": platform.system(),
        "os_version": platform.version(),
        "hostname": platform.node(),
        "status": "running",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


if __name__ == "__main__":
    print("================================")
    print("       NETDIFF LOCAL AGENT")
    print("================================")

    agent_info = get_agent_info()

    print(json.dumps(agent_info, indent=4))

    print("\nAgent started successfully.")
