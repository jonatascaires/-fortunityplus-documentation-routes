import React, { useState, useEffect } from 'react';
import './index.css';
import WalletConnection from './components/WalletConnection';
import ApiDocumentation from './components/ApiDocumentation';

function App() {
  const [account, setAccount] = useState(null);
  const [currentTab, setCurrentTab] = useState('api');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authToken, setAuthToken] = useState(null);
  const [userData, setUserData] = useState(null);

  // Verificar se já existe uma conexão e autenticação
  useEffect(() => {
    checkIfWalletIsConnected();
    checkAuthenticationStatus();
  }, []);

  const checkIfWalletIsConnected = async () => {
    try {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setAccount(accounts[0]);
        }
      }
    } catch (error) {
      console.error('Erro ao verificar carteira:', error);
    }
  };

  const checkAuthenticationStatus = () => {
    const storedToken = localStorage.getItem('fortunity_auth_token');
    const storedUserData = localStorage.getItem('fortunity_user_data');
    const storedWallet = localStorage.getItem('fortunity_wallet_address');

    if (storedToken && storedUserData && storedWallet) {
      setAuthToken(storedToken);
      setUserData(JSON.parse(storedUserData));
      setIsAuthenticated(true);
      setAccount(storedWallet);
    }
  };

  const handleSuccessfulLogin = (loginResponse, walletAddress) => {
    console.log('Login bem-sucedido:', loginResponse);
    
    // Armazenar dados de autenticação
    const token = loginResponse.token || loginResponse.accessToken || 'authenticated';
    const user = loginResponse.user || loginResponse.data || { address: walletAddress };
    
    localStorage.setItem('fortunity_auth_token', token);
    localStorage.setItem('fortunity_user_data', JSON.stringify(user));
    localStorage.setItem('fortunity_wallet_address', walletAddress);
    
    setAuthToken(token);
    setUserData(user);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    // Limpar dados de autenticação
    localStorage.removeItem('fortunity_auth_token');
    localStorage.removeItem('fortunity_user_data');
    localStorage.removeItem('fortunity_wallet_address');
    
    setAuthToken(null);
    setUserData(null);
    setIsAuthenticated(false);
    
    alert('✅ Logout realizado com sucesso!');
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return address;
  };

  return (
    <div className="App">
      <header className="header">
        <h1>🚀 Fortunity Platform</h1>
        <p>Documentação Viva da API & Interface Web3 - Binance Smart Chain</p>
        
        {/* Status de Autenticação */}
        <div className="auth-status">
          {isAuthenticated ? (
            <div className="authenticated-status">
              <span className="auth-badge success">
                ✅ Autenticado: {formatAddress(account)}
              </span>
              <button 
                className="logout-button"
                onClick={handleLogout}
                title="Fazer logout"
              >
                🚪 Logout
              </button>
            </div>
          ) : (
            <div className="unauthenticated-status">
              <span className="auth-badge warning">
                ⚠️ Não autenticado
              </span>
            </div>
          )}
        </div>
        
        <nav className="nav-tabs">
          <button 
            className={`nav-tab ${currentTab === 'api' ? 'active' : ''}`}
            onClick={() => setCurrentTab('api')}
          >
            📚 API Documentation
          </button>
          <button 
            className={`nav-tab ${currentTab === 'wallet' ? 'active' : ''}`}
            onClick={() => setCurrentTab('wallet')}
          >
            🔗 Web3 Connection
          </button>
        </nav>
      </header>

      <main className="main-content">
        {currentTab === 'api' && (
          <ApiDocumentation 
            account={account} 
            isAuthenticated={isAuthenticated}
            authToken={authToken}
            userData={userData}
            onSuccessfulLogin={handleSuccessfulLogin}
          />
        )}
        
        {currentTab === 'wallet' && (
          <WalletConnection 
            account={account} 
            setAccount={setAccount}
            checkIfWalletIsConnected={checkIfWalletIsConnected}
            isAuthenticated={isAuthenticated}
            userData={userData}
          />
        )}
      </main>
    </div>
  );
}

export default App;
