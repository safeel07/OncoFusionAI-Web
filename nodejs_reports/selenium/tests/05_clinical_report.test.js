/**
 * Test Suite 05: Clinical Diagnostic Report Tab
 * OncoFusion AI — Selenium Web E2E Tests
 *
 * TC-20: Report tab shows malignancy risk percentage
 * TC-21: Demographics overview displays patient age and smoking history
 * TC-22: "Download Diagnostic Report" button is present
 * TC-23: Fleischner clinical outcome report text block renders
 */
const { expect } = require('chai');
const {
  createDriver, navigateAndWait, clickButtonByText, clickTab,
  elementExists, getPageSource, takeScreenshot, config
} = require('../helpers');

describe('05 — Clinical Diagnostic Report Tab', function () {
  this.timeout(60000);
  let driver;

  before(async function () {
    driver = await createDriver();
    if (!driver) this.skip();
    await navigateAndWait(driver);
    await clickButtonByText(driver, 'Run Diagnostics Pipeline');
    await driver.sleep(8000);
    await clickTab(driver, 'Clinical Diagnostic Report');
    await driver.sleep(2000);
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  it('TC-20: Report tab shows malignancy risk percentage', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    const hasRisk = source.includes('Malignancy') && source.includes('%');
    expect(hasRisk).to.be.true;
    await takeScreenshot(driver, 'TC20_malignancy_risk');
  });

  it('TC-21: Demographics overview displays patient age and smoking history', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    expect(source).to.include('Patient Age');
    expect(source).to.include('Smoking History');
  });

  it('TC-22: "Download Diagnostic Report" button is present', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    const hasDownload = source.includes('Download Diagnostic Report') ||
                        await elementExists(driver, config.selectors.downloadButton);
    expect(hasDownload).to.be.true;
  });

  it('TC-23: Fleischner clinical outcome report text block renders', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    const hasFleischner = source.includes('FLEISCHNER') || source.includes('Fleischner') || source.includes('CLINICAL OUTCOME');
    expect(hasFleischner).to.be.true;
    await takeScreenshot(driver, 'TC23_fleischner_report');
  });
});
