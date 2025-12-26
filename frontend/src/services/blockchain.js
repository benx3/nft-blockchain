import { ethers } from 'ethers';
import MyNFTArtifact from '../contracts/MyNFT.json';
import contractAddress from '../contracts/contract-address.json';

let provider;
let signer;
let contract;

/**
 * Connect to MetaMask wallet
 * @returns {Promise<Object>} Object containing address and network
 */
export const connectWallet = async () => {
  if (typeof window.ethereum === 'undefined') {
    throw new Error('MetaMask is not installed!');
  }

  try {
    // Request account access
    await window.ethereum.request({ method: 'eth_requestAccounts' });

    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();
    const address = await signer.getAddress();
    const network = await provider.getNetwork();

    // Initialize contract
    contract = new ethers.Contract(
      contractAddress.MyNFT,
      MyNFTArtifact.abi,
      signer
    );

    return {
      address,
      network: {
        name: network.name,
        chainId: Number(network.chainId),
      },
    };
  } catch (error) {
    console.error('Error connecting wallet:', error);
    throw error;
  }
};

/**
 * Get the current connected account
 * @returns {Promise<string|null>} The account address or null
 */
export const getCurrentAccount = async () => {
  if (typeof window.ethereum === 'undefined') {
    return null;
  }

  try {
    const accounts = await window.ethereum.request({ method: 'eth_accounts' });
    return accounts[0] || null;
  } catch (error) {
    console.error('Error getting current account:', error);
    return null;
  }
};

/**
 * Mint a new NFT
 * @param {string} tokenURI - The IPFS URI of the NFT metadata
 * @returns {Promise<Object>} Transaction receipt and token ID
 */
export const mintNFT = async (tokenURI) => {
  if (!contract) {
    throw new Error('Contract not initialized. Please connect wallet first.');
  }

  try {
    const fullURI = tokenURI.startsWith('ipfs://') ? tokenURI : `ipfs://${tokenURI}`;
    
    const tx = await contract.mint(fullURI);
    const receipt = await tx.wait();

    // Get the token ID from the event
    const event = receipt.logs.find(log => {
      try {
        return contract.interface.parseLog(log).name === 'NFTMinted';
      } catch {
        return false;
      }
    });

    if (!event) {
      console.error('NFTMinted event not found in receipt:', receipt);
      throw new Error('Failed to find NFTMinted event in transaction receipt');
    }

    const parsedEvent = contract.interface.parseLog(event);
    const tokenId = parsedEvent.args.tokenId;

    return {
      receipt,
      tokenId: Number(tokenId),
    };
  } catch (error) {
    console.error('Error minting NFT:', error);
    throw error;
  }
};

/**
 * Get all NFTs owned by an address
 * @param {string} address - The owner address
 * @returns {Promise<Array>} Array of token IDs
 */
export const getOwnedNFTs = async (address) => {
  if (!contract) {
    throw new Error('Contract not initialized. Please connect wallet first.');
  }

  try {
    const tokenIds = await contract.tokensOfOwner(address);
    return tokenIds.map(id => Number(id));
  } catch (error) {
    console.error('Error getting owned NFTs:', error);
    throw error;
  }
};

/**
 * Get the token URI for a specific token ID
 * @param {number} tokenId - The token ID
 * @returns {Promise<string>} The token URI
 */
export const getTokenURI = async (tokenId) => {
  if (!contract) {
    throw new Error('Contract not initialized. Please connect wallet first.');
  }

  try {
    const uri = await contract.tokenURI(tokenId);
    return uri;
  } catch (error) {
    console.error('Error getting token URI:', error);
    throw error;
  }
};

/**
 * Burn (delete) an NFT
 * @param {number} tokenId - The token ID to burn
 * @returns {Promise<Object>} Transaction receipt
 */
export const burnNFT = async (tokenId) => {
  if (!contract) {
    throw new Error('Contract not initialized. Please connect wallet first.');
  }

  try {
    const tx = await contract.burn(tokenId);
    const receipt = await tx.wait();
    return receipt;
  } catch (error) {
    console.error('Error burning NFT:', error);
    throw error;
  }
};

/**
 * Get total supply of NFTs
 * @returns {Promise<number>} Total supply
 */
export const getTotalSupply = async () => {
  if (!contract) {
    provider = new ethers.BrowserProvider(window.ethereum);
    contract = new ethers.Contract(
      contractAddress.MyNFT,
      MyNFTArtifact.abi,
      provider
    );
  }

  try {
    const supply = await contract.totalSupply();
    return Number(supply);
  } catch (error) {
    console.error('Error getting total supply:', error);
    throw error;
  }
};

/**
 * Listen for account changes
 * @param {Function} callback - Callback function to execute when account changes
 */
export const onAccountsChanged = (callback) => {
  if (typeof window.ethereum !== 'undefined') {
    window.ethereum.on('accountsChanged', callback);
  }
};

/**
 * Listen for network changes
 * @param {Function} callback - Callback function to execute when network changes
 */
export const onChainChanged = (callback) => {
  if (typeof window.ethereum !== 'undefined') {
    window.ethereum.on('chainChanged', callback);
  }
};
