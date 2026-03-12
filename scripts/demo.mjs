import fs from 'node:fs';
import crypto from 'node:crypto';

const policy = JSON.parse(fs.readFileSync(new URL('../docs/policy.json', import.meta.url), 'utf8'));
const logPath = new URL('../docs/conversationLog.md', import.meta.url);

function intentHash(intent) {
  return crypto.createHash('sha256').update(JSON.stringify(intent)).digest('hex');
}

function authorize(intent) {
  const now = Math.floor(Date.now() / 1000);
  if (now > policy.validUntil) return { ok: false, reason: 'expired' };
  if (!policy.allowlist.includes(intent.target.toLowerCase())) return { ok: false, reason: 'target not allowlisted' };
  if (intent.amount > policy.maxPerTx) return { ok: false, reason: 'over cap' };
  return { ok: true, reason: 'authorized' };
}

const intents = [
  { by: 'agent', target: policy.allowlist[0], amount: 0.08, token: 'ETH', note: 'pay API bill' },
  { by: 'agent', target: '0x000000000000000000000000000000000000dead', amount: 0.02, token: 'ETH', note: 'unknown receiver' },
  { by: 'agent', target: policy.allowlist[1], amount: 0.5, token: 'ETH', note: 'too large' }
];

const lines = ['# PayGuard Conversation Log', `\nGenerated: ${new Date().toISOString()}\n`];
for (const it of intents) {
  const h = intentHash(it);
  const decision = authorize(it);
  lines.push(`- intent: ${JSON.stringify(it)}`);
  lines.push(`  - intentHash: ${h}`);
  lines.push(`  - decision: ${decision.ok ? 'ALLOW' : 'DENY'} (${decision.reason})`);
}

fs.writeFileSync(logPath, lines.join('\n'));
console.log('demo complete:', logPath.pathname);
