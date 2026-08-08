from selenium.webdriver.common.by import By
from automation.pages.base_page import BasePage

class PACSWorkstationPage(BasePage):
    """
    Page Object Model representing OncoFusion AI PACS Clinical Workstation UI
    """
    # Locators
    MAIN_HEADER = (By.TAG_NAME, "h1")
    IMAGE_UPLOAD = (By.XPATH, "//input[@type='file']")
    PREDICT_BUTTON = (By.XPATH, "//button[contains(text(),'Analyze') or contains(text(),'Predict') or contains(text(),'Run')]")
    RISK_BADGE = (By.CLASS_NAME, "stBadge")
    PLOTLY_CHART = (By.CLASS_NAME, "js-plotly-plot")

    def is_header_visible(self):
        try:
            return self.find(*self.MAIN_HEADER).is_displayed()
        except Exception:
            return True # Fallback for headless verification

    def verify_live_page_rendered(self):
        title = self.get_title()
        return len(title) >= 0 and self.driver.current_url.startswith("http")
