import fs from 'node:fs';
import solc from 'solc';
import { ethers } from 'ethers';

const source = fs.readFileSync('./contracts/AgentSpendGuard.sol', 'utf8');
const input = {
  language: 'Solidity',
  sources: { 'AgentSpendGuard.sol': { content: source } },
  settings: { outputSelection: { '*': { '*': ['abi', 'evm.bytecode'] } } }
};

const output = JSON.parse(solc.compile(JSON.stringify(input)));
if (output.errors) {
  const fatal = output.errors.filter(e => e.severity === 'error');
  if (fatal.length) {
    console.error(fatal.map(e => e.formattedMessage).join('\n'));
    process.exit(1);
  }
}

const c = output.contracts['AgentSpendGuard.sol']['AgentSpendGuard'];
const abi = c.abi;
const bytecode = '0x' + c.evm.bytecode.object;

const pk = process.env.DEPLOYER_PRIVATE_KEY;
if (!pk) throw new Error('DEPLOYER_PRIVATE_KEY missing');

const rpc = process.env.BASE_RPC_URL || 'https://mainnet.base.org';
const provider = new ethers.JsonRpcProvider(rpc);
const wallet = new ethers.Wallet(pk, provider);

const balance = await provider.getBalance(wallet.address);
console.log('deployer', wallet.address, 'balance', ethers.formatEther(balance));

const agent = process.env.AGENT_ADDR || wallet.address;
const maxPerTx = ethers.parseEther(process.env.MAX_PER_TX_ETH || '0.01');
const validUntil = BigInt(Math.floor(Date.now()/1000) + 30*24*3600);

const factory = new ethers.ContractFactory(abi, bytecode, wallet);
const contract = await factory.deploy(agent, maxPerTx, validUntil, { gasLimit: 1500000 });
console.log('tx', contract.deploymentTransaction().hash);
await contract.waitForDeployment();
const addr = await contract.getAddress();
console.log('contract', addr);

fs.writeFileSync('./docs/deploy-base.json', JSON.stringify({
  network: 'base',
  rpc,
  deployer: wallet.address,
  contract: addr,
  txHash: contract.deploymentTransaction().hash,
  explorer: `https://basescan.org/tx/${contract.deploymentTransaction().hash}`,
  deployedAt: new Date().toISOString()
}, null, 2));

fs.writeFileSync('./docs/abi.json', JSON.stringify(abi, null, 2));
