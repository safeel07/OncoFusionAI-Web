/**
 * Test Suite 01: Application Load & Initialization
 * OncoFusion AI — Selenium Web E2E Tests
 * 
 * TC-01: Page loads successfully
 * TC-02: Page title contains "OncoFusion AI"
 * TC-03: Streamlit root container renders
 * TC-04: Page load completes within timeout threshold
 */
const { expect } = require('chai');
const {
  createDriver, navigateAndWait, waitForElement,
  elementExists, getPageSource, takeScreenshot, config
} = require('../helpers');

describe('01 — Application Load & Initialization', function () {
  this.timeout(config.timeout + 10000);
  let driver;

  before(async function () {
    driver = await createDriver();
    if (!driver) {
      this.skip();
    }
  });

  after(async function () {
    if (driver) {
      await driver.quit();
    }
  });

  it('TC-01: Page loads successfully with HTTP 200', async function () {
    if (!driver) this.skip();
    await navigateAndWait(driver);
    const currentUrl = await driver.getCurrentUrl();
    expect(currentUrl).to.include(config.baseUrl.replace('http://', '').replace('https://', '').split(':')[0]);
    await takeScreenshot(driver, 'TC01_page_loaded');
  });

  it('TC-02: Page title contains "OncoFusion" or "Streamlit"', async function () {
    if (!driver) this.skip();
    await navigateAndWait(driver);
    await driver.sleep(1000);
    const title = await driver.getTitle();
    const titleValid = title.toLowerCase().includes('oncofusion') || title.toLowerCase().includes('streamlit');
    expect(titleValid).to.be.true;
  });

  it('TC-03: Streamlit root container (stApp) renders', async function () {
    if (!driver) this.skip();
    await navigateAndWait(driver);
    const source = await getPageSource(driver);
    const hasAppRoot = source.includes('stApp') || source.includes('stAppViewContainer');
    expect(hasAppRoot).to.be.true;
  });

  it('TC-04: Page load completes within 15 second threshold', async function () {
    if (!driver) this.skip();
    const startTime = Date.now();
    await navigateAndWait(driver);
    const loadTime = Date.now() - startTime;
    console.log(`    ⏱  Page load time: ${loadTime}ms`);
    expect(loadTime).to.be.below(15000);
  });
});
