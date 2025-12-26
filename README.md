# NFT Minting Platform - Complete Guide

## 📋 Project Overview
A full-stack NFT minting platform built on Ethereum blockchain with IPFS integration for decentralized storage.

**Key Features:**
- 🎨 NFT minting with custom metadata
- 📸 IPFS image & metadata storage via Pinata
- 🖼️ NFT gallery with management (view, burn)
- 👁️ Live preview before minting
- 🎯 Trait/attributes builder (background, level, custom)
- 🔗 Social sharing (copy link, Twitter, Facebook, QR code)
- 🦊 MetaMask wallet integration
- ⛓️ Multi-network support (Localhost, Sepolia, etc.)

---

## 🏗️ Architecture

### Smart Contract Layer
- **Contract:** `contracts/MyNFT.sol` (ERC-721 implementation)
- **Framework:** Hardhat with OpenZeppelin
- **Key Functions:**
  - `mint(string tokenURI)` - Mint new NFT with IPFS metadata URI
  - `tokensOfOwner(address)` - Get all NFTs owned by address
  - `burn(uint256 tokenId)` - Burn/delete NFT (owner only)

### Frontend Layer (React)
- **Service Pattern:** Separation of blockchain and IPFS logic
  - `services/blockchain.js` - All smart contract interactions
  - `services/ipfs.js` - Pinata API integration
- **Components:**
  - `WalletButton.js` - Wallet connection with network display
  - `MintForm.js` - NFT creation form with live preview
  - `NFTGallery.js` - Display owned NFTs with management
  - `ShareModal.js` - Social sharing with QR code generation

### Data Flow
```
User Upload Image → Pinata (IPFS) → Get Image CID
  → Create Metadata JSON → Pinata (IPFS) → Get Metadata CID
    → Call mint(metadataCID) → Smart Contract
      → Emit NFTMinted Event → Update UI
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+)
- MetaMask browser extension
- Pinata account (free tier: https://pinata.cloud)
- Alchemy or Infura account (for testnet deployment)

### Installation

1. **Install dependencies:**
```bash
npm install
cd frontend && npm install
```

2. **Configure environment variables:**

Root `.env`:
```bash
cp .env.example .env
# Edit .env with your keys:
# - PRIVATE_KEY (MetaMask wallet private key)
# - ALCHEMY_API_KEY (from Alchemy dashboard)
# - ETHERSCAN_API_KEY (for contract verification)
```

Frontend `.env.local`:
```bash
cd frontend
cp .env.example .env.local
# Edit .env.local with Pinata credentials:
# - REACT_APP_PINATA_API_KEY
# - REACT_APP_PINATA_SECRET_KEY
```

---

## 🛠️ Development Workflow

### 1. Local Development

**Terminal 1 - Start local blockchain:**
```bash
npx hardhat node
```
This starts a local Ethereum node at `http://127.0.0.1:8545` with 20 test accounts.

**Terminal 2 - Deploy contract:**
```bash
npm run deploy:localhost
```
This deploys `MyNFT` contract and saves ABI + address to `frontend/src/contracts/`.

**Terminal 3 - Start React app:**
```bash
npm run dev
# or: cd frontend && npm start
```
Opens frontend at `http://localhost:3000`.

**MetaMask Setup for Localhost:**
- Network: Localhost 8545
- Chain ID: 1337
- RPC URL: http://127.0.0.1:8545
- Import test account using private key from Hardhat node output

### 2. Testing Smart Contracts

```bash
# Run all tests
npx hardhat test

# Run with coverage
npx hardhat coverage

# Run specific test file
npx hardhat test test/MyNFT.test.js
```

**Test Structure (`test/MyNFT.test.js`):**
- Deployment tests (owner, name, symbol)
- Minting tests (token creation, URI storage, event emission)
- Token management (tokensOfOwner, totalSupply)
- Burning tests (owner authorization)

### 3. Testnet Deployment (Sepolia)

```bash
# Make sure .env has PRIVATE_KEY and ALCHEMY_API_KEY
npm run deploy:sepolia
```

**After deployment:**
- Save contract address from output
- Verify on Etherscan: `npx hardhat verify --network sepolia <CONTRACT_ADDRESS>`
- Fund wallet with Sepolia ETH: https://sepoliafaucet.com

---

## 📝 Code Patterns & Conventions

### Smart Contract Patterns

**1. ERC-721 with URI Storage:**
```solidity
// Use URIStorage for per-token metadata
contract MyNFT is ERC721URIStorage, Ownable {
    function mint(string memory tokenURI) public returns (uint256) {
        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();
        _safeMint(msg.sender, newTokenId);
        _setTokenURI(newTokenId, tokenURI);
        return newTokenId;
    }
}
```

**2. Event Emission for Frontend:**
```solidity
event NFTMinted(address indexed minter, uint256 indexed tokenId, string tokenURI);
// Frontend listens to events for real-time updates
```

### Frontend Patterns

