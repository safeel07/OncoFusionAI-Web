/**
 * Test Suite M02: WebView Container Validation
 * OncoFusion AI — Appium Mobile E2E Tests (SEPARATE FOLDER)
 *
 * TC-M05: NATIVE_APP context is available
 * TC-M06: WEBVIEW context is available (WebView APK)
 * TC-M07: Can switch to WEBVIEW context
 * TC-M08: WebView URL loads the Streamlit dashboard content
 */
const { expect } = require('chai');
const {
  isAppiumAvailable, createAppiumDriver, getContexts,
  switchToWebView, switchToNative,
  takeAppiumScreenshot, sleep, config
} = require('../helpers');

describe('M02 — WebView Container Validation', function () {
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
      try { await driver.deleteSession(); } catch {}
    }
  });

  it('TC-M05: NATIVE_APP context is available', async function () {
    if (!driver) this.skip();
    const contexts = await getContexts(driver);
    console.log(`    📋 Available contexts: ${JSON.stringify(contexts)}`);
    expect(contexts).to.be.an('array');
    expect(contexts.length).to.be.above(0);
    expect(contexts).to.include(config.nativeContext);
  });

  it('TC-M06: WEBVIEW context is available (WebView APK)', async function () {
    if (!driver) this.skip();
    const contexts = await getContexts(driver);
    const hasWebView = contexts.some(c => c.startsWith(config.webviewContextPrefix));
    expect(hasWebView).to.be.true;
    await takeAppiumScreenshot(driver, 'TCM06_contexts');
  });

  it('TC-M07: Can switch to WEBVIEW context', async function () {
    if (!driver) this.skip();
    const switched = await switchToWebView(driver);
    expect(switched).to.be.true;

    // Switch back to native to verify bidirectional switching
    const switchedBack = await switchToNative(driver);
    expect(switchedBack).to.be.true;
  });

  it('TC-M08: WebView loads the Streamlit dashboard content', async function () {
    if (!driver) this.skip();
    const switched = await switchToWebView(driver);
    if (!switched) this.skip();

    await sleep(3000);

    // Once in WebView, we can use web-like commands
    let pageSource;
    try {
      pageSource = await driver.getPageSource();
    } catch {
      pageSource = '';
    }

    const hasContent = pageSource.includes('OncoFusion') ||
                       pageSource.includes('ONCOFUSION') ||
                       pageSource.includes('stApp') ||
                       pageSource.includes('Streamlit');
    expect(hasContent).to.be.true;

    await switchToNative(driver);
    await takeAppiumScreenshot(driver, 'TCM08_webview_content');
  });
});
