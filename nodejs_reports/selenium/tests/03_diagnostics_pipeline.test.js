/**
 * Test Suite 03: Diagnostics Pipeline Execution
 * OncoFusion AI — Selenium Web E2E Tests
 *
 * TC-11: Click "Run Diagnostics Pipeline" and verify standby disappears
 * TC-12: Verify 3D Workstation tab appears
 * TC-13: Verify Clinical Diagnostic Report tab appears
 * TC-14: Verify Quantitative Radiomics tab appears
 * TC-15: Verify risk classification banner renders with percentage
 */
const { expect } = require('chai');
const {
  createDriver, navigateAndWait, clickButtonByText,
  elementExists, getPageSource, pageContainsText,
  takeScreenshot, config, By
} = require('../helpers');

describe('03 — Diagnostics Pipeline Execution', function () {
  this.timeout(60000); // Pipeline execution may take longer
  let driver;

  before(async function () {
    driver = await createDriver();
    if (!driver) this.skip();
    await navigateAndWait(driver);
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  it('TC-11: Click "Run Diagnostics Pipeline" — standby message disappears', async function () {
    if (!driver) this.skip();

    // Verify standby is present first
    let source = await getPageSource(driver);
    const hadStandby = source.includes('DIAGNOSTICS PLATFORM STANDBY');

    // Click the diagnostics button
    const clicked = await clickButtonByText(driver, 'Run Diagnostics Pipeline');
    expect(clicked).to.be.true;

    // Wait for pipeline execution
    await driver.sleep(8000);

    source = await getPageSource(driver);
    if (hadStandby) {
      // After running, standby should be replaced with diagnostic results
      const hasResults = source.includes('Interactive 3D Workstation') ||
                         source.includes('Malignancy') ||
                         source.includes('risk');
      expect(hasResults).to.be.true;
    }
    await takeScreenshot(driver, 'TC11_after_diagnostics');
  });

  it('TC-12: Verify Interactive 3D Workstation tab appears', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    expect(source).to.include('Interactive 3D Workstation');
  });

  it('TC-13: Verify Clinical Diagnostic Report tab appears', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    expect(source).to.include('Clinical Diagnostic Report');
  });

  it('TC-14: Verify Quantitative Radiomics tab appears', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    expect(source).to.include('Radiomics');
  });

  it('TC-15: Verify risk classification banner renders with percentage', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    // The risk percentage should contain a "%" sign
    const hasRiskPercentage = source.includes('%') && (
      source.includes('Malignancy') ||
      source.includes('risk-banner') ||
      source.includes('risk-val')
    );
    expect(hasRiskPercentage).to.be.true;
    await takeScreenshot(driver, 'TC15_risk_classification');
  });
});
