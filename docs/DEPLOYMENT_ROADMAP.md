# Deployment Roadmap

## Networks

X Layer Mainnet:

- Chain ID: `196`
- Native gas token: `OKB`
- RPC: `https://rpc.xlayer.tech`
- Alternate RPC: `https://xlayerrpc.okx.com`

X Layer Testnet:

- Chain ID: `1952`
- Native gas token: `OKB`
- RPC: `https://testrpc.xlayer.tech`

## Deployment Order

1. Build and test contracts locally.
2. Resolve a hook address with the required permission flags.
3. Deploy `CupFlowHook` to X Layer testnet first.
4. Initialize a Uniswap V4 pool using the hook address and `LPFeeLibrary.DYNAMIC_FEE_FLAG`.
5. Add minimal liquidity.
6. Execute a small swap to produce hook events.
7. Deploy frontend to Vercel.
8. Update README with:
   - Vercel URL
   - GitHub URL
   - Hook address
   - Pool ID/address data
   - Demo video

## Hook Flags

MVP flags:

- `afterInitialize`
- `afterAddLiquidity`
- `beforeSwap`
- `afterSwap`

The hook address must be calculated so the low bits match the enabled callback permissions expected by Uniswap V4.

## Local Verification

```bash
npm run contracts:build:local
npm run contracts:test:local
npm run frontend:build
```

## Foundry Deployment Script

Mainnet uses the official Uniswap V4 PoolManager on X Layer:

```bash
cd /Users/nickdanilov/Documents/Codex/2026-04-30/https-superteam-fun-https-superteam-fun/cupflow-guard/contracts
cp .env.example .env
# edit .env: PRIVATE_KEY, OKLINK_API_KEY, optional CUPFLOW_MANAGER_ADDRESS
source .env
forge script script/DeployCupFlow.s.sol:DeployCupFlow \
  --rpc-url "$XLAYER_MAINNET_RPC_URL" \
  --broadcast \
  --use ../.solc/solc-0.8.30 \
  -vvvv
```

Testnet requires a deployed Uniswap V4 PoolManager address on chain ID `1952`:

```bash
cd /Users/nickdanilov/Documents/Codex/2026-04-30/https-superteam-fun-https-superteam-fun/cupflow-guard/contracts
source .env
POOL_MANAGER_ADDRESS=<XLAYER_TESTNET_POOL_MANAGER> forge script script/DeployCupFlow.s.sol:DeployCupFlow \
  --rpc-url "$XLAYER_TESTNET_RPC_URL" \
  --broadcast \
  --use ../.solc/solc-0.8.30 \
  -vvvv
```

## Vercel Constraints

Frontend must not require private keys.

Required public env vars:

```bash
NEXT_PUBLIC_XLAYER_CHAIN_ID=1952
NEXT_PUBLIC_XLAYER_RPC_URL=https://testrpc.xlayer.tech
NEXT_PUBLIC_CUPFLOW_HOOK_ADDRESS=0x0000000000000000000000000000000000000000
NEXT_PUBLIC_POOL_MANAGER_ADDRESS=0x0000000000000000000000000000000000000000
```
