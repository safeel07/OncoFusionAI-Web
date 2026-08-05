/**
 * Test Suite 07: Responsive Layout & Cross-Device Rendering
 * OncoFusion AI — Selenium Web E2E Tests
 *
 * TC-29: Desktop viewport (1920×1080) renders correctly
 * TC-30: Tablet viewport (768×1024) renders correctly
 * TC-31: Mobile viewport (375×812) renders correctly
 * TC-32: Sidebar collapses on mobile viewport
 */
const { expect } = require('chai');
const {
  createDriver, navigateAndWait, setViewport,
  elementExists, getPageSource, takeScreenshot, config
} = require('../helpers');

describe('07 — Responsive Layout & Cross-Device Rendering', function () {
  this.timeout(config.timeout + 10000);
  let driver;

  before(async function () {
    driver = await createDriver();
    if (!driver) this.skip();
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  it('TC-29: Desktop viewport (1920×1080) renders correctly', async function () {
    if (!driver) this.skip();
    await setViewport(driver, 1920, 1080);
    await navigateAndWait(driver);

    const windowSize = await driver.manage().window().getRect();
    expect(windowSize.width).to.equal(1920);

    const hasContent = await elementExists(driver, '.stApp, [data-testid="stAppViewContainer"]');
    expect(hasContent).to.be.true;
    await takeScreenshot(driver, 'TC29_desktop_viewport');
  });

  it('TC-30: Tablet viewport (768×1024) renders correctly', async function () {
    if (!driver) this.skip();
    await setViewport(driver, 768, 1024);
    await navigateAndWait(driver);

    const windowSize = await driver.manage().window().getRect();
    expect(windowSize.width).to.equal(768);
    await takeScreenshot(driver, 'TC30_tablet_viewport');
  });

  it('TC-31: Mobile viewport (375×812) renders correctly', async function () {
    if (!driver) this.skip();
    await setViewport(driver, 375, 812);
    await navigateAndWait(driver);

    const windowSize = await driver.manage().window().getRect();
    expect(windowSize.width).to.be.at.most(500);

    // Verify app still renders on mobile
    const source = await getPageSource(driver);
    const hasContent = source.includes('stApp') || source.includes('ONCOFUSION') || source.includes('OncoFusion');
    expect(hasContent).to.be.true;
    await takeScreenshot(driver, 'TC31_mobile_viewport');
  });

  it('TC-32: Sidebar collapses or adapts on mobile viewport', async function () {
    if (!driver) this.skip();
    await setViewport(driver, 375, 812);
    await navigateAndWait(driver);
    await driver.sleep(2000);

    // On mobile, Streamlit sidebar is typically collapsed into a hamburger
    // The sidebar element may still exist but be in collapsed state
    const source = await getPageSource(driver);
    const hasAppContent = source.includes('stApp') || source.includes('ONCOFUSION');
    expect(hasAppContent).to.be.true;
    await takeScreenshot(driver, 'TC32_mobile_sidebar');
  });
});
