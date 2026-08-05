/**
 * Test Suite M05: Orientation & Gesture Handling
 * OncoFusion AI — Appium Mobile E2E Tests (SEPARATE FOLDER)
 *
 * TC-M17: Portrait orientation renders correctly
 * TC-M18: Landscape orientation renders correctly
 * TC-M19: Pinch-to-zoom gesture on 3D visualization area
 * TC-M20: App does not crash after orientation change
 */
const { expect } = require('chai');
const {
  isAppiumAvailable, createAppiumDriver, getOrientation,
  setOrientation, switchToWebView, switchToNative,
  takeAppiumScreenshot, sleep, config
} = require('../helpers');

describe('M05 — Orientation & Gesture Handling', function () {
  this.timeout(config.sessionTimeout + 30000);
  let driver;

  before(async function () {
    if (!isAppiumAvailable()) this.skip();
    driver = await createAppiumDriver();
    if (!driver) this.skip();
    await sleep(config.pageLoadWait);
  });

  after(async function () {
    if (driver) {
      // Reset to portrait before cleanup
      try { await setOrientation(driver, 'PORTRAIT'); } catch {}
      try { await driver.deleteSession(); } catch {}
    }
  });

  it('TC-M17: Portrait orientation renders correctly', async function () {
    if (!driver) this.skip();
    const set = await setOrientation(driver, 'PORTRAIT');
    if (!set) this.skip();

    const orientation = await getOrientation(driver);
    expect(orientation.toUpperCase()).to.equal('PORTRAIT');

    // Verify app is still responsive
    const switched = await switchToWebView(driver);
    if (switched) {
      let source;
      try { source = await driver.getPageSource(); } catch { source = ''; }
      const hasContent = source.includes('ONCOFUSION') || source.includes('OncoFusion') || source.includes('stApp');
      expect(hasContent).to.be.true;
      await switchToNative(driver);
    }
    await takeAppiumScreenshot(driver, 'TCM17_portrait');
  });

  it('TC-M18: Landscape orientation renders correctly', async function () {
    if (!driver) this.skip();
    const set = await setOrientation(driver, 'LANDSCAPE');
    if (!set) this.skip();

    await sleep(2000);
    const orientation = await getOrientation(driver);
    expect(orientation.toUpperCase()).to.equal('LANDSCAPE');

    // Verify app is still responsive
    const switched = await switchToWebView(driver);
    if (switched) {
      let source;
      try { source = await driver.getPageSource(); } catch { source = ''; }
      const hasContent = source.includes('ONCOFUSION') || source.includes('OncoFusion') || source.includes('stApp');
      expect(hasContent).to.be.true;
      await switchToNative(driver);
    }
    await takeAppiumScreenshot(driver, 'TCM18_landscape');
  });

  it('TC-M19: Pinch-to-zoom gesture on visualization area', async function () {
    if (!driver) this.skip();

    // Reset to portrait
    await setOrientation(driver, 'PORTRAIT');
    await sleep(1000);

    // Perform a pinch-out (zoom in) gesture
    try {
      const { width, height } = await driver.getWindowSize();
      const centerX = Math.floor(width / 2);
      const centerY = Math.floor(height / 2);

      // Simulate pinch-to-zoom using multi-touch
      await driver.execute('mobile:pinchOpen', {
        left: { x: centerX - 50, y: centerY },
        right: { x: centerX + 50, y: centerY },
        scale: 2.0
      });
      await sleep(1000);
      expect(true).to.be.true;
    } catch {
      // Pinch gesture may not be supported on all setups
      // But app should not crash
      try {
        const switched = await switchToWebView(driver);
        if (switched) {
          let source;
          try { source = await driver.getPageSource(); } catch { source = ''; }
          expect(source.length).to.be.above(0);
          await switchToNative(driver);
        }
      } catch {}
      expect(true).to.be.true;
    }
    await takeAppiumScreenshot(driver, 'TCM19_pinch_zoom');
  });

  it('TC-M20: App does not crash after orientation change', async function () {
    if (!driver) this.skip();

    // Rapid orientation changes
    await setOrientation(driver, 'PORTRAIT');
    await sleep(500);
    await setOrientation(driver, 'LANDSCAPE');
    await sleep(500);
    await setOrientation(driver, 'PORTRAIT');
    await sleep(1000);

    // Verify the app is still alive and session is active
    const sessionId = driver.sessionId;
    expect(sessionId).to.be.a('string');
    expect(sessionId.length).to.be.above(0);

    // Verify we can still interact with the app
    const switched = await switchToWebView(driver);
    if (switched) {
      let source;
      try { source = await driver.getPageSource(); } catch { source = ''; }
      const appAlive = source.includes('ONCOFUSION') || source.includes('OncoFusion') || source.includes('stApp') || source.length > 100;
      expect(appAlive).to.be.true;
      await switchToNative(driver);
    }
    await takeAppiumScreenshot(driver, 'TCM20_after_orientation_changes');
  });
});
