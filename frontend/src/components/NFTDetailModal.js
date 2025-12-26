import React from 'react';
import toast from 'react-hot-toast';

const NFTDetailModal = ({ nft, onClose }) => {
  const downloadJSON = () => {
    const metadata = {
      name: nft.name,
      description: nft.description,
      image: nft.image || nft.imageUrl,
      attributes: nft.attributes || []
    };

    const dataStr = JSON.stringify(metadata, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${nft.name.replace(/\s+/g, '_')}_metadata.json`;
    link.click();
    
    URL.revokeObjectURL(url);
    toast.success('JSON downloaded!');
  };

  const copyMetadata = () => {
    const metadata = {
      name: nft.name,
      description: nft.description,
      image: nft.image || nft.imageUrl,
      attributes: nft.attributes || []
    };
    
    navigator.clipboard.writeText(JSON.stringify(metadata, null, 2));
    toast.success('Metadata copied to clipboard!');
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px', maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="modal-header">
          <h3>NFT Details</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <img 
            src={nft.imageUrl} 
            alt={nft.name}
            style={{ 
              width: '100%', 
              borderRadius: '12px', 
              marginBottom: '20px',
              maxHeight: '400px',
              objectFit: 'cover'
            }}
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/400x400?text=Image+Not+Found';
            }}
          />

          <div style={{ background: 'rgba(139, 92, 246, 0.1)', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
            <h2 style={{ margin: '0 0 10px 0' }}>{nft.name}</h2>
            
            {nft.tokenId && (
              <div style={{ 
                display: 'inline-block',
                background: 'rgba(34, 197, 94, 0.2)',
                color: '#22c55e',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                marginBottom: '10px'
              }}>
                Token ID: #{nft.tokenId}
              </div>
            )}

            {nft.isImported && (
              <div style={{
                display: 'inline-block',
                background: 'rgba(59, 130, 246, 0.2)',
                color: '#3b82f6',
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                marginLeft: '10px',
                marginBottom: '10px'
              }}>
                📥 Imported
              </div>
            )}

            {nft.description && (
              <p style={{ 
                color: '#9ca3af', 
                fontSize: '15px', 
                lineHeight: '1.6',
                marginTop: '15px',
                marginBottom: '0'
              }}>
                {nft.description}
              </p>
            )}
          </div>

          {/* Attributes */}
          {nft.attributes && nft.attributes.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <h4 style={{ marginBottom: '15px' }}>Attributes</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '12px' }}>
                {nft.attributes.map((attr, index) => (
                  <div
                    key={index}
                    style={{
                      background: 'rgba(139, 92, 246, 0.1)',
                      border: '1px solid rgba(139, 92, 246, 0.3)',
                      borderRadius: '10px',
                      padding: '12px',
                      textAlign: 'center'
                    }}
                  >
                    <div style={{ 
                      fontSize: '12px', 
                      color: '#8b5cf6',
                      fontWeight: '600',
                      marginBottom: '5px',
                      textTransform: 'uppercase'
                    }}>
                      {attr.trait_type}
                    </div>
                    <div style={{ 
                      fontSize: '16px', 
                      fontWeight: '700',
                      color: 'white'
                    }}>
                      {attr.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Metadata JSON */}
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ marginBottom: '15px' }}>Metadata JSON</h4>
            <pre style={{
              background: '#1f2937',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              padding: '15px',
              fontSize: '13px',
              color: '#9ca3af',
              overflowX: 'auto',
              maxHeight: '300px',
              overflowY: 'auto'
            }}>
              {JSON.stringify({
                name: nft.name,
                description: nft.description,
                image: nft.image || nft.imageUrl,
                attributes: nft.attributes || []
              }, null, 2)}
            </pre>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              className="primary-button"
              onClick={downloadJSON}
              style={{ flex: 1 }}
            >
              💾 Download JSON
            </button>
            <button
              className="secondary-button"
              onClick={copyMetadata}
              style={{ flex: 1 }}
            >
              📋 Copy Metadata
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NFTDetailModal;
