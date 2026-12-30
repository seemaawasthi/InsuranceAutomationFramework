import fs from 'node:fs';

const report = JSON.parse(
    fs.readFileSync('reports/results.json', 'utf8')
);

const passed = report.stats.expected;
const failed = report.stats.unexpected;
const skipped = report.stats.skipped;
const flaky = report.stats.flaky;

const total = passed + failed + skipped + flaky;
const duration = (report.stats.duration / 1000).toFixed(2);

const passRate = total > 0
    ? ((passed / total) * 100).toFixed(2)
    : '0.00';

const workers = report.config.workers;
const environment = process.env.CI ? 'CI/CD' : 'Local';

const summary = `
# Motor Insurance Automation Report

| Metric | Result |
|---|---:|
| Total Tests | ${total} |
| Passed | ${passed} |
| Failed | ${failed} |
| Skipped | ${skipped} |
| Flaky | ${flaky} |
| Pass Rate | ${passRate}% |
| Configured Workers | ${workers} |
| Environment | ${environment} |
| Duration | ${duration} seconds |
`;

fs.writeFileSync('reports/summary.md', summary);

console.log(summary);

if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(
        process.env.GITHUB_STEP_SUMMARY,
        summary
    );
}