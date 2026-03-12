# PayGuard — Scoped Spending Guardrails for AI Agents

Synthesis 2026 submission (Theme: **Agents that pay**).

## What it solves
AI agents can execute payments, but humans need enforceable boundaries.
PayGuard adds on-chain controls:
- allowlisted recipients
- per-transaction spending cap
- policy expiry window
- auditable intent authorization events

## Architecture
- Smart contract: `contracts/AgentSpendGuard.sol`
- Off-chain policy validation demo: `scripts/check-policy.mjs`
- Demo run + collaboration log: `scripts/demo.mjs` -> `docs/conversationLog.md`

## Deployed contract (Base)
- Contract: `0x688C0E87bE4d978aEf67362Bdcf145db3611E836`
- Tx: `0x091d054203ebdfc91c4d5dd7a7eca2711ce144c835cd832fe54e1ad7561e7fb7`
- Explorer (tx): https://basescan.org/tx/0x091d054203ebdfc91c4d5dd7a7eca2711ce144c835cd832fe54e1ad7561e7fb7
- ✅ Verified Contract: https://basescan.org/address/0x688C0E87bE4d978aEf67362Bdcf145db3611E836#code

## Run demo
```bash
npm install
node scripts/check-policy.mjs
node scripts/demo.mjs
```

## Submission artifacts
- `docs/submission.md`
- `docs/conversationLog.md`
- `docs/deploy-base.json`
- `docs/abi.json`


## Demo Evidence
- Policy checker output: `docs/demo-check-output.txt`
- Demo run output: `docs/demo-run-output.txt`
- Human-agent decision log: `docs/conversationLog.md`

## Threat Model
PayGuard focuses on reducing these risks:
1. **Unauthorized recipient risk**: agent can only pay allowlisted targets.
2. **Overspending risk**: each payment is capped by `maxPerTx`.
3. **Stale-permission risk**: policy expires at `validUntil`.
4. **Black-box decision risk**: each approved intent emits audit events and logs.

## Limitations
- Current contract is an authorization guard; transfer execution is done by the caller flow.
- No daily/rolling quota yet (only per-transaction cap).
- No multi-sig owner policy yet.

## Minimal Tests
```bash
npm test
```
