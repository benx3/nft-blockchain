# Quick Start Guide

This guide will get you from zero to running NFT minting platform in ~5 minutes.

## Prerequisites Checklist
- [ ] Node.js installed (v16+): `node --version`
- [ ] MetaMask browser extension installed
- [ ] Pinata account created (https://pinata.cloud - free tier)

## Step-by-Step Setup

### 1. Install Dependencies (2 minutes)

```bash
# Install root dependencies (Hardhat, OpenZeppelin)
npm install

# Install frontend dependencies (React, ethers.js)
cd frontend
npm install
cd ..
```

### 2. Configure Environment Variables (1 minute)

**Root directory - Create `.env`:**
```bash
cp .env.example .env
```

Edit `.env` (only needed for testnet deployment - skip for local dev):
```
PRIVATE_KEY=your_metamask_private_key_here
ALCHEMY_API_KEY=your_alchemy_key_here
```

**Frontend - Create `.env.local`:**
```bash
cd frontend
cp .env.example .env.local
```

Edit `frontend/.env.local` with your Pinata credentials:
1. Go to https://app.pinata.cloud/keys
2. Create new API key (give it admin permissions)
3. Copy API Key and API Secret
4. Add to `.env.local`:
```
REACT_APP_PINATA_API_KEY=your_pinata_api_key
REACT_APP_PINATA_SECRET_KEY=your_pinata_secret_key
```

### 3. Start Development (3 terminals - 2 minutes)

**Terminal 1 - Start Local Blockchain:**
```bash
npx hardhat node
```
✅ Keep this running. You'll see 20 test accounts with private keys.

**Terminal 2 - Deploy Smart Contract:**
```bash
npm run deploy:localhost
```
✅ Wait for "MyNFT deployed to: 0x..." message.

**Terminal 3 - Start React App:**
```bash
npm run dev
```
✅ Opens browser at http://localhost:3000

### 4. Configure MetaMask (1 minute)

1. Click MetaMask extension
2. Click network dropdown → Add Network → Add network manually
3. Enter:
   - **Network Name:** Localhost 8545
   - **RPC URL:** http://127.0.0.1:8545
   - **Chain ID:** 1337
   - **Currency Symbol:** ETH
4. Click "Save"
5. Import a test account:
   - Click account icon → Import Account
   - Copy any private key from Terminal 1 (starts with 0x...)
   - Paste and import
   - You now have 10000 test ETH!

### 5. Test the Platform

1. **Connect Wallet:**
   - Click "🦊 Connect Wallet" button
   - Approve MetaMask connection

2. **Mint Your First NFT:**
   - Click "📸" area to upload an image
   - Enter NFT name (e.g., "My First NFT")
   - Add description (optional)
   - Set background (e.g., "Blue")
   - Set level (e.g., "5")
   - See live preview update
   - Click "🚀 Mint NFT"
   - Approve transaction in MetaMask
   - Wait ~2 seconds for confirmation

3. **View in Gallery:**
   - Scroll down to "My NFT Gallery"
   - See your minted NFT displayed

4. **Test Sharing:**
   - Click "🔗 Share" on your NFT
   - Try "Copy Link", view QR code
   - Download QR code as PNG

5. **Test Management:**
   - Click "🔥 Burn" to delete NFT (requires confirmation)

## Troubleshooting

### "MetaMask is not installed"
- Install MetaMask extension: https://metamask.io/download/

### "Contract not initialized"
- Make sure you connected wallet first
- Check Terminal 2 shows successful deployment

### "Failed to upload to IPFS"
- Verify Pinata API keys in `frontend/.env.local`
- Check keys have upload permissions in Pinata dashboard

### Images not loading in gallery
- Wait a few seconds for IPFS propagation
- Click refresh button in gallery
- Check browser console for errors

### Transaction rejected
- Make sure you're on Localhost 8545 network in MetaMask
- Check you have test ETH in your account
- Don't reject the MetaMask popup!

## Next Steps

### Deploy to Sepolia Testnet

1. Get Sepolia ETH:
   - Visit https://sepoliafaucet.com
   - Enter your MetaMask address
   - Wait for free testnet ETH

2. Get Alchemy API Key:
   - Create account at https://www.alchemy.com
   - Create new app (Sepolia network)
   - Copy API key

3. Update `.env`:
```bash
PRIVATE_KEY=your_real_metamask_private_key
ALCHEMY_API_KEY=your_alchemy_api_key
```

4. Deploy:
```bash
npm run deploy:sepolia
```

5. Update MetaMask:
   - Switch to Sepolia Test Network
   - Reload frontend

6. Verify contract (optional):
```bash
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

## Commands Reference

```bash
# Development
npx hardhat node                    # Start local blockchain
npm run deploy:localhost            # Deploy to local
npm run dev                         # Start frontend (localhost:3000)

# Testing
npx hardhat test                    # Run all tests
npx hardhat test test/MyNFT.test.js # Run specific test
npx hardhat coverage                # Test coverage

# Testnet
npm run deploy:sepolia              # Deploy to Sepolia
npx hardhat verify --network sepolia <ADDRESS>  # Verify contract

# Frontend
cd frontend
npm start                           # Alternative to npm run dev
npm run build                       # Production build
```

## Project Structure

```
nft_mint_blockchain/
├── contracts/MyNFT.sol              # Smart contract
├── scripts/deploy.js                # Deployment script
├── test/MyNFT.test.js              # Contract tests
├── frontend/
│   ├── src/
│   │   ├── components/             # React UI components
│   │   ├── services/               # Blockchain & IPFS logic
│   │   └── contracts/              # Auto-generated (ABI, address)
│   └── .env.local                  # Pinata credentials
├── .env                            # Blockchain credentials
└── hardhat.config.js               # Network configuration
```

## Support

- **Documentation:** See [README.md](../README.md) for detailed info
- **Hardhat Docs:** https://hardhat.org/docs
- **React Docs:** https://react.dev
- **Ethers.js Docs:** https://docs.ethers.org

---

🎉 **Congratulations!** You now have a fully functional NFT minting platform running locally.
