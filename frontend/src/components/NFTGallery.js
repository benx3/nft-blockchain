import React, { useState, useEffect, useCallback, memo } from 'react';
import toast from 'react-hot-toast';
import { getOwnedNFTs, getTokenURI, burnNFT } from '../services/blockchain';
import { fetchFromIPFS, getIPFSUrl } from '../services/ipfs';
import ShareModal from './ShareModal';
import NFTDetailModal from './NFTDetailModal';

const NFTGallery = ({ account, refreshTrigger, importedNFTs = [] }) => {
  const [nfts, setNfts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedNFT, setSelectedNFT] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const loadNFTs = useCallback(async () => {
    if (!account) return;
    
    setLoading(true);
    try {
      // Get all token IDs owned by the account
      const tokenIds = await getOwnedNFTs(account);

      // Fetch metadata for each NFT
      const nftData = await Promise.all(
        tokenIds.map(async (tokenId) => {
          try {
            const tokenURI = await getTokenURI(tokenId);
            const metadata = await fetchFromIPFS(tokenURI);
            
            return {
              tokenId,
              ...metadata,
              imageUrl: getIPFSUrl(metadata.image),
              isImported: false,
            };
          } catch (error) {
            console.error(`Error loading NFT ${tokenId}:`, error);
            return null;
          }
        })
      );

      // Filter out any failed loads
      setNfts(nftData.filter(nft => nft !== null));
    } catch (error) {
      console.error('Error loading NFTs:', error);
      toast.error('Failed to load NFTs');
    } finally {
      setLoading(false);
    }
  }, [account]);

  useEffect(() => {
    if (account) {
      loadNFTs();
    } else {
      setNfts([]);
    }
  }, [account, refreshTrigger, loadNFTs]);

  const handleBurn = async (tokenId) => {
    if (!window.confirm(`Are you sure you want to burn NFT #${tokenId}? This action cannot be undone!`)) {
      return;
    }

    const toastId = toast.loading('Burning NFT...');
    try {
      await burnNFT(tokenId);
      toast.success('NFT burned successfully!', { id: toastId });
      loadNFTs(); // Reload NFTs
    } catch (error) {
      console.error('Error burning NFT:', error);
      toast.error(`Failed to burn NFT: ${error.message}`, { id: toastId });
    }
  };

  const handleShare = (nft) => {
    setSelectedNFT(nft);
    setShowShareModal(true);
  };

  const handleShowDetail = (nft) => {
    setSelectedNFT(nft);
    setShowDetailModal(true);
  };

  if (!account) {
    return (
      <div className="card">
        <h2>🖼️ My NFT Gallery</h2>
        <p style={{ textAlign: 'center', color: '#6b7280', padding: '40px' }}>
          Please connect your wallet to view your NFTs
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="card">
        <h2>🖼️ My NFT Gallery</h2>
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading your NFTs...</p>
        </div>
      </div>
    );
  }

  // Combine minted and imported NFTs
  const allNFTs = [...nfts, ...importedNFTs];

  return (
    <>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>🖼️ My NFT Gallery</h2>
          <button 
            className="btn btn-secondary btn-sm"
            onClick={loadNFTs}
          >
            🔄 Refresh
          </button>
        </div>

        {allNFTs.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#6b7280', padding: '40px' }}>
            You don't have any NFTs yet. Start by minting or importing your first NFT above!
          </p>
        ) : (
          <>
            <p style={{ marginBottom: '20px', color: '#6b7280' }}>
              You have {allNFTs.length} NFT{allNFTs.length !== 1 ? 's' : ''} 
              {nfts.length > 0 && ` (${nfts.length} minted`}
              {importedNFTs.length > 0 && `, ${importedNFTs.length} imported)`}
            </p>
            
            <div className="nft-grid">
              {allNFTs.map((nft, index) => (
                <div key={nft.tokenId || nft.cid || index} className="nft-card">
                  {nft.isImported && (
                    <div style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      background: 'rgba(59, 130, 246, 0.9)',
                      color: 'white',
                      padding: '4px 8px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: '600',
                      zIndex: 1
                    }}>
                      📥 Imported
                    </div>
                  )}
                  <img 
                    src={nft.imageUrl} 
                    alt={nft.name}
                    className="nft-image"
                    onClick={() => handleShowDetail(nft)}
                    style={{ cursor: 'pointer' }}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/300x300?text=Image+Not+Found';
                    }}
                  />
                  
                  <div className="nft-content">
                    <div 
                      className="nft-title" 
                      onClick={() => handleShowDetail(nft)}
                      style={{ cursor: 'pointer', textDecoration: 'underline' }}
                    >
                      {nft.name}
                    </div>
                    {nft.tokenId && <div className="nft-id">Token ID: #{nft.tokenId}</div>}
                    {nft.cid && !nft.tokenId && (
                      <div className="nft-id" style={{ fontSize: '11px', wordBreak: 'break-all' }}>
                        CID: {nft.cid.substring(0, 12)}...
                      </div>
                    )}
                    
                    {nft.description && (
                      <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '15px' }}>
                        {nft.description}
                      </p>
                    )}

                    {nft.attributes && nft.attributes.length > 0 && (
                      <div className="nft-attributes" style={{ marginBottom: '15px' }}>
                        {nft.attributes.map((attr, index) => (
                          <div key={index} className="attribute-item">
                            <div className="attribute-label">{attr.trait_type}</div>
                            <div className="attribute-value">{attr.value}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="nft-actions">
                      {!nft.isImported && (
                        <>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleShare(nft)}
                          >
                            🔗 Share
                          </button>

                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleBurn(nft.tokenId)}
                          >
                            🔥 Burn
                          </button>
                        </>
                      )}
                      {nft.isImported && (
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleShare(nft)}
                        >
                          🔗 Share
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {showShareModal && selectedNFT && (
        <ShareModal
          nft={selectedNFT}
          onClose={() => setShowShareModal(false)}
        />
      )}

      {showDetailModal && selectedNFT && (
        <NFTDetailModal
          nft={selectedNFT}
          onClose={() => setShowDetailModal(false)}
        />
      )}
    </>
  );
};

export default memo(NFTGallery);
