import React, { useState, useEffect, memo } from 'react';
import toast from 'react-hot-toast';
import { uploadImageToPinata, uploadMetadataToPinata } from '../services/ipfs';
import { mintNFT } from '../services/blockchain';

const MintForm = ({ account, onMintSuccess }) => {
  const [nftName, setNftName] = useState('');
  const [nftDescription, setNftDescription] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [attributes, setAttributes] = useState([]);
  const [background, setBackground] = useState('');
  const [level, setLevel] = useState('');
  const [isMinting, setIsMinting] = useState(false);

  // Handle image selection
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Add custom attribute
  const addAttribute = (trait_type, value) => {
    if (!trait_type || !value) return;
    
    const existingIndex = attributes.findIndex(attr => attr.trait_type === trait_type);
    if (existingIndex >= 0) {
      const newAttributes = [...attributes];
      newAttributes[existingIndex] = { trait_type, value };
      setAttributes(newAttributes);
    } else {
      setAttributes([...attributes, { trait_type, value }]);
    }
  };

  // Update attributes when background or level changes
  useEffect(() => {
    if (background) {
      addAttribute('Background', background);
    }
  }, [background]);

  useEffect(() => {
    if (level) {
      addAttribute('Level', level);
    }
  }, [level]);

  // Remove attribute
  const removeAttribute = (trait_type) => {
    setAttributes(attributes.filter(attr => attr.trait_type !== trait_type));
    if (trait_type === 'Background') setBackground('');
    if (trait_type === 'Level') setLevel('');
  };

  // Handle minting
  const handleMint = async (e) => {
    e.preventDefault();

    if (!account) {
      toast.error('Please connect your wallet first!');
      return;
    }

    if (!imageFile) {
      toast.error('Please select an image!');
      return;
    }

    if (!nftName) {
      toast.error('Please enter NFT name!');
      return;
    }

    setIsMinting(true);
    const toastId = toast.loading('Uploading image to IPFS...');

    try {
      // Step 1: Upload image to IPFS
      const imageCID = await uploadImageToPinata(imageFile);
      toast.loading('Creating metadata...', { id: toastId });

      // Step 2: Create metadata
      const metadata = {
        name: nftName,
        description: nftDescription || 'Custom NFT created with NFT Minting Platform',
        image: `ipfs://${imageCID}`,
        attributes: attributes,
      };

      // Step 3: Upload metadata to IPFS
      toast.loading('Uploading metadata to IPFS...', { id: toastId });
      const metadataCID = await uploadMetadataToPinata(metadata);

      // Step 4: Mint NFT
      toast.loading('Minting NFT... Please confirm transaction', { id: toastId });
      const result = await mintNFT(metadataCID);

      toast.success(`NFT Minted Successfully! Token ID: ${result.tokenId}`, { id: toastId });

      // Reset form
      setNftName('');
      setNftDescription('');
      setImageFile(null);
      setImagePreview(null);
      setAttributes([]);
      setBackground('');
      setLevel('');

      // Notify parent component
      if (onMintSuccess) {
        onMintSuccess(result.tokenId);
      }
    } catch (error) {
      console.error('Minting error:', error);
      toast.error(`Minting failed: ${error.message}`, { id: toastId });
    } finally {
      setIsMinting(false);
    }
  };

  return (
    <div className="card">
      <h2>🎨 Create Your NFT</h2>
      
      <form onSubmit={handleMint}>
        {/* Image Upload */}
        <div className="form-group">
          <label>NFT Image *</label>
          <div 
            className="file-input-wrapper"
            onClick={() => document.getElementById('image-input').click()}
          >
            <input
              id="image-input"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '300px', borderRadius: '8px' }} />
            ) : (
              <div>
                <p style={{ fontSize: '48px', marginBottom: '10px' }}>📸</p>
                <p>Click to upload image</p>
                <p style={{ fontSize: '14px', color: '#6b7280' }}>PNG, JPG, GIF up to 10MB</p>
              </div>
            )}
          </div>
        </div>

        {/* NFT Name */}
        <div className="form-group">
          <label>NFT Name *</label>
          <input
            type="text"
            placeholder="Enter NFT name"
            value={nftName}
            onChange={(e) => setNftName(e.target.value)}
            required
          />
        </div>

        {/* NFT Description */}
        <div className="form-group">
          <label>Description</label>
          <textarea
            placeholder="Enter NFT description"
            value={nftDescription}
            onChange={(e) => setNftDescription(e.target.value)}
            rows={4}
          />
        </div>

        {/* Attributes Builder */}
        <div className="form-group">
          <label>Attributes</label>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
            <div>
              <input
                type="text"
                placeholder="Background (e.g., Blue, Red)"
                value={background}
                onChange={(e) => setBackground(e.target.value)}
              />
            </div>
            <div>
              <input
                type="number"
                placeholder="Level (e.g., 1, 5, 10)"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              />
            </div>
          </div>

          {/* Display attributes */}
          {attributes.length > 0 && (
            <div className="nft-attributes">
              {attributes.map((attr, index) => (
                <div key={index} className="attribute-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div className="attribute-label">{attr.trait_type}</div>
                    <div className="attribute-value">{attr.value}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAttribute(attr.trait_type)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px' }}
                  >
                    ❌
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Preview */}
        {(imagePreview || nftName) && (
          <div className="nft-preview">
            <h3 style={{ marginBottom: '15px' }}>Live Preview</h3>
            <div className="nft-preview-card">
              {imagePreview && (
                <img src={imagePreview} alt="NFT Preview" className="nft-preview-image" />
              )}
              <div className="nft-preview-content">
                <div className="nft-preview-title">{nftName || 'NFT Name'}</div>
                {nftDescription && (
                  <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '15px' }}>
                    {nftDescription}
                  </p>
                )}
                {attributes.length > 0 && (
                  <div className="nft-attributes">
                    {attributes.map((attr, index) => (
                      <div key={index} className="attribute-item">
                        <div className="attribute-label">{attr.trait_type}</div>
                        <div className="attribute-value">{attr.value}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isMinting || !account}
          style={{ width: '100%', marginTop: '20px' }}
        >
          {isMinting ? 'Minting...' : '🚀 Mint NFT'}
        </button>
      </form>
    </div>
  );
};

export default memo(MintForm);
