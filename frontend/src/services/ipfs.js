import axios from 'axios';

const PINATA_API_KEY = process.env.REACT_APP_PINATA_API_KEY;
const PINATA_SECRET_KEY = process.env.REACT_APP_PINATA_SECRET_KEY;
const PINATA_JWT = process.env.REACT_APP_PINATA_JWT;

// Get authentication headers for Pinata API
const getPinataHeaders = (isFormData = false) => {
  // Prefer JWT if available (newer method)
  if (PINATA_JWT) {
    return {
      'Authorization': `Bearer ${PINATA_JWT}`,
      ...(isFormData ? {} : { 'Content-Type': 'application/json' })
    };
  }
  
  // Fallback to API key/secret (older method)
  return {
    'pinata_api_key': PINATA_API_KEY,
    'pinata_secret_api_key': PINATA_SECRET_KEY,
    ...(isFormData ? {} : { 'Content-Type': 'application/json' })
  };
};

/**
 * Upload an image file to IPFS via Pinata
 * @param {File} file - The image file to upload
 * @returns {Promise<string>} The IPFS hash (CID)
 */
export const uploadImageToPinata = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const metadata = JSON.stringify({
    name: file.name,
  });
  formData.append('pinataMetadata', metadata);

  const options = JSON.stringify({
    cidVersion: 0,
  });
  formData.append('pinataOptions', options);

  try {
    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinFileToIPFS',
      formData,
      {
        maxBodyLength: 'Infinity',
        headers: getPinataHeaders(true),
      }
    );

    return response.data.IpfsHash;
  } catch (error) {
    console.error('Error uploading image to Pinata:', error);
    throw error;
  }
};

/**
 * Upload JSON metadata to IPFS via Pinata
 * @param {Object} metadata - The NFT metadata object
 * @returns {Promise<string>} The IPFS hash (CID)
 */
export const uploadMetadataToPinata = async (metadata) => {
  const data = JSON.stringify({
    pinataContent: metadata,
    pinataMetadata: {
      name: `${metadata.name}-metadata.json`,
    },
  });

  try {
    const response = await axios.post(
      'https://api.pinata.cloud/pinning/pinJSONToIPFS',
      data,
      {
        headers: getPinataHeaders(false),
      }
    );

    return response.data.IpfsHash;
  } catch (error) {
    console.error('Error uploading metadata to Pinata:', error);
    throw error;
  }
};

/**
 * Fetch metadata from IPFS
 * @param {string} ipfsHash - The IPFS hash (CID)
 * @returns {Promise<Object>} The metadata object
 */
export const fetchFromIPFS = async (ipfsHash) => {
  try {
    // Remove ipfs:// prefix if present
    const hash = ipfsHash.replace('ipfs://', '');
    
    const response = await axios.get(`https://gateway.pinata.cloud/ipfs/${hash}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching from IPFS:', error);
    throw error;
  }
};

/**
 * Get the full IPFS URL for displaying images
 * @param {string} ipfsHash - The IPFS hash (CID)
 * @returns {string} The full IPFS URL
 */
export const getIPFSUrl = (ipfsHash) => {
  if (!ipfsHash) return '';
  const hash = ipfsHash.replace('ipfs://', '');
  return `https://gateway.pinata.cloud/ipfs/${hash}`;
};

/**
 * List all JSON files uploaded to Pinata
 * @returns {Promise<Array>} Array of pinned files
 */
export const listPinataFiles = async () => {
  try {
    const response = await axios.get(
      'https://api.pinata.cloud/data/pinList?status=pinned&pageLimit=100',
      {
        headers: getPinataHeaders(false),
      }
    );

    // Filter only JSON metadata files
    return response.data.rows.filter(file => 
      file.metadata.name && file.metadata.name.includes('metadata.json')
    );
  } catch (error) {
    console.error('Error listing Pinata files:', error);
    throw error;
  }
};

/**
 * Import NFT metadata from CID
 * @param {string} cid - The IPFS CID/hash
 * @returns {Promise<Object>} NFT metadata with image URL
 */
export const importNFTFromCID = async (cid) => {
  try {
    const metadata = await fetchFromIPFS(cid);
    return {
      ...metadata,
      cid: cid,
      imageUrl: getIPFSUrl(metadata.image),
      isImported: true,
    };
  } catch (error) {
    console.error('Error importing NFT from CID:', error);
    throw error;
  }
};
