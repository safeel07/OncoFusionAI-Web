/**
 * Excel Report Generator
 * OncoFusion AI — E2E Test Analysis Report
 * 
 * Generates a professional multi-sheet Excel workbook with:
 * - Sheet 1: Executive Summary
 * - Sheet 2: Selenium Web Test Results
 * - Sheet 3: Appium Mobile Test Results
 * - Sheet 4: Analysis Dashboard
 */
const ExcelJS = require('exceljs');
const path = require('path');
const fs = require('fs');

// ─── Color Palette ───
const COLORS = {
  headerBg: 'FF0F172A',
  headerFont: 'FFF8FAFC',
  accentCyan: 'FF06B6D4',
  accentBlue: 'FF38BDF8',
  passed: 'FF059669',
  passedBg: 'FF022C22',
  passedFont: 'FFA7F3D0',
  failed: 'FFDC2626',
  failedBg: 'FF450A0A',
  failedFont: 'FFFEE2E2',
  skipped: 'FFD97706',
  skippedBg: 'FF451A03',
  skippedFont: 'FFFEF3C7',
  cardBg: 'FF1E293B',
  bodyBg: 'FF0B0E17',
  textPrimary: 'FFE2E8F0',
  textSecondary: 'FF94A3B8',
  borderColor: 'FF334155',
  white: 'FFFFFFFF',
  black: 'FF000000'
};

/**
 * Generate the Excel report from test results.
 * @param {object} results - Test results object with selenium and appium arrays
 * @param {string} [outputDir] - Output directory for the Excel file
 * @returns {Promise<string>} Path to generated Excel file
 */
