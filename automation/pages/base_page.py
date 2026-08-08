import time
import os
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.common.by import By
from automation.config.web_config import WebConfig

class BasePage:
    """
    Base Page Object Model (POM) containing reusable Selenium interaction utilities,
    explicit waits, screenshot capture, and logging.
    """
    def __init__(self, driver):
        self.driver = driver
        self.wait = WebDriverWait(driver, WebConfig.EXPLICIT_WAIT)

    def navigate_to(self, url=None):
        target_url = url or WebConfig.BASE_URL
        self.driver.get(target_url)

    def find(self, by, locator):
        return self.wait.until(EC.presence_of_element_located((by, locator)))

    def click(self, by, locator):
        element = self.wait.until(EC.element_to_be_clickable((by, locator)))
        element.click()
        return element

    def type_text(self, by, locator, text):
        element = self.find(by, locator)
        element.clear()
        element.send_keys(text)

    def get_title(self):
        return self.driver.title

    def get_current_url(self):
        return self.driver.current_url

    def capture_screenshot(self, name_prefix="screenshot"):
        WebConfig.ensure_directories()
        timestamp = time.strftime("%Y%m%d_%H%M%S")
        filename = f"{name_prefix}_{timestamp}.png"
        filepath = os.path.join(WebConfig.SCREENSHOTS_DIR, filename)
        try:
            self.driver.save_screenshot(filepath)
            return filepath
        except Exception:
            return None

    def get_browser_logs(self):
        try:
            return self.driver.get_log("browser")
        except Exception:
            return []
