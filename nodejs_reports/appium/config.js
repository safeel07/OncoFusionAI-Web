/**
 * Appium Mobile Test Configuration
 * OncoFusion AI — LUNG-NET.apk E2E Test Suite
 * 
 * SEPARATE FOLDER: All Appium tests live in nodejs_reports/appium/
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });
const path = require('path');

const config = {
  // Appium server connection
  appiumServerUrl: process.env.APPIUM_SERVER_URL || 'http://127.0.0.1:4723',

  // Path to the APK file
  apkPath: path.resolve(
    __dirname,
    process.env.APK_PATH || '../../LUNG-NET.apk'
  ),

  // Android desired capabilities
  capabilities: {
    platformName: process.env.PLATFORM_NAME || 'Android',
    'appium:automationName': process.env.AUTOMATION_NAME || 'UiAutomator2',
    'appium:deviceName': process.env.DEVICE_NAME || 'Android Emulator',
    'appium:noReset': true,
    'appium:autoGrantPermissions': true,
    'appium:newCommandTimeout': 120,
    'appium:adbExecTimeout': 60000
  },

  // Expected app identifiers
  expectedPackage: 'com.lungnet.app',
  expectedActivity: '.MainActivity',

  // Timeouts
  sessionTimeout: 30000,
  elementTimeout: 10000,
  pageLoadWait: 8000,

  // Screenshot output directory
  screenshotDir: path.resolve(__dirname, '..', 'output', 'screenshots', 'appium'),

  // WebView context prefix
  webviewContextPrefix: 'WEBVIEW',
  nativeContext: 'NATIVE_APP'
};

module.exports = config;
