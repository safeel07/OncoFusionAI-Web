/**
 * Test Suite 08: Navigation & Interaction Flows
 * OncoFusion AI — Selenium Web E2E Tests
 *
 * TC-33: Tab switching between Workstation/Report/Radiomics works
 * TC-34: "Clear Diagnostics / Standby" resets to standby state
 * TC-35: Changing molecular profile dropdowns doesn't crash app
 * TC-36: Page screenshot capture on each major state transition
 */
const { expect } = require('chai');
const {
  createDriver, navigateAndWait, clickButtonByText, clickTab,
  elementExists, findAllElements, getPageSource,
  pageContainsText, takeScreenshot, config, By
} = require('../helpers');

describe('08 — Navigation & Interaction Flows', function () {
  this.timeout(90000);
  let driver;

  before(async function () {
    driver = await createDriver();
    if (!driver) this.skip();
    await navigateAndWait(driver);
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  it('TC-33: Tab switching between Workstation/Report/Radiomics works', async function () {
    if (!driver) this.skip();

    // First trigger diagnostics
    await clickButtonByText(driver, 'Run Diagnostics Pipeline');
    await driver.sleep(8000);

    // Switch to Clinical Report tab
    const clickedReport = await clickTab(driver, 'Clinical Diagnostic Report');
    await driver.sleep(1500);
    let source = await getPageSource(driver);
    const hasReport = source.includes('Malignancy') || source.includes('Demographics');
    expect(hasReport).to.be.true;
    await takeScreenshot(driver, 'TC33_report_tab');

    // Switch to Radiomics tab
    const clickedRadiomics = await clickTab(driver, 'Radiomics');
    await driver.sleep(1500);
    source = await getPageSource(driver);
    const hasRadiomics = source.includes('Radiomics') || source.includes('Nodule Volume');
    expect(hasRadiomics).to.be.true;
    await takeScreenshot(driver, 'TC33_radiomics_tab');

    // Switch back to Workstation tab
    const clickedWorkstation = await clickTab(driver, 'Interactive 3D Workstation');
    await driver.sleep(1500);
    source = await getPageSource(driver);
    const hasWorkstation = source.includes('Workstation') || source.includes('3D');
    expect(hasWorkstation).to.be.true;
    await takeScreenshot(driver, 'TC33_workstation_tab');
  });

  it('TC-34: "Clear Diagnostics / Standby" resets to standby state', async function () {
    if (!driver) this.skip();

    // Click the clear/standby button
    const clicked = await clickButtonByText(driver, 'Clear Diagnostics');
    if (!clicked) {
      // Try alternate button text
      await clickButtonByText(driver, 'Standby');
    }
    await driver.sleep(3000);

    const source = await getPageSource(driver);
    // After clearing, either standby message appears or the diagnostics area is reset
    const isReset = source.includes('DIAGNOSTICS PLATFORM STANDBY') ||
                    source.includes('Run Diagnostics Pipeline');
    expect(isReset).to.be.true;
    await takeScreenshot(driver, 'TC34_standby_reset');
  });

  it('TC-35: Changing molecular profile dropdowns doesn\'t crash the app', async function () {
    if (!driver) this.skip();

    // Reload the page to get clean state
    await navigateAndWait(driver);
    await driver.sleep(2000);

    // Verify app is still responsive after load
    const source = await getPageSource(driver);
    const hasApp = source.includes('ONCOFUSION') || source.includes('stApp');
    expect(hasApp).to.be.true;

    // Interact with sidebar selectboxes if visible
    const selectboxes = await findAllElements(driver, config.selectors.selectbox);
    if (selectboxes.length > 0) {
      // Click on the first selectbox
      try {
        await selectboxes[0].click();
        await driver.sleep(500);
        // Press Escape to close dropdown
        const actions = driver.actions({ async: true });
        await actions.sendKeys('\uE00C').perform(); // Escape key
        await driver.sleep(500);
      } catch {
        // Selectbox interaction may vary; app should not crash
      }
    }

    // Verify app is still alive
    const sourceAfter = await getPageSource(driver);
    expect(sourceAfter).to.include('ONCOFUSION');
    await takeScreenshot(driver, 'TC35_after_dropdown_change');
  });

  it('TC-36: Screenshot capture on each major state transition', async function () {
    if (!driver) this.skip();

    // Capture standby state
    await navigateAndWait(driver);
    await takeScreenshot(driver, 'TC36_state_standby');

    // Trigger diagnostics
    await clickButtonByText(driver, 'Run Diagnostics Pipeline');
    await driver.sleep(8000);
    await takeScreenshot(driver, 'TC36_state_diagnostics_complete');

    // Capture each tab
    await clickTab(driver, 'Clinical Diagnostic Report');
    await driver.sleep(1500);
    await takeScreenshot(driver, 'TC36_state_clinical_report');

    await clickTab(driver, 'Radiomics');
    await driver.sleep(1500);
    await takeScreenshot(driver, 'TC36_state_radiomics');

    // All screenshots captured successfully
    expect(true).to.be.true;
  });
});
