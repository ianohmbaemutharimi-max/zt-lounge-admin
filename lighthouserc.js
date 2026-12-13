/**
 * ZT Lounge — Lighthouse Configuration
 *
 * Runs performance, accessibility, SEO and best-practices audits against
 * local development URLs. Outputs HTML and JSON reports to test-results/lighthouse/.
 */

const config = {
  settings: {
    onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    preset: 'desktop',
    formFactor: 'desktop',
    screenEmulation: {
      mobile: false,
      width: 1366,
      height: 768,
      deviceScaleFactor: 1,
      disabled: false,
    },
  },
  output: ['html', 'json'],
  reportFilename: 'lighthouse-report',
  outputDir: 'test-results/lighthouse',
  // Runs against local dev server (http://localhost:3000)
  // Artifacts saved to test-results/ which is gitignored
};

module.exports = config;