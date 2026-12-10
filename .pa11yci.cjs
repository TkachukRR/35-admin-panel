// pa11y-ci configuration: WCAG 2.2 AA with axe-core and HTML_CodeSniffer,
// against the locally served production build. CHROME_PATH lets CI reuse the
// browser preinstalled on the runner.
const base = process.env.PA11Y_BASE_URL ?? 'http://localhost:8080';

module.exports = {
  defaults: {
    standard: 'WCAG2AA',
    runners: ['axe', 'htmlcs'],
    timeout: 30000,
    // Wait for the mock API (2 s) to fill the users table.
    wait: 3000,
    // axe "incomplete" results (it could not compute the colors) are reported as warnings; confirmed violations stay errors.
    levelCapWhenNeedsReview: 'warning',
    chromeLaunchConfig: {
      ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
      args: ['--no-sandbox'],
    },
  },
  urls: [
    `${base}/`,
    // The edit form with the Delete and Save buttons and a message.
    {
      url: `${base}/`,
      actions: [
        'wait for element tbody tr[tabindex] to be visible',
        'click element tbody tr[tabindex]',
        'wait for element legend to be visible',
      ],
    },
  ],
};