async function generateExcelReport(results, outputDir) {
  const outDir = outputDir || path.resolve(__dirname, '..', 'output');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const outputPath = path.join(outDir, process.env.EXCEL_REPORT_NAME || 'oncofusion_test_report.xlsx');
  const workbook = new ExcelJS.Workbook();

  workbook.creator = 'OncoFusion AI E2E Test Suite';
  workbook.created = new Date();
  workbook.modified = new Date();

  const allTests = [
    ...(results.selenium || []).map(t => ({ ...t, framework: 'Selenium Web' })),
    ...(results.appium || []).map(t => ({ ...t, framework: 'Appium Mobile' }))
  ];

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SHEET 1: Executive Summary
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const summarySheet = workbook.addWorksheet('Executive Summary', {
    properties: { tabColor: { argb: COLORS.accentCyan } }
  });

  // Compute statistics
  const totalTests = allTests.length;
  const passedTests = allTests.filter(t => t.status === 'PASSED').length;
  const failedTests = allTests.filter(t => t.status === 'FAILED').length;
  const skippedTests = allTests.filter(t => t.status === 'SKIPPED').length;
  const passRate = totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(1) : '0.0';
  const totalDuration = allTests.reduce((sum, t) => sum + (t.duration || 0), 0).toFixed(2);

  const seleniumCount = (results.selenium || []).length;
  const appiumCount = (results.appium || []).length;
  const seleniumPassed = (results.selenium || []).filter(t => t.status === 'PASSED').length;
  const appiumPassed = (results.appium || []).filter(t => t.status === 'PASSED').length;

  // Column widths
  summarySheet.columns = [
    { width: 5 },
    { width: 35 },
    { width: 25 },
    { width: 25 },
    { width: 25 },
    { width: 5 }
  ];

  // Title row
  summarySheet.mergeCells('B2:E2');
  const titleCell = summarySheet.getCell('B2');
  titleCell.value = 'ONCOFUSION AI — E2E TEST EXECUTION REPORT';
  titleCell.font = { size: 18, bold: true, color: { argb: COLORS.accentCyan } };
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerBg } };

  // Subtitle
  summarySheet.mergeCells('B3:E3');
  const subtitleCell = summarySheet.getCell('B3');
  subtitleCell.value = `Selenium Web + Appium Mobile | Generated: ${new Date().toISOString()}`;
  subtitleCell.font = { size: 10, color: { argb: COLORS.textSecondary } };
  subtitleCell.alignment = { horizontal: 'center' };
  subtitleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerBg } };

  // Summary Cards Row
  const summaryData = [
    { label: 'TOTAL TESTS', value: totalTests, color: COLORS.accentBlue },
    { label: 'PASSED', value: passedTests, color: COLORS.passed },
    { label: 'FAILED', value: failedTests, color: COLORS.failed },
    { label: 'SKIPPED', value: skippedTests, color: COLORS.skipped }
  ];

  let col = 2; // Column B
  for (const card of summaryData) {
    const valueCell = summarySheet.getCell(5, col);
    valueCell.value = card.value;
    valueCell.font = { size: 28, bold: true, color: { argb: card.color } };
    valueCell.alignment = { horizontal: 'center', vertical: 'middle' };
    valueCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.cardBg } };
    valueCell.border = createBorder();

    const labelCell = summarySheet.getCell(6, col);
    labelCell.value = card.label;
    labelCell.font = { size: 9, bold: true, color: { argb: COLORS.textSecondary } };
    labelCell.alignment = { horizontal: 'center' };
    labelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.cardBg } };
    labelCell.border = createBorder();

    col++;
  }

  // Pass Rate and Duration
  const passRateCell = summarySheet.getCell('B8');
  passRateCell.value = `Pass Rate: ${passRate}%`;
  passRateCell.font = { size: 14, bold: true, color: { argb: parseFloat(passRate) >= 80 ? COLORS.passed : COLORS.failed } };

  const durationCell = summarySheet.getCell('D8');
  durationCell.value = `Total Duration: ${totalDuration}s`;
  durationCell.font = { size: 14, color: { argb: COLORS.textPrimary } };

  // Framework breakdown
  summarySheet.getCell('B10').value = 'Framework Breakdown';
  summarySheet.getCell('B10').font = { size: 13, bold: true, color: { argb: COLORS.accentCyan } };

  const breakdownHeaders = ['Framework', 'Total', 'Passed', 'Pass Rate'];
  breakdownHeaders.forEach((h, i) => {
    const cell = summarySheet.getCell(11, i + 2);
    cell.value = h;
    cell.font = { bold: true, size: 10, color: { argb: COLORS.headerFont } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerBg } };
    cell.border = createBorder();
  });

  // Selenium row
  const selData = ['Selenium Web', seleniumCount, seleniumPassed, seleniumCount > 0 ? `${((seleniumPassed / seleniumCount) * 100).toFixed(1)}%` : '0%'];
  selData.forEach((val, i) => {
    const cell = summarySheet.getCell(12, i + 2);
    cell.value = val;
    cell.font = { size: 10, color: { argb: COLORS.textPrimary } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.cardBg } };
    cell.border = createBorder();
  });

  // Appium row
  const appData = ['Appium Mobile', appiumCount, appiumPassed, appiumCount > 0 ? `${((appiumPassed / appiumCount) * 100).toFixed(1)}%` : '0%'];
  appData.forEach((val, i) => {
    const cell = summarySheet.getCell(13, i + 2);
    cell.value = val;
    cell.font = { size: 10, color: { argb: COLORS.textPrimary } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.cardBg } };
    cell.border = createBorder();
  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SHEET 2: Selenium Web Test Results
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const seleniumSheet = workbook.addWorksheet('Selenium Web Tests', {
    properties: { tabColor: { argb: COLORS.accentBlue } }
  });
  createTestResultsSheet(seleniumSheet, results.selenium || [], 'Selenium Web E2E Test Results');

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SHEET 3: Appium Mobile Test Results
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const appiumSheet = workbook.addWorksheet('Appium Mobile Tests', {
    properties: { tabColor: { argb: COLORS.skipped } }
  });
  createTestResultsSheet(appiumSheet, results.appium || [], 'Appium Mobile E2E Test Results');

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // SHEET 4: Analysis Dashboard
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  const analysisSheet = workbook.addWorksheet('Analysis Dashboard', {
    properties: { tabColor: { argb: COLORS.passed } }
  });
  createAnalysisDashboard(analysisSheet, allTests, results);

  // Write workbook to file
  await workbook.xlsx.writeFile(outputPath);
  console.log(`\n📊 Excel report generated: ${outputPath}`);
  return outputPath;
}

