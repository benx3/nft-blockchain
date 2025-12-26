import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { ethers } from 'ethers';
import MyNFTArtifact from '../contracts/MyNFT.json';
import contractAddress from '../contracts/contract-address.json';
import { fetchFromIPFS, getIPFSUrl, importNFTFromCID } from '../services/ipfs';

const SharedNFTView = ({ tokenId, cid, onClose }) => {
  const [nft, setNft] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNFT();
  }, [tokenId, cid]);

  const loadNFT = async () => {
    setLoading(true);
    try {
      if (tokenId) {
        // Load minted NFT by tokenId - use read-only provider
        const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
        const contract = new ethers.Contract(
          contractAddress.MyNFT,
          MyNFTArtifact.abi,
          provider
        );
        
        const tokenURI = await contract.tokenURI(parseInt(tokenId));
        const metadata = await fetchFromIPFS(tokenURI);
        setNft({
          tokenId: parseInt(tokenId),
          ...metadata,
          imageUrl: getIPFSUrl(metadata.image),
          type: 'minted'
        });
      } else if (cid) {
        // Load imported NFT by CID
        const nftData = await importNFTFromCID(cid);
        setNft({
          ...nftData,
          type: 'imported'
        });
      }
    } catch (error) {
      console.error('Error loading NFT:', error);
      toast.error('Failed to load NFT');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading NFT...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!nft) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h3>NFT Not Found</h3>
            <button className="modal-close" onClick={onClose}>×</button>
          </div>
          <p style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
            Could not load NFT. It may have been burned or the link is invalid.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Shared NFT</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="nft-card" style={{ border: 'none', boxShadow: 'none' }}>
          <img 
            src={nft.imageUrl} 
            alt={nft.name}
            className="nft-image"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/300x300?text=Image+Not+Found';
            }}
          />
          
          <div className="nft-content">
            <div className="nft-title">{nft.name}</div>
            
            {nft.type === 'minted' && (
              <div className="nft-id">Token ID: #{nft.tokenId}</div>
            )}
            
            {nft.type === 'imported' && (
              <div style={{
                background: 'rgba(59, 130, 246, 0.9)',
                color: 'white',
                padding: '4px 8px',
                borderRadius: '6px',
                fontSize: '12px',
                fontWeight: '600',
                display: 'inline-block',
                marginBottom: '10px'
              }}>
                📥 Imported from IPFS
              </div>
            )}
            
            {nft.description && (
              <p style={{ fontSize: '14px', color: '#6b7280', marginTop: '10px' }}>
                {nft.description}
              </p>
            )}

            {nft.attributes && nft.attributes.length > 0 && (
              <div className="nft-attributes" style={{ marginTop: '15px' }}>
                <strong>Attributes:</strong>
                {nft.attributes.map((attr, index) => (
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
    </div>
  );
};

export default SharedNFTView;
