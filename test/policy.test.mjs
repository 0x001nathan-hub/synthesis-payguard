import fs from 'node:fs';
import assert from 'node:assert/strict';

const cfg = JSON.parse(fs.readFileSync(new URL('../docs/policy.json', import.meta.url), 'utf8'));

function decide(target, amount, now) {
  if (now > cfg.validUntil) return 'expired';
  if (!cfg.allowlist.includes(target.toLowerCase())) return 'blocked_target';
  if (amount > cfg.maxPerTx) return 'over_cap';
  return 'allow';
}

const now = Math.floor(Date.now()/1000);
assert.equal(decide(cfg.allowlist[0], cfg.maxPerTx * 0.5, now), 'allow');
assert.equal(decide('0x000000000000000000000000000000000000dead', 0.01, now), 'blocked_target');
assert.equal(decide(cfg.allowlist[0], cfg.maxPerTx * 2, now), 'over_cap');
console.log('policy.test passed');
