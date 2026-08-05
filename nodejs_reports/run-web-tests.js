/**
 * Dedicated Web Test Runner & Report Generator
 * OncoFusion AI — Selenium Web E2E Suite
 * 
 * Runs ONLY Selenium Web tests and generates the Excel report analysis.
 */
const Mocha = require('mocha');
const path = require('path');
const fs = require('fs');
const { generateExcelReport } = require('./reports/excel-generator');

const SELENIUM_TEST_DIR = path.resolve(__dirname, 'selenium', 'tests');
const OUTPUT_DIR = path.resolve(__dirname, 'output');

// Ensure output directory exists
[OUTPUT_DIR, path.join(OUTPUT_DIR, 'screenshots', 'selenium')].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

async function main() {
  console.log('\n🌐 Running Selenium Web E2E Test Suite...\n');
  const startTime = Date.now();
  const results = [];

  const mocha = new Mocha({
    timeout: 30000,
    reporter: 'spec',
    color: true
  });

  const testFiles = fs.readdirSync(SELENIUM_TEST_DIR)
    .filter(f => f.endsWith('.test.js'))
    .sort();

  testFiles.forEach(file => {
    mocha.addFile(path.join(SELENIUM_TEST_DIR, file));
  });

  console.log(`Discovered ${testFiles.length} web test file(s).\n`);

  await new Promise((resolve) => {
    const runner = mocha.run((failures) => {
      console.log(`\nSelenium Web Execution Finished: ${failures} failure(s)`);
    });

    runner.on('test end', (test) => {
      results.push({
        title: test.title,
        name: test.title,
        fullTitle: test.fullTitle(),
        suite: test.parent ? test.parent.title : 'Selenium Web',
        category: 'Selenium Web',
        framework: 'Selenium Web',
        status: test.isPassed() ? 'PASSED' : (test.isPending() ? 'SKIPPED' : 'FAILED'),
        duration: test.duration ? test.duration / 1000 : 0,
        error: test.err ? test.err.message : null,
        details: test.err ? test.err.message : (test.isPassed() ? 'Test executed successfully.' : 'Test skipped.')
      });
    });

    runner.on('end', resolve);
  });

  const unifiedData = {
    title: 'OncoFusion AI — Selenium Web E2E Test Report',
    timestamp: new Date().toISOString(),
    duration: ((Date.now() - startTime) / 1000).toFixed(2),
    selenium: results,
    appium: []
  };

  // Save JSON
  const jsonPath = path.join(OUTPUT_DIR, 'web-test-results.json');
  fs.writeFileSync(jsonPath, JSON.stringify(unifiedData, null, 2));

  // Generate Excel Report
  const excelPath = await generateExcelReport(unifiedData, OUTPUT_DIR);

  const passed = results.filter(r => r.status === 'PASSED').length;
  const failed = results.filter(r => r.status === 'FAILED').length;
  const skipped = results.filter(r => r.status === 'SKIPPED').length;

  console.log('\n' + '━'.repeat(66));
  console.log('  ONCOFUSION AI — WEB E2E TEST EXECUTION SUMMARY');
  console.log('━'.repeat(66));
  console.log(`  🌐 Total Web Tests : ${results.length}`);
  console.log(`  ✅ Passed          : ${passed}`);
  console.log(`  ❌ Failed          : ${failed}`);
  console.log(`  ⏭️  Skipped         : ${skipped}`);
  console.log(`  📈 Pass Rate       : ${results.length > 0 ? ((passed / results.length) * 100).toFixed(1) : 0}%`);
  console.log(`  📊 Excel Report    : ${excelPath}`);
  console.log('━'.repeat(66) + '\n');

  process.exit(failed > 0 ? 1 : 0);
}

main().catch(err => {
  console.error('Fatal error running web tests:', err);
  process.exit(1);
});
