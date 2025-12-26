import React, { useState, useEffect, useCallback } from 'react';
import { Toaster } from 'react-hot-toast';
import WalletButton from './components/WalletButton';
import MintForm from './components/MintForm';
import ImportNFT from './components/ImportNFT';
import NFTGallery from './components/NFTGallery';
import SharedNFTView from './components/SharedNFTView';
import { connectWallet, getCurrentAccount, onAccountsChanged, onChainChanged } from './services/blockchain';
import './index.css';

function App() {
  const [account, setAccount] = useState(null);
  const [network, setNetwork] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [importedNFTs, setImportedNFTs] = useState([]);
  const [sharedNFT, setSharedNFT] = useState(null);

  const handleConnect = useCallback(async () => {
    try {
      const result = await connectWallet();
      setAccount(result.address);
      setNetwork(result.network);
    } catch (error) {
      console.error('Connection error:', error);
    }
  }, []);

  const checkConnection = useCallback(async () => {
    const currentAccount = await getCurrentAccount();
    if (currentAccount) {
      handleConnect();
    }
  }, [handleConnect]);

  useEffect(() => {
    // Check for shared NFT in URL
    const params = new URLSearchParams(window.location.search);
    const tokenId = params.get('tokenId');
    const cid = params.get('cid');
    
    if (tokenId || cid) {
      setSharedNFT({ tokenId, cid });
    }

    // Check if wallet is already connected
    checkConnection();

    // Listen for account changes
    const unsubscribeAccounts = onAccountsChanged((accounts) => {
      if (accounts.length === 0) {
        setAccount(null);
        setNetwork(null);
      } else {
        handleConnect();
      }
    });

    // Listen for network changes
    const unsubscribeChain = onChainChanged(() => {
      window.location.reload();
    });

    return () => {
      // Cleanup if needed
    };
  }, [checkConnection, handleConnect]);

  const handleMintSuccess = () => {
    // Trigger gallery refresh
    setRefreshTrigger(prev => prev + 1);
  };

  const handleImportSuccess = (nftData) => {
    // Add imported NFT to the list
    setImportedNFTs(prev => {
      // Check if already imported
      const exists = prev.find(nft => nft.cid === nftData.cid);
      if (exists) return prev;
      return [...prev, nftData];
    });
  };

  const isWrongNetwork = network && network.chainId !== 1337;

  return (
    <div className="app">
      <Toaster position="top-right" />
      
      <div className="container">
        {/* Header */}
        <header className="header">
          <h1>🎨 NFT Minting Platform</h1>
          <WalletButton 
            account={account}
            network={network}
            onConnect={handleConnect}
          />
        </header>

        {/* Wrong Network Warning */}
        {isWrongNetwork && (
          <div style={{
            background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
            color: 'white',
            padding: '20px 30px',
            borderRadius: '15px',
            marginBottom: '30px',
            textAlign: 'center',
            boxShadow: '0 8px 32px rgba(239, 68, 68, 0.3)',
            animation: 'pulse 2s infinite'
          }}>
            <h3 style={{ marginBottom: '10px', fontSize: '20px' }}>⚠️ Wrong Network Detected!</h3>
            <p style={{ marginBottom: '0', fontSize: '16px' }}>
              You're connected to <strong>{network.name || `Chain ID ${network.chainId}`}</strong>.
              Please switch to <strong>Localhost 8545</strong> to mint NFTs.
            </p>
            <p style={{ marginTop: '10px', fontSize: '14px', opacity: '0.9' }}>
              Click the "🔄 Switch to Localhost" button above to change networks automatically.
            </p>
          </div>
        )}

        {/* Main Content */}
        <main>
          <ImportNFT onImportSuccess={handleImportSuccess} />
          
          <MintForm 
            account={account}
            onMintSuccess={handleMintSuccess}
          />
          
          <NFTGallery 
            account={account}
            refreshTrigger={refreshTrigger}
            importedNFTs={importedNFTs}
          />
        </main>

        {/* Footer */}
        <footer style={{ 
          textAlign: 'center', 
          padding: '20px', 
          color: 'white',
          marginTop: '30px'
        }}>
          <p>Built with ❤️ using React, Ethereum & IPFS</p>
          <p style={{ fontSize: '14px', opacity: 0.8 }}>
            Make sure to connect to the correct network before minting
          </p>
        </footer>
      </div>

      {/* Shared NFT View */}
      {sharedNFT && (
        <SharedNFTView
          tokenId={sharedNFT.tokenId}
          cid={sharedNFT.cid}
          onClose={() => {
            setSharedNFT(null);
            window.history.pushState({}, '', window.location.pathname);
          }}
        />
      )}
    </div>
  );
}

export default App;
