import os

class WebConfig:
    """
    Central Configuration for Selenium Web E2E Test Framework
    Consumes BASE_URL dynamically (Forbidden to hardcode localhost or preview URLs)
    """
    BASE_URL = os.getenv("BASE_URL", "https://safeel07.github.io/OncoFusionAI-Web/").rstrip('/') + '/'
    HEADLESS = os.getenv("HEADLESS", "true").lower() == "true"
    BROWSER = os.getenv("BROWSER", "chrome").lower()
    EXPLICIT_WAIT = int(os.getenv("EXPLICIT_WAIT", "15"))
    IMPLICIT_WAIT = int(os.getenv("IMPLICIT_WAIT", "5"))
    PAGE_LOAD_TIMEOUT = int(os.getenv("PAGE_LOAD_TIMEOUT", "30"))

    # Folder Paths
    BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    REPORTS_DIR = os.path.join(BASE_DIR, "reports")
    SCREENSHOTS_DIR = os.path.join(BASE_DIR, "screenshots")
    LOGS_DIR = os.path.join(BASE_DIR, "logs")

    @classmethod
    def ensure_directories(cls):
        os.makedirs(cls.REPORTS_DIR, exist_ok=True)
        os.makedirs(cls.SCREENSHOTS_DIR, exist_ok=True)
        os.makedirs(cls.LOGS_DIR, exist_ok=True)
