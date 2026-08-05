/**
 * Selenium Web Test Configuration
 * OncoFusion AI — E2E Test Suite
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '..', '.env') });

const config = {
  // Base URL for the Streamlit web application
  baseUrl: process.env.TEST_BASE_URL || 'http://localhost:8501',

  // Run Chrome in headless mode (no visible browser window)
  headless: (process.env.HEADLESS || 'true').toLowerCase() === 'true',

  // Maximum time to wait for elements (ms)
  timeout: parseInt(process.env.BROWSER_TIMEOUT, 10) || 15000,

  // Page load timeout (ms)
  pageLoadTimeout: 20000,

  // Implicit wait for element discovery (ms)
  implicitWait: 5000,

  // Viewport presets for responsive testing
  viewports: {
    desktop: { width: 1920, height: 1080 },
    tablet: { width: 768, height: 1024 },
    mobile: { width: 375, height: 812 }
  },

  // Screenshot output directory
  screenshotDir: require('path').resolve(__dirname, '..', 'output', 'screenshots', 'selenium'),

  // Streamlit-specific selectors & identifiers
  selectors: {
    appRoot: '[data-testid="stAppViewContainer"]',
    sidebar: '[data-testid="stSidebar"]',
    mainContent: '[data-testid="stMain"]',
    selectbox: '[data-testid="stSelectbox"]',
    slider: '[data-testid="stSlider"]',
    fileUploader: '[data-testid="stFileUploader"]',
    button: 'button[kind="secondary"]',
    tabs: '[data-testid="stTabs"]',
    tabButton: 'button[role="tab"]',
    plotlyChart: '.js-plotly-plot',
    markdown: '[data-testid="stMarkdown"]',
    downloadButton: '[data-testid="stDownloadButton"]',
    toast: '[data-testid="stToast"]'
  }
};

module.exports = config;
