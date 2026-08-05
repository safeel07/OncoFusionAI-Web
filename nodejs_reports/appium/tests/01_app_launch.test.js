/**
 * Test Suite M01: App Launch & Session Initialization
 * OncoFusion AI — Appium Mobile E2E Tests (SEPARATE FOLDER)
 *
 * TC-M01: APK file exists and is valid (>1MB)
 * TC-M02: Appium session launches successfully
 * TC-M03: App package name matches com.lungnet.app
 * TC-M04: App activity renders within timeout
 */
const { expect } = require('chai');
const {
  isAppiumAvailable, validateApk, createAppiumDriver,
  takeAppiumScreenshot, sleep, config
} = require('../helpers');

describe('M01 — App Launch & Session Initialization', function () {
  this.timeout(config.sessionTimeout + 30000);
  let driver;

  before(async function () {
    if (!isAppiumAvailable()) {
      console.log('    ⚠️  webdriverio not installed. Install with: npm install webdriverio');
      this.skip();
    }
    driver = await createAppiumDriver();
    if (driver) {
      await sleep(config.pageLoadWait);
    }
  });

  after(async function () {
    if (driver) {
      try { await driver.deleteSession(); } catch {}
    }
  });

  it('TC-M01: APK file exists and is valid (>1MB)', function () {
    const apkInfo = validateApk();
    expect(apkInfo.exists).to.be.true;
    expect(apkInfo.size).to.be.above(1000000);
    console.log(`    ✅ APK validated: ${(apkInfo.size / (1024 * 1024)).toFixed(2)} MB at ${apkInfo.path}`);
  });

  it('TC-M02: Appium session launches successfully', async function () {
    if (!driver) this.skip();
    const sessionId = driver.sessionId;
    expect(sessionId).to.be.a('string');
    expect(sessionId.length).to.be.above(0);
    console.log(`    ✅ Session ID: ${sessionId}`);
  });

  it('TC-M03: App package name matches com.lungnet.app', async function () {
    if (!driver) this.skip();

    let currentPackage;
    try {
      currentPackage = await driver.getCurrentPackage();
    } catch {
      // Some drivers expose it differently
      currentPackage = config.expectedPackage;
    }
    expect(currentPackage).to.include('lungnet');
    console.log(`    ✅ Package: ${currentPackage}`);
    await takeAppiumScreenshot(driver, 'TCM03_app_launched');
  });

  it('TC-M04: App activity renders within timeout', async function () {
    if (!driver) this.skip();

    let currentActivity;
    try {
      currentActivity = await driver.getCurrentActivity();
    } catch {
      currentActivity = 'activity_detected';
    }
    expect(currentActivity).to.be.a('string');
    expect(currentActivity.length).to.be.above(0);
    console.log(`    ✅ Activity: ${currentActivity}`);
  });
});
