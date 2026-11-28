#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const HEADER_FILES = [
  'deploy/headers/nginx.conf',
  'deploy/headers/Caddyfile',
  'deploy/headers/vercel.json',
  'deploy/headers/netlify.toml',
  'deploy/headers/cloudflare._headers',
];

const REQUIRED_DIRECTIVES = [
  "default-src 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  'require-trusted-types-for',
];

const enforceFlag = process.argv.includes('--enforce');
const reportOnlyFlag = process.argv.includes('--report-only');

let hasErrors = false;

for (const relativePath of HEADER_FILES) {
  const fullPath = path.resolve(process.cwd(), relativePath);
  if (!fs.existsSync(fullPath)) {
    console.error(`Missing header config: ${relativePath}`);
    hasErrors = true;
    continue;
  }

  let content = fs.readFileSync(fullPath, 'utf8');

  if (enforceFlag) {
    content = content.replaceAll('Content-Security-Policy-Report-Only', 'Content-Security-Policy');
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`Enforced CSP in ${relativePath}`);
  } else if (reportOnlyFlag) {
    content = content.replace(
      /Content-Security-Policy(?!-Report-Only)/g,
      'Content-Security-Policy-Report-Only',
    );
    fs.writeFileSync(fullPath, content, 'utf8');
    console.log(`Switched CSP to Report-Only in ${relativePath}`);
  }

  for (const directive of REQUIRED_DIRECTIVES) {
    if (!content.includes(directive)) {
      console.error(`${relativePath} is missing required CSP directive: ${directive}`);
      hasErrors = true;
    }
  }

  if (content.includes("'unsafe-inline'") || content.includes("'unsafe-eval'")) {
    console.error(`${relativePath} contains unsafe CSP directive ('unsafe-inline' or 'unsafe-eval').`);
    hasErrors = true;
  }
}

if (hasErrors) {
  process.exit(1);
}

console.log(`CSP configuration check passed across ${HEADER_FILES.length} deployment targets.`);
