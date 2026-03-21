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

// X Layer Mainnet RPC
const rpc = 'https://xlayerrpc.okx.com';
const provider = new ethers.JsonRpcProvider(rpc, undefined, {
  staticNetwork: ethers.Network.from(196)
});
const wallet = new ethers.Wallet(pk, provider);

const balance = await provider.getBalance(wallet.address);
console.log('Deployer:', wallet.address);
console.log('Network: X Layer Mainnet');
console.log('Balance:', ethers.formatEther(balance), 'OKB');

if (balance === 0n) {
  throw new Error('Insufficient balance on X Layer Mainnet to deploy.');
}

const agent = process.env.AGENT_ADDR || wallet.address;
const maxPerTx = ethers.parseEther('0.01'); // 默认单笔 0.01 OKB
const validUntil = BigInt(Math.floor(Date.now()/1000) + 30*24*3600);

console.log('Deploying contract...');
const factory = new ethers.ContractFactory(abi, bytecode, wallet);

// X Layer gas 可能会有波动，这里手动获取一下并设置一个合理的 limit
const feeData = await provider.getFeeData();
const contract = await factory.deploy(agent, maxPerTx, validUntil, { 
    gasLimit: 1500000,
    maxFeePerGas: feeData.maxFeePerGas,
    maxPriorityFeePerGas: feeData.maxPriorityFeePerGas
});

const txHash = contract.deploymentTransaction().hash;
console.log('Transaction Hash:', txHash);
console.log('Waiting for confirmation...');

await contract.waitForDeployment();
const addr = await contract.getAddress();
console.log('SUCCESS!');
console.log('Contract Address:', addr);
console.log('Explorer:', `https://www.okx.com/explorer/xlayer/tx/${txHash}`);

// 保存部署元数据
fs.writeFileSync('./docs/deploy-xlayer.json', JSON.stringify({
  network: 'xlayer',
  rpc,
  deployer: wallet.address,
  contract: addr,
  txHash: txHash,
  explorer: `https://www.okx.com/explorer/xlayer/tx/${txHash}`,
  deployedAt: new Date().toISOString()
}, null, 2));
