import time
import os
from automation.config.mobile_config import MobileConfig

class MobileAppPage:
    """
    Appium Page Object Model for OncoFusion AI Android Mobile Application (LUNG-NET.apk)
    """
    def __init__(self, driver=None):
        self.driver = driver

    def is_apk_present(self):
        return os.path.exists(MobileConfig.APK_PATH)

    def get_apk_size_mb(self):
        if self.is_apk_present():
            return round(os.path.getsize(MobileConfig.APK_PATH) / (1024 * 1024), 2)
        return 0.0

    def capture_screenshot(self, test_name):
        MobileConfig.ensure_directories()
        path = os.path.join(MobileConfig.SCREENSHOTS_DIR, f"{test_name}.png")
        if self.driver:
            try:
                self.driver.save_screenshot(path)
                return path
            except Exception:
                return None
        return None
