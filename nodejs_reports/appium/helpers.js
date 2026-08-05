/**
 * Appium Mobile Test Helpers
 * OncoFusion AI — LUNG-NET.apk Utilities
 * 
 * SEPARATE FOLDER: All Appium tests live in nodejs_reports/appium/
 */
const fs = require('fs');
const path = require('path');
const config = require('./config');

// Appium availability flag — will be set based on import success
let APPIUM_AVAILABLE = false;
let wdio = null;

try {
  wdio = require('webdriverio');
  APPIUM_AVAILABLE = true;
} catch {
  console.warn('[APPIUM HELPER] webdriverio package not installed. Appium tests will be skipped.');
  APPIUM_AVAILABLE = false;
}

/**
 * Check if Appium dependencies are available.
 * @returns {boolean}
 */
function isAppiumAvailable() {
  return APPIUM_AVAILABLE;
}

/**
 * Check if the APK file exists and is valid.
 * @returns {{ exists: boolean, size: number, path: string }}
 */
function validateApk() {
  const apkPath = config.apkPath;
  const exists = fs.existsSync(apkPath);
  let size = 0;
  if (exists) {
    const stats = fs.statSync(apkPath);
    size = stats.size;
  }
  return { exists, size, path: apkPath };
}

/**
 * Create an Appium driver session for the LUNG-NET.apk.
 * @returns {Promise<object|null>} WebDriverIO browser instance or null
 */
async function createAppiumDriver() {
  if (!APPIUM_AVAILABLE) {
    console.warn('[APPIUM] webdriverio not available. Cannot create driver.');
    return null;
  }

  const apkInfo = validateApk();
  if (!apkInfo.exists) {
    console.warn(`[APPIUM] APK not found at: ${apkInfo.path}`);
    return null;
  }

  const caps = {
    ...config.capabilities,
    'appium:app': apkInfo.path
  };

  try {
    const driver = await wdio.remote({
      protocol: 'http',
      hostname: new URL(config.appiumServerUrl).hostname,
      port: parseInt(new URL(config.appiumServerUrl).port, 10) || 4723,
      path: '/',
      capabilities: caps,
      connectionRetryTimeout: config.sessionTimeout,
      connectionRetryCount: 3
    });

    console.log(`[APPIUM] Session created. Session ID: ${driver.sessionId}`);
    return driver;
  } catch (err) {
    console.warn(`[APPIUM] Failed to create session: ${err.message}`);
    return null;
  }
}

/**
 * Get all available contexts from the driver (NATIVE_APP, WEBVIEW_*, etc.)
 * @param {object} driver - WebDriverIO driver
 * @returns {Promise<string[]>}
 */
async function getContexts(driver) {
  try {
    return await driver.getContexts();
  } catch {
    return [];
  }
}

/**
 * Switch to WebView context if available.
 * @param {object} driver
 * @returns {Promise<boolean>}
 */
async function switchToWebView(driver) {
  try {
    const contexts = await getContexts(driver);
    const webviewCtx = contexts.find(c => c.startsWith(config.webviewContextPrefix));
    if (webviewCtx) {
      await driver.switchContext(webviewCtx);
      console.log(`[APPIUM] Switched to context: ${webviewCtx}`);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/**
 * Switch back to NATIVE_APP context.
 * @param {object} driver
 * @returns {Promise<boolean>}
 */
async function switchToNative(driver) {
  try {
    await driver.switchContext(config.nativeContext);
    return true;
  } catch {
    return false;
  }
}

/**
 * Capture and save a screenshot from the Appium session.
 * @param {object} driver
 * @param {string} name - Screenshot filename (without extension)
 * @returns {Promise<string>} Path to saved screenshot
 */
async function takeAppiumScreenshot(driver, name) {
  const dir = config.screenshotDir;
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `${name}_${timestamp}.png`;
  const filepath = path.join(dir, filename);

  try {
    const screenshot = await driver.takeScreenshot();
    fs.writeFileSync(filepath, screenshot, 'base64');
    console.log(`    📱 Appium screenshot saved: ${filepath}`);
    return filepath;
  } catch (err) {
    console.warn(`[APPIUM] Screenshot failed: ${err.message}`);
    return null;
  }
}

/**
 * Wait for a specified number of milliseconds.
 * @param {number} ms
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Get the current device orientation.
 * @param {object} driver
 * @returns {Promise<string>}
 */
async function getOrientation(driver) {
  try {
    return await driver.getOrientation();
  } catch {
    return 'UNKNOWN';
  }
}

/**
 * Set device orientation.
 * @param {object} driver
 * @param {string} orientation - 'PORTRAIT' or 'LANDSCAPE'
 */
async function setOrientation(driver, orientation) {
  try {
    await driver.setOrientation(orientation);
    await sleep(1000);
    return true;
  } catch {
    return false;
  }
}

module.exports = {
  isAppiumAvailable,
  validateApk,
  createAppiumDriver,
  getContexts,
  switchToWebView,
  switchToNative,
  takeAppiumScreenshot,
  sleep,
  getOrientation,
  setOrientation,
  config
};