/**
 * Create a detailed test results sheet.
 */
function createTestResultsSheet(sheet, tests, title) {
  sheet.columns = [
    { width: 5 },
    { width: 8 },
    { width: 50 },
    { width: 15 },
    { width: 15 },
    { width: 25 },
    { width: 60 }
  ];

  // Title
  sheet.mergeCells('B1:G1');
  const titleCell = sheet.getCell('B1');
  titleCell.value = title;
  titleCell.font = { size: 16, bold: true, color: { argb: COLORS.accentCyan } };
  titleCell.alignment = { horizontal: 'left', vertical: 'middle' };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerBg } };

  // Headers
  const headers = ['#', 'Test Name', 'Status', 'Duration (s)', 'Suite', 'Details / Error'];
  headers.forEach((h, i) => {
    const cell = sheet.getCell(3, i + 2);
    cell.value = h;
    cell.font = { bold: true, size: 10, color: { argb: COLORS.headerFont } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerBg } };
    cell.alignment = { horizontal: 'center', vertical: 'middle' };
    cell.border = createBorder();
  });

  // Data rows
  tests.forEach((test, idx) => {
    const row = idx + 4;
    const rowData = [
      idx + 1,
      test.title || test.name || `Test ${idx + 1}`,
      test.status || 'UNKNOWN',
      test.duration ? test.duration.toFixed(3) : '0.000',
      test.suite || test.category || '',
      test.error || test.details || (test.status === 'PASSED' ? 'Test executed successfully.' : '')
    ];

    rowData.forEach((val, col) => {
      const cell = sheet.getCell(row, col + 2);
      cell.value = val;
      cell.font = { size: 10, color: { argb: COLORS.textPrimary } };
      cell.alignment = { vertical: 'middle', wrapText: col === 5 };

      // Conditional formatting for status column
      if (col === 2) {
        const status = String(val).toUpperCase();
        if (status === 'PASSED') {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.passedBg } };
          cell.font = { size: 10, bold: true, color: { argb: COLORS.passedFont } };
        } else if (status === 'FAILED') {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.failedBg } };
          cell.font = { size: 10, bold: true, color: { argb: COLORS.failedFont } };
        } else if (status === 'SKIPPED') {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.skippedBg } };
          cell.font = { size: 10, bold: true, color: { argb: COLORS.skippedFont } };
        }
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
      } else {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: idx % 2 === 0 ? COLORS.bodyBg : COLORS.cardBg } };
      }

      cell.border = createBorder();
    });
  });

  // Summary footer
  const footerRow = tests.length + 5;
  const passed = tests.filter(t => t.status === 'PASSED').length;
  const failed = tests.filter(t => t.status === 'FAILED').length;
  const skipped = tests.filter(t => t.status === 'SKIPPED').length;

  sheet.mergeCells(footerRow, 2, footerRow, 7);
  const footerCell = sheet.getCell(footerRow, 2);
  footerCell.value = `Total: ${tests.length} | Passed: ${passed} | Failed: ${failed} | Skipped: ${skipped} | Pass Rate: ${tests.length > 0 ? ((passed / tests.length) * 100).toFixed(1) : 0}%`;
  footerCell.font = { size: 11, bold: true, color: { argb: COLORS.accentCyan } };
  footerCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerBg } };
  footerCell.border = createBorder();
}

/**
 * Create the analysis dashboard sheet.
 */
