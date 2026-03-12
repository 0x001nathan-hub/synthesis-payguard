import fs from 'node:fs';

const cfg = JSON.parse(fs.readFileSync(new URL('../docs/policy.json', import.meta.url), 'utf8'));

function check({ target, amount, now }) {
  if (now > cfg.validUntil) return { ok: false, reason: 'policy expired' };
  if (!cfg.allowlist.includes(target.toLowerCase())) return { ok: false, reason: 'target not allowlisted' };
  if (amount > cfg.maxPerTx) return { ok: false, reason: 'amount exceeds maxPerTx' };
  return { ok: true, reason: 'allowed' };
}

const sample = [
  { target: cfg.allowlist[0], amount: Number((cfg.maxPerTx * 0.8).toFixed(6)), now: Math.floor(Date.now()/1000) },
  { target: '0x000000000000000000000000000000000000dead', amount: 1, now: Math.floor(Date.now()/1000) },
  { target: cfg.allowlist[0], amount: cfg.maxPerTx + 1, now: Math.floor(Date.now()/1000) }
];

for (const x of sample) {
  console.log(x, '=>', check(x));
}
