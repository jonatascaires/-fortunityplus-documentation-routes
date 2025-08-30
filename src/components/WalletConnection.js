import React, { useState } from 'react';

// Configurações da Binance Smart Chain
const BSC_NETWORK = {
  chainId: '0x38', // 56 em hexadecimal
  chainName: 'Binance Smart Chain',
  nativeCurrency: {
    name: 'BNB',
    symbol: 'BNB',
    decimals: 18,
  },
  rpcUrls: ['https://bsc-dataseed.binance.org/'],
  blockExplorerUrls: ['https://bscscan.com/'],
};

function WalletConnection({ account, setAccount, checkIfWalletIsConnected, isAuthenticated, userData }) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState('');
  const [networkInfo, setNetworkInfo] = useState(null);

  const switchToBSC = async () => {
    try {
      // Tentar trocar para BSC
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: BSC_NETWORK.chainId }],
      });
    } catch (switchError) {
      // Se a rede não existe, adicionar ela
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [BSC_NETWORK],
          });
        } catch (addError) {
          throw new Error('Falha ao adicionar a rede BSC: ' + addError.message);
        }
      } else {
        throw new Error('Falha ao trocar para BSC: ' + switchError.message);
      }
    }
  };

  const getNetworkInfo = async () => {
    try {
      const chainId = await window.ethereum.request({ method: 'eth_chainId' });
      const networkId = parseInt(chainId, 16);
      
      let networkName = 'Rede Desconhecida';
      let isCorrectNetwork = false;
      
      switch (networkId) {
        case 56:
          networkName = 'Binance Smart Chain';
          isCorrectNetwork = true;
          break;
        case 97:
          networkName = 'BSC Testnet';
          isCorrectNetwork = false;
          break;
        case 1:
          networkName = 'Ethereum Mainnet';
          isCorrectNetwork = false;
          break;
        case 5:
          networkName = 'Goerli Testnet';
          isCorrectNetwork = false;
          break;
        default:
          networkName = `Rede ${networkId}`;
          isCorrectNetwork = false;
      }

      setNetworkInfo({
        chainId: networkId,
        name: networkName,
        isCorrect: isCorrectNetwork
      });
    } catch (error) {
      console.error('Erro ao obter informações da rede:', error);
    }
  };

  const connectWallet = async () => {
    setIsConnecting(true);
    setError('');
    
    try {
      // Verificar se MetaMask está instalado
      if (!window.ethereum) {
        throw new Error('MetaMask não está instalado. Por favor, instale o MetaMask para continuar.');
      }

      // Solicitar conexão da conta
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length > 0) {
        setAccount(accounts[0]);
        
        // Obter informações da rede
        await getNetworkInfo();
        
        // Configurar listeners para mudanças de conta
        window.ethereum.on('accountsChanged', (accounts) => {
          if (accounts.length > 0) {
            setAccount(accounts[0]);
          } else {
            setAccount(null);
            setNetworkInfo(null);
          }
        });

        // Listener para mudanças de rede
        window.ethereum.on('chainChanged', (chainId) => {
          getNetworkInfo();
        });

        // Verificar se está na rede correta
        const chainId = await window.ethereum.request({ method: 'eth_chainId' });
        if (chainId !== BSC_NETWORK.chainId) {
          const shouldSwitch = window.confirm(
            'Você precisa estar conectado à Binance Smart Chain para usar esta plataforma. Deseja trocar agora?'
          );
          if (shouldSwitch) {
            await switchToBSC();
            await getNetworkInfo();
          }
        }
      }
    } catch (error) {
      setError(error.message);
      console.error('Erro ao conectar carteira:', error);
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setError('');
    setNetworkInfo(null);
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return address;
  };

  return (
    <div className="wallet-section">
      {!account ? (
        <div>
          <h2>🔗 Conectar Carteira Web3</h2>
          <p>Para usar a plataforma Fortunity, você precisa conectar sua carteira à <strong>Binance Smart Chain</strong>.</p>
          
          <div className="network-info-box">
            <h3>🌐 Rede Necessária</h3>
            <div className="network-details">
              <p><strong>Nome:</strong> {BSC_NETWORK.chainName}</p>
              <p><strong>Chain ID:</strong> {parseInt(BSC_NETWORK.chainId, 16)}</p>
              <p><strong>Moeda:</strong> {BSC_NETWORK.nativeCurrency.symbol}</p>
              <p><strong>RPC URL:</strong> {BSC_NETWORK.rpcUrls[0]}</p>
              <p><strong>Explorer:</strong> {BSC_NETWORK.blockExplorerUrls[0]}</p>
            </div>
          </div>
          
          <button 
            className="connect-button"
            onClick={connectWallet}
            disabled={isConnecting}
          >
            {isConnecting ? 'Conectando...' : 'Conectar MetaMask'}
          </button>

          {error && (
            <div className="error">
              {error}
            </div>
          )}
        </div>
      ) : (
        <div className="wallet-info">
          <h2>✅ Carteira Conectada</h2>
          <p><strong>Endereço:</strong></p>
          <div className="address">{account}</div>
          <p><strong>Endereço Formatado:</strong> {formatAddress(account)}</p>
          
          {networkInfo && (
            <div className={`network-status ${networkInfo.isCorrect ? 'correct' : 'incorrect'}`}>
              <h3>🌐 Status da Rede</h3>
              <p><strong>Rede Atual:</strong> {networkInfo.name} (Chain ID: {networkInfo.chainId})</p>
              {networkInfo.isCorrect ? (
                <p className="status-correct">✅ Conectado à rede correta!</p>
              ) : (
                <div>
                  <p className="status-incorrect">⚠️ Rede incorreta! Você precisa estar na Binance Smart Chain.</p>
                  <button 
                    className="switch-network-button"
                    onClick={switchToBSC}
                  >
                    🔄 Trocar para BSC
                  </button>
                </div>
              )}
            </div>
          )}
          
          <button 
            className="connect-button disconnect"
            onClick={disconnectWallet}
          >
            Desconectar
          </button>
        </div>
      )}

      <div className="connection-info">
        <h3>ℹ️ Informações da Conexão</h3>
        <p><strong>Status:</strong> {account ? '🟢 Conectado' : '🔴 Desconectado'}</p>
        <p><strong>Provedor:</strong> {window.ethereum ? '✅ MetaMask Detectado' : '❌ Nenhum provedor Web3 detectado'}</p>
        {networkInfo && (
          <p><strong>Rede:</strong> {networkInfo.name} {networkInfo.isCorrect ? '✅' : '⚠️'}</p>
        )}
      </div>

      {account && (
        <div className="auth-info">
          <h3>🔐 Status de Autenticação</h3>
          <div className={`auth-status-card ${isAuthenticated ? 'authenticated' : 'not-authenticated'}`}>
            <div className="auth-status-header">
              <span className={`auth-indicator ${isAuthenticated ? 'success' : 'warning'}`}>
                {isAuthenticated ? '✅' : '⚠️'}
              </span>
              <span className="auth-text">
                {isAuthenticated ? 'Autenticado na Plataforma' : 'Não Autenticado'}
              </span>
            </div>
            
            {isAuthenticated && userData ? (
              <div className="user-details">
                <p><strong>Dados do Usuário:</strong></p>
                <ul>
                  {userData.name && <li>Nome: {userData.name}</li>}
                  {userData.email && <li>Email: {userData.email}</li>}
                  {userData.address && <li>Endereço: {userData.address}</li>}
                  {userData.balance && <li>Saldo: {userData.balance}</li>}
                </ul>
              </div>
            ) : (
              <div className="auth-instructions">
                <p>Para se autenticar na plataforma:</p>
                <ol>
                  <li>Vá para a aba "📚 API Documentation"</li>
                  <li>Selecione "🔐 Autenticação"</li>
                  <li>Use o botão "🔐 Gerar Autenticação Web3"</li>
                  <li>Teste o endpoint de login</li>
                </ol>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bsc-info">
        <h3>📘 Sobre a Binance Smart Chain</h3>
        <ul>
          <li>🔥 <strong>Taxas baixas:</strong> Transações custam centavos</li>
          <li>⚡ <strong>Rápida:</strong> Blocos de ~3 segundos</li>
          <li>🌍 <strong>Compatível com Ethereum:</strong> Mesmas ferramentas e DApps</li>
          <li>💪 <strong>Segura:</strong> Validada por uma rede robusta</li>
        </ul>
        <p>
          <strong>Como adicionar BSC ao MetaMask:</strong> Clique em "Conectar MetaMask" e aceite adicionar a rede quando solicitado.
        </p>
      </div>
    </div>
  );
}

export default WalletConnection;
