import React, { useState, memo } from 'react';
import toast from 'react-hot-toast';
import { importNFTFromCID, listPinataFiles } from '../services/ipfs';

const ImportNFT = ({ onImportSuccess }) => {
  const [cid, setCid] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [pinataFiles, setPinataFiles] = useState([]);
  const [showList, setShowList] = useState(false);
  const [jsonFile, setJsonFile] = useState(null);
  const [jsonPreview, setJsonPreview] = useState(null);

  const handleImportByCID = async (e) => {
    e.preventDefault();

    if (!cid.trim()) {
      toast.error('Please enter a CID!');
      return;
    }

    setIsImporting(true);
    const toastId = toast.loading('Importing NFT from Pinata...');

    try {
      const nftData = await importNFTFromCID(cid.trim());
      toast.success(`NFT Imported: ${nftData.name}`, { id: toastId });
      
      if (onImportSuccess) {
        onImportSuccess(nftData);
      }
      
      setCid('');
    } catch (error) {
      console.error('Import error:', error);
      toast.error(`Import failed: ${error.message}`, { id: toastId });
    } finally {
      setIsImporting(false);
    }
  };

  const handleLoadPinataList = async () => {
    setIsLoadingList(true);
    const toastId = toast.loading('Loading files from Pinata...');

    try {
      const files = await listPinataFiles();
      setPinataFiles(files);
      setShowList(true);
      toast.success(`Found ${files.length} metadata files`, { id: toastId });
    } catch (error) {
      console.error('Error loading Pinata files:', error);
      toast.error(`Failed to load files: ${error.message}`, { id: toastId });
    } finally {
      setIsLoadingList(false);
    }
  };

  const handleSelectFile = (ipfsHash) => {
    setCid(ipfsHash);
    setShowList(false);
  };

  const handleJsonFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.name.endsWith('.json')) {
        toast.error('Please select a JSON file!');
        return;
      }

      setJsonFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const json = JSON.parse(event.target.result);
          
          if (!json.name || !json.image) {
            toast.error('Invalid NFT metadata! Must contain "name" and "image" fields.');
            setJsonFile(null);
            setJsonPreview(null);
            return;
          }

          setJsonPreview(json);
          toast.success('JSON loaded successfully!');
        } catch (error) {
          toast.error('Invalid JSON format!');
          setJsonFile(null);
          setJsonPreview(null);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleImportFromJson = () => {
    if (!jsonPreview) {
      toast.error('Please upload a JSON file first!');
      return;
    }

    const nftData = {
      ...jsonPreview,
      imageUrl: jsonPreview.image.startsWith('ipfs://') 
        ? `https://gateway.pinata.cloud/ipfs/${jsonPreview.image.replace('ipfs://', '')}`
        : jsonPreview.image,
      isImported: true,
      cid: 'local-' + Date.now(),
    };

    if (onImportSuccess) {
      onImportSuccess(nftData);
    }

    toast.success(`NFT Imported: ${nftData.name}`);
    setJsonFile(null);
    setJsonPreview(null);
    document.getElementById('json-file-input').value = '';
  };

  return (
    <div className="card">
      <h2>📥 Import NFT</h2>
      
      <div style={{ marginBottom: '30px', paddingBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <h3 style={{ fontSize: '16px', marginBottom: '15px' }}>📄 Upload JSON File</h3>
        <div className="form-group">
          <input
            id="json-file-input"
            type="file"
            accept=".json,application/json"
            onChange={handleJsonFileChange}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            className="secondary-button"
            onClick={() => document.getElementById('json-file-input').click()}
            style={{ width: '100%', marginBottom: '10px' }}
          >
            {jsonFile ? `📄 ${jsonFile.name}` : '📁 Choose JSON File'}
          </button>
          
          {jsonPreview && (
            <div style={{
              background: 'rgba(139, 92, 246, 0.1)',
              border: '1px solid rgba(139, 92, 246, 0.3)',
              borderRadius: '12px',
              padding: '15px',
              marginTop: '15px'
            }}>
              <h4 style={{ fontSize: '14px', marginBottom: '10px' }}>Preview:</h4>
              <div style={{ display: 'flex', gap: '15px', alignItems: 'start' }}>
                {jsonPreview.image && (
                  <img 
                    src={jsonPreview.image.startsWith('ipfs://') 
                      ? `https://gateway.pinata.cloud/ipfs/${jsonPreview.image.replace('ipfs://', '')}`
                      : jsonPreview.image
                    }
                    alt={jsonPreview.name}
                    style={{
                      width: '100px',
                      height: '100px',
                      objectFit: 'cover',
                      borderRadius: '8px'
                    }}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/100x100?text=NFT';
                    }}
                  />
                )}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: '600', marginBottom: '5px' }}>{jsonPreview.name}</div>
                  {jsonPreview.description && (
                    <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '8px' }}>
                      {jsonPreview.description.substring(0, 100)}
                      {jsonPreview.description.length > 100 && '...'}
                    </div>
                  )}
                  {jsonPreview.attributes && jsonPreview.attributes.length > 0 && (
                    <div style={{ fontSize: '11px', color: '#6b7280' }}>
                      {jsonPreview.attributes.length} attribute{jsonPreview.attributes.length !== 1 ? 's' : ''}
                    </div>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="primary-button"
                onClick={handleImportFromJson}
                style={{ width: '100%', marginTop: '15px' }}
              >
                ✅ Import This NFT
              </button>
            </div>
          )}
        </div>
      </div>

      <h3 style={{ fontSize: '16px', marginBottom: '15px' }}>🔗 Import from Pinata CID</h3>
      <form onSubmit={handleImportByCID}>
        <div className="form-group">
          <label>IPFS CID (Hash)</label>
          <input
            type="text"
            value={cid}
            onChange={(e) => setCid(e.target.value)}
            placeholder="QmXxxx... or ipfs://QmXxxx..."
            disabled={isImporting}
          />
          <small style={{ display: 'block', marginTop: '8px', color: '#6b7280' }}>
            Enter the IPFS CID of the NFT metadata JSON file
          </small>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            type="submit"
            className="primary-button"
            disabled={isImporting || !cid.trim()}
          >
            {isImporting ? 'Importing...' : '📥 Import NFT'}
          </button>

          <button
            type="button"
            className="secondary-button"
            onClick={handleLoadPinataList}
            disabled={isLoadingList}
          >
            {isLoadingList ? 'Loading...' : '📋 Browse Pinata Files'}
          </button>
        </div>
      </form>

      {showList && (
        <div style={{ marginTop: '20px' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '15px'
          }}>
            <h3>Pinata Metadata Files ({pinataFiles.length})</h3>
            <button
              onClick={() => setShowList(false)}
              style={{ 
                background: 'none', 
                border: 'none', 
                fontSize: '20px', 
                cursor: 'pointer',
                color: '#6b7280'
              }}
            >
              ✕
            </button>
          </div>

          {pinataFiles.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#6b7280', padding: '20px' }}>
              No metadata files found on Pinata
            </p>
          ) : (
            <div style={{ 
              maxHeight: '400px', 
              overflowY: 'auto',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              padding: '10px'
            }}>
              {pinataFiles.map((file, index) => (
                <div
                  key={index}
                  onClick={() => handleSelectFile(file.ipfs_pin_hash)}
                  style={{
                    padding: '12px 15px',
                    margin: '8px 0',
                    background: 'rgba(139, 92, 246, 0.1)',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(139, 92, 246, 0.2)';
                    e.currentTarget.style.transform = 'translateX(5px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(139, 92, 246, 0.1)';
                    e.currentTarget.style.transform = 'translateX(0)';
                  }}
                >
                  <div style={{ fontWeight: '600', marginBottom: '5px' }}>
                    {file.metadata.name || 'Unnamed'}
                  </div>
                  <div style={{ 
                    fontSize: '12px', 
                    color: '#9ca3af',
                    fontFamily: 'monospace',
                    wordBreak: 'break-all'
                  }}>
                    {file.ipfs_pin_hash}
                  </div>
                  <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '5px' }}>
                    📅 {new Date(file.date_pinned).toLocaleDateString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default memo(ImportNFT);
