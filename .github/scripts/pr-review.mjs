import { execSync } from 'node:child_process';
import fs from 'node:fs';

const MARKER = '<!-- pr-quality-summary -->';
const MAX_DIFF_CHARS = 30000;
const DRY_RUN = process.argv.includes('--dry-run');

const LAYER_RULES = [
  { label: 'API (`src/api`)', match: (f) => f.startsWith('src/api/') || f === 'src/index.ts' || f.startsWith('src/cmd/') },
  { label: 'Domain (`src/domain`)', match: (f) => f.startsWith('src/domain/') },
  { label: 'Infrastructure (`src/infrastructure`)', match: (f) => f.startsWith('src/infrastructure/') },
  { label: 'Migrations (`migrations/`)', match: (f) => f.startsWith('migrations/') },
  { label: 'Config & Helpers (`src/config`, `src/helpers`)', match: (f) => f.startsWith('src/config/') || f.startsWith('src/helpers/') },
  { label: 'Tests (`__test__/`)', match: (f) => f.startsWith('__test__/') },
  { label: 'Docs, Guardrails & CI', match: () => true },
];

function runGit(command) {
  return execSync(command, { encoding: 'utf8', maxBuffer: 5 * 1024 * 1024 }).trim();
}

function resolveDiffRange() {
  const baseSha = process.env.BASE_SHA?.trim();
  if (baseSha) return `${baseSha}...HEAD`;

  const baseRef = process.env.BASE_REF?.trim();
  if (baseRef) return `origin/${baseRef}...HEAD`;

  return 'HEAD~1...HEAD';
}

function getChangedFiles(range) {
  const output = runGit(`git diff --name-only ${range} -- . ':(exclude)package-lock.json'`);
  return output ? output.split('\n').filter(Boolean) : [];
}

function getDiffContent(range) {
  return runGit(`git diff ${range} -- . ':(exclude)package-lock.json'`).slice(0, MAX_DIFF_CHARS);
}

function buildDeterministicSummary(files) {
  const groups = new Map(LAYER_RULES.map((rule) => [rule.label, []]));

  for (const file of files) {
    const rule = LAYER_RULES.find((item) => item.match(file));
    groups.get(rule.label).push(file);
  }

  const rows = [];
  for (const [label, list] of groups.entries()) {
    if (list.length === 0) continue;
    const preview = list.slice(0, 6).map((f) => `\`${f}\``).join(', ');
    const more = list.length > 6 ? ` (+${list.length - 6} more)` : '';
    rows.push(`| ${label} | ${list.length} | ${preview}${more} |`);
  }

  const hasAppChanges = files.some((f) => f.startsWith('src/'));
  const hasTestChanges = files.some((f) => f.startsWith('__test__/'));
  const testStatus = !hasAppChanges
    ? 'N/A (no `src/` changes)'
    : hasTestChanges
      ? 'Tests added/updated'
      : 'No test changes detected for modified `src/` files';

  const gateStatus = process.env.GATE_STATUS === 'failure' ? 'Failed (check workflow logs)' : 'Passed';

  return [
    '### Quality Gate & Change Summary',
    `- **Guardrails Status:** ${gateStatus}`,
    `- **Changed Files:** ${files.length} file(s)`,
    `- **Test Coverage Check:** ${testStatus}`,
    '',
    '| Layer | Count | Files |',
    '| :--- | :---: | :--- |',
    ...(rows.length > 0 ? rows : ['| _(none)_ | 0 | No non-lockfile changes |']),
  ].join('\n');
}

async function requestGeminiReview(diff) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return {
      status: 'skipped',
      body: '> ℹ️ **AI Review skipped:** Add `GEMINI_API_KEY` in *Repo Settings → Secrets and variables → Actions* to enable automated Gemini convention review.',
    };
  }

  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';
  const agentsRules = fs.readFileSync('AGENTS.md', 'utf8');
  const reviewGuide = fs.readFileSync('docs/guides/pr-review.md', 'utf8');

  const prompt = [
    'You are a Senior Backend Reviewer. Respond concisely in Thai using Markdown.',
    'Follow these repository rules and PR review format:',
    agentsRules,
    reviewGuide,
    'Also explicitly state whether new/modified services, repositories, adapters, validators, or helpers include tests.',
    '--- GIT DIFF ---',
    diff,
  ].join('\n\n');

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
  });

  if (!res.ok) {
    const errorText = (await res.text()).slice(0, 300);
    console.warn(`Gemini API failed (${res.status}): ${errorText}`);
    return {
      status: 'error',
      body: `> ⚠️ **AI Review unavailable:** Gemini API returned HTTP \`${res.status}\` (model: \`${model}\`). Check Actions logs for details.`,
    };
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!text) {
    return {
      status: 'error',
      body: '> ⚠️ **AI Review unavailable:** Gemini returned an empty response.',
    };
  }

  return { status: 'ok', body: `### AI Convention & Impact Review (\`${model}\`)\n\n${text}` };
}

function writeJobSummary(markdown) {
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (summaryPath) {
    fs.appendFileSync(summaryPath, `${markdown}\n`, 'utf8');
  }
}

async function upsertPrComment(markdown) {
  const token = process.env.GITHUB_TOKEN?.trim();
  const repo = process.env.GITHUB_REPOSITORY?.trim();
  const prNumber = process.env.PR_NUMBER?.trim();

  if (!token || !repo || !prNumber) {
    console.info('Skipping GitHub PR comment (missing GITHUB_TOKEN, GITHUB_REPOSITORY, or PR_NUMBER).');
    return;
  }

  const headers = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    'X-GitHub-Api-Version': '2022-11-28',
  };

  const listUrl = `https://api.github.com/repos/${repo}/issues/${prNumber}/comments?per_page=100`;
  const listRes = await fetch(listUrl, { headers });
  if (!listRes.ok) {
    throw new Error(`Failed to list PR comments (${listRes.status}): ${await listRes.text()}`);
  }

  const comments = await listRes.json();
  const existing = comments.find((c) => c.body?.includes(MARKER));
  const payload = JSON.stringify({ body: markdown });

  const targetUrl = existing
    ? `https://api.github.com/repos/${repo}/issues/comments/${existing.id}`
    : `https://api.github.com/repos/${repo}/issues/${prNumber}/comments`;
  const method = existing ? 'PATCH' : 'POST';

  const saveRes = await fetch(targetUrl, { method, headers, body: payload });
  if (!saveRes.ok) {
    throw new Error(`Failed to ${existing ? 'update' : 'create'} PR comment (${saveRes.status}): ${await saveRes.text()}`);
  }

  console.info(`PR summary comment ${existing ? 'updated' : 'created'} on #${prNumber}.`);
}

async function main() {
  const range = resolveDiffRange();
  const files = getChangedFiles(range);
  const diff = files.length > 0 ? getDiffContent(range) : '';

  const summarySection = buildDeterministicSummary(files);
  const aiSection = diff ? await requestGeminiReview(diff) : { status: 'skipped', body: '' };

  const markdown = [
    MARKER,
    '## PR Quality & Review Summary',
    '',
    summarySection,
    ...(aiSection.body ? ['', '---', '', aiSection.body] : []),
  ].join('\n');

  if (DRY_RUN) {
    console.log(markdown);
    return;
  }

  writeJobSummary(markdown);
  await upsertPrComment(markdown);
}

main().catch((error) => {
  console.error('PR summary script failed:', error.message);
  process.exitCode = 1;
});
