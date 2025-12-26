import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';

const ShareModal = ({ nft, onClose }) => {
  const [showQR, setShowQR] = useState(false);

  // Generate NFT URL (you can customize this based on your deployment)
  const getNFTUrl = () => {
    const baseUrl = window.location.origin;
    if (nft.isImported && nft.cid) {
      return `${baseUrl}?cid=${nft.cid}`;
    }
    return `${baseUrl}?tokenId=${nft.tokenId}`;
  };

  const nftUrl = getNFTUrl();

  // Copy link to clipboard
  const copyToClipboard = () => {
    navigator.clipboard.writeText(nftUrl);
    toast.success('Link copied to clipboard!');
  };

  // Share on Twitter
  const shareOnTwitter = () => {
    const text = `Check out my NFT: ${nft.name}`;
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(nftUrl)}`;
    window.open(url, '_blank');
  };

  // Share on Facebook
  const shareOnFacebook = () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(nftUrl)}`;
    window.open(url, '_blank');
  };

  // Download QR Code
  const downloadQRCode = () => {
    const svg = document.getElementById('qr-code-svg');
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      
      const downloadLink = document.createElement('a');
      const fileName = nft.isImported ? `nft-${nft.cid?.substring(0, 8)}-qr.png` : `nft-${nft.tokenId}-qr.png`;
      downloadLink.download = fileName;
      downloadLink.href = pngFile;
      downloadLink.click();
      
      toast.success('QR Code downloaded!');
    };
    
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Share NFT</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <img 
            src={nft.imageUrl} 
            alt={nft.name}
            style={{ width: '100%', borderRadius: '12px', marginBottom: '15px' }}
          />
          <h4 style={{ marginBottom: '5px' }}>{nft.name}</h4>
          {nft.isImported ? (
            <p style={{ color: '#6b7280', fontSize: '14px' }}>📥 Imported NFT</p>
          ) : (
            <p style={{ color: '#6b7280', fontSize: '14px' }}>Token ID: #{nft.tokenId}</p>
          )}
        </div>

        <div className="social-share">
          {/* Copy Link */}
          <div className="share-item">
            <input
              type="text"
              value={nftUrl}
              readOnly
              style={{ 
                flex: 1, 
                padding: '10px', 
                border: '2px solid #e5e7eb', 
                borderRadius: '8px',
                fontSize: '14px'
              }}
            />
            <button 
              className="btn btn-secondary btn-sm"
              onClick={copyToClipboard}
            >
              📋 Copy
            </button>
          </div>

          {/* Social Share Buttons */}
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              className="btn btn-primary"
              onClick={shareOnTwitter}
              style={{ flex: 1 }}
            >
              🐦 Twitter
            </button>
            <button
              className="btn btn-primary"
              onClick={shareOnFacebook}
              style={{ flex: 1 }}
            >
              📘 Facebook
            </button>
          </div>

          {/* QR Code Toggle */}
          <button
            className="btn btn-secondary"
            onClick={() => setShowQR(!showQR)}
            style={{ width: '100%' }}
          >
            {showQR ? '📱 Hide QR Code' : '📱 Show QR Code'}
          </button>

          {/* QR Code Display */}
          {showQR && (
            <div className="qr-code-container">
              <QRCodeSVG
                id="qr-code-svg"
                value={nftUrl}
                size={200}
                level="H"
                includeMargin={true}
              />
              <button
                className="btn btn-secondary btn-sm"
                onClick={downloadQRCode}
                style={{ marginTop: '15px' }}
              >
                💾 Download QR Code
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShareModal;