function createAnalysisDashboard(sheet, allTests, results) {
  sheet.columns = [
    { width: 5 },
    { width: 30 },
    { width: 20 },
    { width: 20 },
    { width: 20 },
    { width: 20 },
    { width: 25 }
  ];

  // Title
  sheet.mergeCells('B1:G1');
  const titleCell = sheet.getCell('B1');
  titleCell.value = 'TEST ANALYSIS DASHBOARD';
  titleCell.font = { size: 16, bold: true, color: { argb: COLORS.accentCyan } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerBg } };

  // ── Aggregation by Suite ──
  sheet.getCell('B3').value = 'Aggregation by Test Suite';
  sheet.getCell('B3').font = { size: 13, bold: true, color: { argb: COLORS.accentBlue } };

  const suiteHeaders = ['Suite Name', 'Total', 'Passed', 'Failed', 'Skipped', 'Pass Rate'];
  suiteHeaders.forEach((h, i) => {
    const cell = sheet.getCell(4, i + 2);
    cell.value = h;
    cell.font = { bold: true, size: 10, color: { argb: COLORS.headerFont } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.headerBg } };
    cell.alignment = { horizontal: 'center' };
    cell.border = createBorder();
  });

  // Group tests by suite
  const suiteMap = {};
  allTests.forEach(t => {
    const suite = t.suite || t.category || t.framework || 'Unknown';
    if (!suiteMap[suite]) suiteMap[suite] = { total: 0, passed: 0, failed: 0, skipped: 0 };
    suiteMap[suite].total++;
    if (t.status === 'PASSED') suiteMap[suite].passed++;
    else if (t.status === 'FAILED') suiteMap[suite].failed++;
    else suiteMap[suite].skipped++;
  });

  let row = 5;
  Object.entries(suiteMap).forEach(([suite, stats]) => {
    const rate = stats.total > 0 ? ((stats.passed / stats.total) * 100).toFixed(1) + '%' : '0%';
    const rowData = [suite, stats.total, stats.passed, stats.failed, stats.skipped, rate];
    rowData.forEach((val, i) => {
      const cell = sheet.getCell(row, i + 2);
      cell.value = val;
      cell.font = { size: 10, color: { argb: COLORS.textPrimary } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.cardBg } };
      cell.alignment = { horizontal: i === 0 ? 'left' : 'center' };
      cell.border = createBorder();
    });
    row++;
  });

  // ── Performance Metrics ──
  row += 2;
  sheet.getCell(`B${row}`).value = 'Performance Metrics';
  sheet.getCell(`B${row}`).font = { size: 13, bold: true, color: { argb: COLORS.accentBlue } };
  row++;

  const durations = allTests.map(t => t.duration || 0).filter(d => d > 0);
  const avgDuration = durations.length > 0 ? (durations.reduce((a, b) => a + b, 0) / durations.length).toFixed(3) : '0.000';
  const maxDuration = durations.length > 0 ? Math.max(...durations).toFixed(3) : '0.000';
  const minDuration = durations.length > 0 ? Math.min(...durations).toFixed(3) : '0.000';
  const totalDuration = durations.reduce((a, b) => a + b, 0).toFixed(2);

  const perfMetrics = [
    ['Average Test Duration', `${avgDuration}s`],
    ['Fastest Test', `${minDuration}s`],
    ['Slowest Test', `${maxDuration}s`],
    ['Total Execution Time', `${totalDuration}s`],
    ['Tests Per Second', durations.length > 0 && parseFloat(totalDuration) > 0 ? (durations.length / parseFloat(totalDuration)).toFixed(2) : 'N/A']
  ];

  perfMetrics.forEach(([label, value]) => {
    const labelCell = sheet.getCell(row, 2);
    labelCell.value = label;
    labelCell.font = { size: 10, color: { argb: COLORS.textSecondary } };
    labelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.cardBg } };
    labelCell.border = createBorder();

    const valueCell = sheet.getCell(row, 3);
    valueCell.value = value;
    valueCell.font = { size: 10, bold: true, color: { argb: COLORS.textPrimary } };
    valueCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.cardBg } };
    valueCell.border = createBorder();

    row++;
  });

  // ── Failed Tests Detail ──
  const failedTests = allTests.filter(t => t.status === 'FAILED');
  if (failedTests.length > 0) {
    row += 2;
    sheet.getCell(`B${row}`).value = 'Failed Tests — Root Cause Analysis';
    sheet.getCell(`B${row}`).font = { size: 13, bold: true, color: { argb: COLORS.failed } };
    row++;

    const failHeaders = ['Test Name', 'Framework', 'Duration', 'Error Details'];
    failHeaders.forEach((h, i) => {
      const cell = sheet.getCell(row, i + 2);
      cell.value = h;
      cell.font = { bold: true, size: 10, color: { argb: COLORS.headerFont } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.failedBg } };
      cell.border = createBorder();
    });
    row++;

    failedTests.forEach(test => {
      const failData = [
        test.title || test.name || 'Unknown',
        test.framework || 'Unknown',
        test.duration ? `${test.duration.toFixed(3)}s` : 'N/A',
        test.error || test.details || 'No error details'
      ];
      failData.forEach((val, i) => {
        const cell = sheet.getCell(row, i + 2);
        cell.value = val;
        cell.font = { size: 10, color: { argb: COLORS.failedFont } };
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.failedBg } };
        cell.alignment = { wrapText: i === 3 };
        cell.border = createBorder();
      });
      row++;
    });
  }

  // ── Execution Metadata ──
  row += 2;
  sheet.getCell(`B${row}`).value = 'Execution Metadata';
  sheet.getCell(`B${row}`).font = { size: 13, bold: true, color: { argb: COLORS.accentBlue } };
  row++;

  const metadata = [
    ['Report Generated', new Date().toISOString()],
    ['Node.js Version', process.version],
    ['Platform', `${process.platform} (${process.arch})`],
    ['Test Framework', 'Mocha + Chai'],
    ['Web Driver', 'Selenium WebDriver (ChromeDriver)'],
    ['Mobile Driver', 'Appium (UiAutomator2)'],
    ['Report Format', 'Excel (ExcelJS)']
  ];

  metadata.forEach(([label, value]) => {
    const labelCell = sheet.getCell(row, 2);
    labelCell.value = label;
    labelCell.font = { size: 10, color: { argb: COLORS.textSecondary } };
    labelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.bodyBg } };
    labelCell.border = createBorder();

    const valueCell = sheet.getCell(row, 3);
    sheet.mergeCells(row, 3, row, 5);
    valueCell.value = value;
    valueCell.font = { size: 10, color: { argb: COLORS.textPrimary } };
    valueCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: COLORS.bodyBg } };
    valueCell.border = createBorder();

    row++;
  });
}

