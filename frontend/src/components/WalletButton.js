import React from 'react';
import toast from 'react-hot-toast';

const WalletButton = ({ account, network, onConnect }) => {
  const handleConnect = async () => {
    try {
      await onConnect();
      toast.success('Wallet connected successfully!');
    } catch (error) {
      if (error.message.includes('MetaMask is not installed')) {
        toast.error('Please install MetaMask to use this app!');
      } else {
        toast.error('Failed to connect wallet');
      }
    }
  };

  const handleDisconnect = () => {
    window.location.reload();
    toast.success('Wallet disconnected!');
  };

  const handleSwitchToLocalhost = async () => {
    if (typeof window.ethereum === 'undefined') {
      toast.error('MetaMask is not installed!');
      return;
    }

    try {
      // Try to switch to localhost network
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0x539' }], // 1337 in hex
      });
      toast.success('Switched to Localhost network!');
    } catch (switchError) {
      // This error code indicates that the chain has not been added to MetaMask
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: '0x539', // 1337 in hex
                chainName: 'Localhost 8545',
                rpcUrls: ['http://127.0.0.1:8545'],
                nativeCurrency: {
                  name: 'Ethereum',
                  symbol: 'ETH',
                  decimals: 18,
                },
              },
            ],
          });
          toast.success('Localhost network added and switched!');
        } catch (addError) {
          toast.error('Failed to add Localhost network');
          console.error(addError);
        }
      } else {
        toast.error('Failed to switch network');
        console.error(switchError);
      }
    }
  };

  const formatAddress = (address) => {
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  const getNetworkName = (chainId) => {
    const networks = {
      1: 'Ethereum Mainnet',
      5: 'Goerli Testnet',
      11155111: 'Sepolia Testnet',
      137: 'Polygon Mainnet',
      80001: 'Mumbai Testnet',
      1337: 'Localhost',
    };
    return networks[chainId] || `Chain ID: ${chainId}`;
  };

  const isWrongNetwork = network && network.chainId !== 1337;

  if (account) {
    return (
      <div className="wallet-info">
        {network && (
          <div 
            className="network-badge"
            style={{
              background: isWrongNetwork ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.2)',
              border: isWrongNetwork ? '2px solid #ef4444' : 'none',
            }}
          >
            {isWrongNetwork && '⚠️ '}
            {getNetworkName(network.chainId)}
          </div>
        )}
        
        {isWrongNetwork && (
          <button
            className="btn btn-primary"
            onClick={handleSwitchToLocalhost}
            style={{ 
              marginRight: '10px',
              animation: 'pulse 2s infinite'
            }}
          >
            🔄 Switch to Localhost
          </button>
        )}
        
        <div 
          className="btn btn-secondary"
          style={{ 
            background: 'rgba(255, 255, 255, 0.2)',
            color: 'white',
            cursor: 'default',
            marginRight: '10px'
          }}
        >
          🔗 {formatAddress(account)}
        </div>
        
        <button
          className="btn btn-danger"
          onClick={handleDisconnect}
          style={{
            padding: '8px 16px',
            fontSize: '14px'
          }}
        >
          ❌ Disconnect
        </button>
      </div>
    );
  }

  return (
    <button 
      className="btn btn-primary"
      onClick={handleConnect}
    >
      🦊 Connect Wallet
    </button>
  );
};

export default WalletButton;