**1. Service Layer Pattern:**
- Never call `ethers` directly in components
- Use `services/blockchain.js` for all contract interactions
- Use `services/ipfs.js` for all Pinata operations

**2. Error Handling with Toast:**
```javascript
const toastId = toast.loading('Processing...');
try {
    await someOperation();
    toast.success('Success!', { id: toastId });
} catch (error) {
    toast.error(`Failed: ${error.message}`, { id: toastId });
}
```

**3. Live Preview Pattern:**
```javascript
// Update preview in real-time as user types
useEffect(() => {
    if (imageFile) {
        const reader = new FileReader();
        reader.onloadend = () => setImagePreview(reader.result);
        reader.readAsDataURL(imageFile);
    }
}, [imageFile]);
```

**4. Metadata Standard (ERC-721):**
```json
{
  "name": "NFT Name",
  "description": "NFT Description",
  "image": "ipfs://QmHash...",
  "attributes": [
    { "trait_type": "Background", "value": "Blue" },
    { "trait_type": "Level", "value": "5" }
  ]
}
```

---

## 🔑 Critical Developer Knowledge

### IPFS URI Handling
- **Storage:** Use `ipfs://CID` format in smart contract
- **Display:** Convert to `https://gateway.pinata.cloud/ipfs/CID` in frontend
- **Helper:** `getIPFSUrl()` in `services/ipfs.js`

### Contract Address Injection
Deploy script automatically copies contract address and ABI to frontend:
```javascript
// scripts/deploy.js
fs.writeFileSync(
    contractsDir + "/contract-address.json",
    JSON.stringify({ MyNFT: address }, undefined, 2)
);
```

### Wallet Event Listeners
```javascript
// Handle account/network changes
onAccountsChanged(() => handleConnect());
onChainChanged(() => window.location.reload());
```

### Gas Optimization
- Use `_safeMint` (checks for receiver contract support)
- Batch operations when possible
- Use custom errors (Solidity 0.8.4+) instead of string reverts

---

## 🐛 Common Issues & Solutions

**1. "Contract not initialized" Error:**
- Ensure wallet is connected before calling contract functions
- Check if `deploy.js` has copied files to `frontend/src/contracts/`

**2. MetaMask Transaction Rejected:**
- User manually rejected → Show friendly error message
- Insufficient funds → Check wallet balance on block explorer
- Wrong network → Display network mismatch warning

**3. IPFS Image Not Loading:**
- Verify Pinata gateway is accessible
- Check image CID is correctly stored in metadata
- Use fallback placeholder on image error

**4. NFT Not Appearing in Gallery:**
- Wait for transaction confirmation (1-2 blocks)
- Click refresh button in gallery
- Check transaction status on Etherscan

---

## 📦 Project Structure
```
nft_mint_blockchain/
├── contracts/              # Solidity smart contracts
│   └── MyNFT.sol          # Main ERC-721 NFT contract
├── scripts/               # Deployment scripts
│   └── deploy.js          # Deploy & copy artifacts to frontend
├── test/                  # Contract tests
│   └── MyNFT.test.js      # Comprehensive contract tests
├── frontend/              # React application
│   ├── public/            # Static files
│   ├── src/
│   │   ├── components/    # React components
│   │   │   ├── WalletButton.js     # Wallet connection
│   │   │   ├── MintForm.js         # NFT creation form
│   │   │   ├── NFTGallery.js       # Display NFTs
│   │   │   └── ShareModal.js       # Social sharing
│   │   ├── services/      # Business logic layer
│   │   │   ├── blockchain.js       # Contract interactions
│   │   │   └── ipfs.js             # Pinata integration
│   │   ├── contracts/     # Auto-generated (from deploy script)
│   │   │   ├── MyNFT.json          # Contract ABI
│   │   │   └── contract-address.json
│   │   ├── App.js         # Main app component
│   │   ├── index.js       # React entry point
│   │   └── index.css      # Global styles
│   └── package.json
├── hardhat.config.js      # Hardhat configuration
├── package.json           # Project dependencies
└── .env                   # Environment variables (not committed)
```

---

## 🔐 Security Best Practices

1. **Never commit `.env` files** - Use `.env.example` as template
2. **Validate inputs** - Check file size, type before upload
3. **Test on testnet first** - Always deploy to Sepolia before mainnet
4. **Verify contracts** - Use Etherscan verification for transparency
5. **Access control** - `burn()` requires token ownership
6. **Use latest OpenZeppelin** - Keep dependencies updated

---

## 📚 Resources

- **Hardhat Docs:** https://hardhat.org/docs
- **OpenZeppelin Contracts:** https://docs.openzeppelin.com
- **Ethers.js:** https://docs.ethers.org
- **Pinata API:** https://docs.pinata.cloud
- **ERC-721 Standard:** https://eips.ethereum.org/EIPS/eip-721

---

**Note:** Update contract address in `frontend/src/contracts/contract-address.json` after each deployment.