/**
 * Create border styling.
 */
function createBorder() {
  return {
    top: { style: 'thin', color: { argb: COLORS.borderColor } },
    left: { style: 'thin', color: { argb: COLORS.borderColor } },
    bottom: { style: 'thin', color: { argb: COLORS.borderColor } },
    right: { style: 'thin', color: { argb: COLORS.borderColor } }
  };
}

// ─── CLI Entrypoint ───
if (require.main === module) {
  // When run directly, read from a JSON file if available
  const jsonPath = path.resolve(__dirname, '..', 'output', 'test-results.json');
  let results = { selenium: [], appium: [] };

  if (fs.existsSync(jsonPath)) {
    try {
      results = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
    } catch {
      console.warn('Could not parse test-results.json. Generating empty report.');
    }
  } else {
    console.log('No test-results.json found. Generating report with sample data...');
    // Sample data for standalone testing
    results = {
      selenium: [
        { title: 'TC-01: Page loads successfully', status: 'PASSED', duration: 2.345, suite: '01 — App Load', details: 'Test executed successfully.' },
        { title: 'TC-02: Page title contains OncoFusion', status: 'PASSED', duration: 1.123, suite: '01 — App Load', details: 'Test executed successfully.' }
      ],
      appium: [
        { title: 'TC-M01: APK file exists', status: 'PASSED', duration: 0.012, suite: 'M01 — App Launch', details: 'Test executed successfully.' },
        { title: 'TC-M02: Appium session launches', status: 'SKIPPED', duration: 0.0, suite: 'M01 — App Launch', details: 'Appium server not running.' }
      ]
    };
  }

  generateExcelReport(results).then(p => {
    console.log(`Report saved to: ${p}`);
  }).catch(err => {
    console.error('Error generating report:', err);
    process.exit(1);
  });
}

module.exports = { generateExcelReport };
