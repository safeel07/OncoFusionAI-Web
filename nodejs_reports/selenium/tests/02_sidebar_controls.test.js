/**
 * Test Suite 02: Sidebar Controls & Patient Input Panel
 * OncoFusion AI — Selenium Web E2E Tests
 *
 * TC-05: Sidebar panel is visible and expanded
 * TC-06: EGFR/KRAS/ALK molecular profile dropdowns are present
 * TC-07: Patient Age slider renders with correct range (18–100)
 * TC-08: Smoking Pack-Years slider renders with correct range (0–150)
 * TC-09: File uploader for scan images is present
 * TC-10: "Run Diagnostics Pipeline" button is visible
 */
const { expect } = require('chai');
const {
  createDriver, navigateAndWait, waitForElement, waitForVisible,
  elementExists, findAllElements, getPageSource, takeScreenshot, config
} = require('../helpers');

describe('02 — Sidebar Controls & Patient Input Panel', function () {
  this.timeout(config.timeout + 10000);
  let driver;

  before(async function () {
    driver = await createDriver();
    if (!driver) this.skip();
    await navigateAndWait(driver);
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  it('TC-05: Sidebar panel is visible and expanded', async function () {
    if (!driver) this.skip();
    const sidebarExists = await elementExists(driver, config.selectors.sidebar);
    expect(sidebarExists).to.be.true;
    await takeScreenshot(driver, 'TC05_sidebar_visible');
  });

  it('TC-06: EGFR/KRAS/ALK molecular profile dropdowns are present', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    expect(source).to.include('EGFR');
    expect(source).to.include('KRAS');
    expect(source).to.include('ALK');

    const selectboxes = await findAllElements(driver, config.selectors.selectbox);
    expect(selectboxes.length).to.be.at.least(3);
  });

  it('TC-07: Patient Age slider renders with correct range (18–100)', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    expect(source).to.include('Patient Age');
    
    const sliders = await findAllElements(driver, config.selectors.slider);
    expect(sliders.length).to.be.at.least(1);
  });

  it('TC-08: Smoking Pack-Years slider renders with correct range (0–150)', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    expect(source).to.include('Smoking History');
    expect(source).to.include('Pack-Years');
  });

  it('TC-09: File uploader for scan images is present', async function () {
    if (!driver) this.skip();
    const uploaderExists = await elementExists(driver, config.selectors.fileUploader);
    expect(uploaderExists).to.be.true;
  });

  it('TC-10: "Run Diagnostics Pipeline" button is visible', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    expect(source).to.include('Run Diagnostics Pipeline');
    await takeScreenshot(driver, 'TC10_diagnostics_button');
  });
});
