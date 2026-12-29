import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from 'yaml';

const workflow = parse(
  readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8'),
);

test('Pages retries upload and deploy the same attempt-specific artifact', () => {
  const pages = workflow.jobs.pages;
  const upload = pages.steps.find((step) =>
    step.uses?.startsWith('actions/upload-pages-artifact@'),
  );
  const deploy = pages.steps.find((step) => step.uses?.startsWith('actions/deploy-pages@'));
  const wait = pages.steps.find((step) => step.name === 'Wait for Pages artifact metadata');

  assert.match(pages.env?.PAGES_ARTIFACT_NAME ?? '', /\bgithub\.run_attempt\b/);
  assert.equal(upload?.with?.name, '${{ env.PAGES_ARTIFACT_NAME }}');
  assert.equal(deploy?.with?.artifact_name, upload.with.name);
  assert.ok(wait, 'metadata must be checked before deployment');
  assert.ok(pages.steps.indexOf(upload) < pages.steps.indexOf(wait));
  assert.ok(pages.steps.indexOf(wait) < pages.steps.indexOf(deploy));
  assert.equal(pages.permissions.actions, 'read');
});

test('Pages deployment still requires browser validation and production smoke', () => {
  assert.equal(workflow.jobs.pages.needs, 'browser');
  assert.match(workflow.jobs.pages.if, /refs\/heads\/main/);
  assert.match(workflow.jobs.pages.if, /github\.event_name != 'pull_request'/);
  assert.equal(workflow.jobs['production-smoke'].needs, 'pages');
  assert.ok(workflow.jobs['production-rollback'].needs.includes('production-smoke'));
  assert.match(
    workflow.jobs['production-rollback'].if,
    /needs\.production-smoke\.result == 'failure'/,
  );
});
