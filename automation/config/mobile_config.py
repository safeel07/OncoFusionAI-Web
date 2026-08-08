import os
from pathlib import Path

class MobileConfig:
    """
    Central Configuration for Appium Android E2E Test Framework targeting LUNG-NET.apk
    """
    PROJECT_ROOT = Path(__file__).parents[2]
    APK_PATH = os.getenv("APK_PATH", str(PROJECT_ROOT / "LUNG-NET.apk"))
    APPIUM_SERVER_URL = os.getenv("APPIUM_SERVER_URL", "http://127.0.0.1:4723")
    PLATFORM_NAME = "Android"
    AUTOMATION_NAME = "UiAutomator2"
    DEVICE_NAME = os.getenv("DEVICE_NAME", "Android Emulator")

    # Output Folders
    REPORTS_DIR = str(PROJECT_ROOT / "automation" / "reports" / "mobile")
    SCREENSHOTS_DIR = str(PROJECT_ROOT / "automation" / "screenshots" / "mobile")
    LOGS_DIR = str(PROJECT_ROOT / "automation" / "logs" / "mobile")

    @classmethod
    def ensure_directories(cls):
        os.makedirs(cls.REPORTS_DIR, exist_ok=True)
        os.makedirs(cls.SCREENSHOTS_DIR, exist_ok=True)
        os.makedirs(cls.LOGS_DIR, exist_ok=True)
