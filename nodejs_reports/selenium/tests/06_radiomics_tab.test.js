/**
 * Test Suite 06: Quantitative Radiomics Tab
 * OncoFusion AI — Selenium Web E2E Tests
 *
 * TC-24: Nodule Volume metric card renders with mm³ unit
 * TC-25: Sphericity Index metric card is present
 * TC-26: Spiculation Border Entropy card renders
 * TC-27: Projected Doubling Time card is present
 * TC-28: Hounsfield Unit density histogram (Plotly chart) renders
 */
const { expect } = require('chai');
const {
  createDriver, navigateAndWait, clickButtonByText, clickTab,
  elementExists, getPageSource, takeScreenshot, config
} = require('../helpers');

describe('06 — Quantitative Radiomics & Density Profiling Tab', function () {
  this.timeout(60000);
  let driver;

  before(async function () {
    driver = await createDriver();
    if (!driver) this.skip();
    await navigateAndWait(driver);
    await clickButtonByText(driver, 'Run Diagnostics Pipeline');
    await driver.sleep(8000);
    await clickTab(driver, 'Radiomics');
    await driver.sleep(2000);
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  it('TC-24: Nodule Volume metric card renders with mm³ unit', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    expect(source).to.include('Nodule Volume');
    expect(source).to.include('mm');
    await takeScreenshot(driver, 'TC24_nodule_volume');
  });

  it('TC-25: Sphericity Index metric card is present', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    expect(source).to.include('Sphericity');
  });

  it('TC-26: Spiculation Border Entropy card renders', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    expect(source).to.include('Spiculation');
  });

  it('TC-27: Projected Doubling Time card is present', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    expect(source).to.include('Doubling Time');
    expect(source).to.include('Days');
  });

  it('TC-28: Hounsfield Unit density histogram (Plotly chart) renders', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    const hasHistogram = source.includes('Hounsfield') || source.includes('Density');
    expect(hasHistogram).to.be.true;

    const plotlyExists = await elementExists(driver, config.selectors.plotlyChart);
    const plotlyInSource = source.includes('plotly') || source.includes('js-plotly-plot');
    expect(plotlyExists || plotlyInSource).to.be.true;
    await takeScreenshot(driver, 'TC28_density_histogram');
  });
});
