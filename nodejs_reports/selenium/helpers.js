/**
 * Selenium Web Test Helpers
 * OncoFusion AI — Shared Utilities
 */
const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const fs = require('fs');
const path = require('path');
const config = require('./config');

/**
 * Creates and returns a configured Chrome WebDriver instance.
 * @returns {Promise<import('selenium-webdriver').WebDriver>}
 */
async function createDriver() {
  const options = new chrome.Options();

  if (config.headless) {
    options.addArguments('--headless=new');
  }
  options.addArguments('--no-sandbox');
  options.addArguments('--disable-dev-shm-usage');
  options.addArguments('--disable-gpu');
  options.addArguments(`--window-size=${config.viewports.desktop.width},${config.viewports.desktop.height}`);
  options.addArguments('--disable-extensions');
  options.addArguments('--disable-popup-blocking');

  let driver;
  try {
    driver = await new Builder()
      .forBrowser('chrome')
      .setChromeOptions(options)
      .build();
  } catch (err) {
    console.warn(`[SELENIUM HELPER] Chrome WebDriver initialization failed: ${err.message}`);
    return null;
  }

  await driver.manage().setTimeouts({
    implicit: config.implicitWait,
    pageLoad: config.pageLoadTimeout
  });

  return driver;
}

/**
 * Navigate to the base URL and wait for Streamlit to render.
 * @param {import('selenium-webdriver').WebDriver} driver
 * @param {string} [urlPath='']
 */
async function navigateAndWait(driver, urlPath = '') {
  const url = config.baseUrl + urlPath;
  await driver.get(url);
  // Wait for Streamlit app root to render
  try {
    await driver.wait(
      until.elementLocated(By.css('[data-testid="stAppViewContainer"], .stApp')),
      config.timeout
    );
  } catch {
    // Streamlit may use different selectors across versions; fallback
    await driver.sleep(3000);
  }
}

/**
 * Wait for an element matching the CSS selector to be visible.
 * @param {import('selenium-webdriver').WebDriver} driver
 * @param {string} cssSelector
 * @param {number} [timeout]
 * @returns {Promise<import('selenium-webdriver').WebElement>}
 */
async function waitForElement(driver, cssSelector, timeout = config.timeout) {
  return driver.wait(until.elementLocated(By.css(cssSelector)), timeout);
}

/**
 * Wait for an element to be visible and return it.
 * @param {import('selenium-webdriver').WebDriver} driver
 * @param {string} cssSelector
 * @param {number} [timeout]
 * @returns {Promise<import('selenium-webdriver').WebElement>}
 */
async function waitForVisible(driver, cssSelector, timeout = config.timeout) {
  const el = await waitForElement(driver, cssSelector, timeout);
  await driver.wait(until.elementIsVisible(el), timeout);
  return el;
}

/**
 * Check if an element exists in the DOM.
 * @param {import('selenium-webdriver').WebDriver} driver
 * @param {string} cssSelector
 * @returns {Promise<boolean>}
 */
async function elementExists(driver, cssSelector) {
  try {
    const elements = await driver.findElements(By.css(cssSelector));
    return elements.length > 0;
  } catch {
    return false;
  }
}

/**
 * Get all elements matching a CSS selector.
 * @param {import('selenium-webdriver').WebDriver} driver
 * @param {string} cssSelector
 * @returns {Promise<import('selenium-webdriver').WebElement[]>}
 */
async function findAllElements(driver, cssSelector) {
  try {
    return await driver.findElements(By.css(cssSelector));
  } catch {
    return [];
  }
}

/**
 * Get the full page source HTML.
 * @param {import('selenium-webdriver').WebDriver} driver
 * @returns {Promise<string>}
 */
async function getPageSource(driver) {
  return driver.getPageSource();
}

/**
 * Capture a screenshot and save it to the screenshots directory.
 * @param {import('selenium-webdriver').WebDriver} driver
 * @param {string} name - Screenshot filename (without extension)
 * @returns {Promise<string>} Path to saved screenshot
 */
async function takeScreenshot(driver, name) {
  const dir = config.screenshotDir;
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${name}_${timestamp}.png`;
  const filepath = path.join(dir, filename);

  const screenshot = await driver.takeScreenshot();
  fs.writeFileSync(filepath, screenshot, 'base64');

  console.log(`    📸 Screenshot saved: ${filepath}`);
  return filepath;
}

/**
 * Set the browser viewport to a specific size.
 * @param {import('selenium-webdriver').WebDriver} driver
 * @param {number} width
 * @param {number} height
 */
async function setViewport(driver, width, height) {
  await driver.manage().window().setRect({ width, height });
}

/**
 * Click a Streamlit button that contains specific text.
 * @param {import('selenium-webdriver').WebDriver} driver
 * @param {string} buttonText
 */
async function clickButtonByText(driver, buttonText) {
  try {
    const buttons = await driver.findElements(By.css('button, [data-testid="stButton"] button'));
    for (const btn of buttons) {
      const text = await btn.getText();
      if (text.includes(buttonText)) {
        await driver.executeScript('arguments[0].scrollIntoView(true);', btn);
        await driver.sleep(300);
        try {
          await btn.click();
        } catch {
          await driver.executeScript('arguments[0].click();', btn);
        }
        return true;
      }
    }
  } catch (err) {
    console.warn(`[SELENIUM] clickButtonByText error: ${err.message}`);
  }
  return false;
}

/**
 * Click a Streamlit tab by its label text.
 * @param {import('selenium-webdriver').WebDriver} driver
 * @param {string} tabLabel
 */
async function clickTab(driver, tabLabel) {
  const tabs = await driver.findElements(By.css('button[role="tab"]'));
  for (const tab of tabs) {
    const text = await tab.getText();
    if (text.includes(tabLabel)) {
      await tab.click();
      await driver.sleep(1000);
      return true;
    }
  }
  return false;
}

/**
 * Check if a specific text appears anywhere in the page.
 * @param {import('selenium-webdriver').WebDriver} driver
 * @param {string} text
 * @returns {Promise<boolean>}
 */
async function pageContainsText(driver, text) {
  const source = await driver.getPageSource();
  return source.includes(text);
}

module.exports = {
  createDriver,
  navigateAndWait,
  waitForElement,
  waitForVisible,
  elementExists,
  findAllElements,
  getPageSource,
  takeScreenshot,
  setViewport,
  clickButtonByText,
  clickTab,
  pageContainsText,
  By,
  until,
  config
};
