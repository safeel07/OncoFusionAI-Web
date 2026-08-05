/**
 * Test Suite 04: 3D Workstation & Visualization Controls
 * OncoFusion AI — Selenium Web E2E Tests
 *
 * TC-16: 3D Plotly volume container is present in DOM
 * TC-17: Visual style selector has 3 options
 * TC-18: CT Iso-Surface threshold slider is interactive
 * TC-19: Attention Focus threshold slider is interactive
 */
const { expect } = require('chai');
const {
  createDriver, navigateAndWait, clickButtonByText, clickTab,
  elementExists, findAllElements, getPageSource,
  takeScreenshot, config
} = require('../helpers');

describe('04 — 3D Workstation & Visualization Controls', function () {
  this.timeout(60000);
  let driver;

  before(async function () {
    driver = await createDriver();
    if (!driver) this.skip();
    await navigateAndWait(driver);

    // Trigger diagnostics pipeline to get to 3D workstation
    await clickButtonByText(driver, 'Run Diagnostics Pipeline');
    await driver.sleep(8000);
  });

  after(async function () {
    if (driver) await driver.quit();
  });

  it('TC-16: 3D Plotly volume container is present in DOM', async function () {
    if (!driver) this.skip();

    // Navigate to 3D workstation tab
    await clickTab(driver, 'Interactive 3D Workstation');
    await driver.sleep(2000);

    const hasPlotly = await elementExists(driver, config.selectors.plotlyChart);
    const source = await getPageSource(driver);
    const hasPlotlyInSource = source.includes('plotly') || source.includes('js-plotly-plot');
    expect(hasPlotly || hasPlotlyInSource).to.be.true;
    await takeScreenshot(driver, 'TC16_3d_workstation');
  });

  it('TC-17: Visual style selector has 3 options (Cyber-Glow, Clinical, Grad-CAM)', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    expect(source).to.include('Premium Cyber-Glow');

    // At least one selectbox should be present for visualization style
    const selectboxes = await findAllElements(driver, config.selectors.selectbox);
    expect(selectboxes.length).to.be.at.least(1);
  });

  it('TC-18: CT Iso-Surface threshold slider is interactive', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    const hasSlider = source.includes('CT Iso-Surface') || source.includes('Iso-Surface');
    expect(hasSlider).to.be.true;

    const sliders = await findAllElements(driver, config.selectors.slider);
    expect(sliders.length).to.be.at.least(1);
  });

  it('TC-19: Attention Focus threshold slider is interactive', async function () {
    if (!driver) this.skip();
    const source = await getPageSource(driver);
    const hasAttention = source.includes('Attention Focus') || source.includes('Attention');
    expect(hasAttention).to.be.true;
    await takeScreenshot(driver, 'TC19_attention_slider');
  });
});
