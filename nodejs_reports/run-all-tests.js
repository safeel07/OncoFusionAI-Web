/**
 * Unified Test Runner & Report Orchestrator
 * OncoFusion AI — E2E Test Suite
 * 
 * Master script that:
 * 1. Runs all Selenium web tests via Mocha programmatically
 * 2. Runs all Appium mobile tests via Mocha programmatically
 * 3. Collects results into unified JSON
 * 4. Generates the Excel analysis report
 * 5. Prints a console summary
 */
const Mocha = require('mocha');
const path = require('path');
const fs = require('fs');
const { generateExcelReport } = require('./reports/excel-generator');

// ─── Configuration ───
const SELENIUM_TEST_DIR = path.resolve(__dirname, 'selenium', 'tests');
const APPIUM_TEST_DIR = path.resolve(__dirname, 'appium', 'tests');
const OUTPUT_DIR = path.resolve(__dirname, 'output');

// Ensure output directories exist
[OUTPUT_DIR, path.join(OUTPUT_DIR, 'screenshots', 'selenium'), path.join(OUTPUT_DIR, 'screenshots', 'appium')].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

/**
 * Run a set of test files using Mocha programmatically.
 * @param {string} testDir - Directory containing test files
 * @param {string} label - Label for console output (e.g., "Selenium", "Appium")
 * @param {number} timeout - Test timeout in ms
 * @returns {Promise<object[]>} Array of test result objects
 */
function runMochaTests(testDir, label, timeout = 30000) {
  return new Promise((resolve) => {
    const results = [];
    const mocha = new Mocha({
      timeout,
      reporter: 'spec',
      color: true
    });

    // Discover and add test files
    if (fs.existsSync(testDir)) {
      const testFiles = fs.readdirSync(testDir)
        .filter(f => f.endsWith('.test.js'))
        .sort();

      testFiles.forEach(file => {
        mocha.addFile(path.join(testDir, file));
      });

      console.log(`\n${'═'.repeat(66)}`);
      console.log(`  ${label.toUpperCase()} E2E TESTS — ${testFiles.length} test file(s) discovered`);
      console.log(`${'═'.repeat(66)}\n`);
    } else {
      console.log(`\n⚠️  Test directory not found: ${testDir}`);
      resolve(results);
      return;
    }

    const runner = mocha.run((failures) => {
      console.log(`\n${label}: ${failures} failure(s)\n`);
    });

    runner.on('test end', (test) => {
      const result = {
        title: test.title,
        name: test.title,
        fullTitle: test.fullTitle(),
        suite: test.parent ? test.parent.title : '',
        category: label,
        framework: label,
        status: test.isPassed() ? 'PASSED' : (test.isPending() ? 'SKIPPED' : 'FAILED'),
        duration: test.duration ? test.duration / 1000 : 0,
        error: test.err ? test.err.message : null,
        details: test.err ? test.err.message : (test.isPassed() ? 'Test executed successfully.' : 'Test skipped.')
      };
      results.push(result);
    });

    runner.on('end', () => {
      resolve(results);
    });
  });
}

/**
 * Print a formatted console summary.
 */
function printSummary(seleniumResults, appiumResults) {
  const allResults = [...seleniumResults, ...appiumResults];
  const total = allResults.length;
  const passed = allResults.filter(r => r.status === 'PASSED').length;
  const failed = allResults.filter(r => r.status === 'FAILED').length;
  const skipped = allResults.filter(r => r.status === 'SKIPPED').length;
  const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : '0.0';

  console.log('\n' + '━'.repeat(66));
  console.log('  ONCOFUSION AI — UNIFIED E2E TEST EXECUTION SUMMARY');
  console.log('━'.repeat(66));
  console.log(`  📊 Total Tests    : ${total}`);
  console.log(`  ✅ Passed         : ${passed}`);
  console.log(`  ❌ Failed         : ${failed}`);
  console.log(`  ⏭️  Skipped        : ${skipped}`);
  console.log(`  📈 Pass Rate      : ${passRate}%`);
  console.log('─'.repeat(66));
  console.log(`  🌐 Selenium Web   : ${seleniumResults.length} tests (${seleniumResults.filter(r => r.status === 'PASSED').length} passed)`);
  console.log(`  📱 Appium Mobile  : ${appiumResults.length} tests (${appiumResults.filter(r => r.status === 'PASSED').length} passed)`);
  console.log('━'.repeat(66));

  if (failed > 0) {
    console.log('\n  ⚠️  FAILED TESTS:');
    allResults.filter(r => r.status === 'FAILED').forEach(r => {
      console.log(`    ❌ ${r.fullTitle || r.title}`);
      if (r.error) console.log(`       Error: ${r.error}`);
    });
    console.log('');
  }
}

/**
 * Main execution function.
 */
async function main() {
  console.log('\n🚀 OncoFusion AI — Unified E2E Test Runner Starting...\n');
  const startTime = Date.now();

  // 1. Run Selenium Web Tests
  const seleniumResults = await runMochaTests(SELENIUM_TEST_DIR, 'Selenium Web', 30000);

  // 2. Run Appium Mobile Tests
  const appiumResults = await runMochaTests(APPIUM_TEST_DIR, 'Appium Mobile', 60000);

  // 3. Save unified JSON results
  const unifiedResults = {
    title: 'OncoFusion AI — Unified E2E Test Execution Report',
    timestamp: new Date().toISOString(),
    duration: ((Date.now() - startTime) / 1000).toFixed(2),
    selenium: seleniumResults,
    appium: appiumResults,
    summary: {
      total: seleniumResults.length + appiumResults.length,
      passed: [...seleniumResults, ...appiumResults].filter(r => r.status === 'PASSED').length,
      failed: [...seleniumResults, ...appiumResults].filter(r => r.status === 'FAILED').length,
      skipped: [...seleniumResults, ...appiumResults].filter(r => r.status === 'SKIPPED').length
    }
  };

  const jsonPath = path.join(OUTPUT_DIR, 'test-results.json');
  fs.writeFileSync(jsonPath, JSON.stringify(unifiedResults, null, 2));
  console.log(`\n📄 JSON results saved: ${jsonPath}`);

  // 4. Generate Excel report
  try {
    const excelPath = await generateExcelReport(unifiedResults, OUTPUT_DIR);
    console.log(`📊 Excel report generated: ${excelPath}`);
  } catch (err) {
    console.error(`⚠️  Excel report generation failed: ${err.message}`);
  }

  // 5. Print summary
  printSummary(seleniumResults, appiumResults);

  // Exit with appropriate code
  const failureCount = unifiedResults.summary.failed;
  process.exit(failureCount > 0 ? 1 : 0);
}

// Execute
main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
