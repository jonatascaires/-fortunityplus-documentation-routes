import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8181/api/fortunityplus';

// Configuração das rotas da API
const API_ROUTES = {
  auth: {
    title: '🔐 Autenticação',
    description: 'Endpoints para autenticação de usuários via assinatura Web3',
    endpoints: [
      {
        method: 'POST',
        path: '/auth/login',
        description: 'Login do usuário com assinatura Web3',
        explanation: 'Autentica o usuário verificando a assinatura da carteira Web3. Retorna um token JWT para usar em requisições autenticadas. Se for um novo usuário, cria automaticamente o registro no sistema.',
        params: { 
          walletAddress: 'string', 
          signature: 'string', 
          message: 'string', 
          nonce: 'string' 
        },
        example: { 
          walletAddress: '0x742d35Cc6609F9532C7C3087D94D8080b3C87c3B',
          signature: '0x1234567890abcdef...',
          message: 'Login message with nonce',
          nonce: '12345'
        }
      },
      {
        method: 'GET',
        path: '/auth/nonce/:walletAddress',
        description: 'Obter nonce para autenticação',
        explanation: 'Gera um código único (nonce) que deve ser usado na mensagem de login. Essencial para evitar ataques de replay e garantir segurança da autenticação.',
        pathParams: { walletAddress: 'Endereço da carteira' },
        example: { walletAddress: '0x742d35Cc6609F9532C7C3087D94D8080b3C87c3B' }
      },
      {
        method: 'GET',
        path: '/auth/validate',
        description: 'Validar token atual',
        explanation: 'Verifica se o token JWT ainda está válido e ativo. Útil para verificar se o usuário ainda está logado antes de fazer operações importantes.',
        needsAuth: true
      }
    ]
  },
  users: {
    title: '👤 Usuários',
    description: 'Gestão de dados dos usuários (autenticados)',
    endpoints: [
      {
        method: 'GET',
        path: '/users/me',
        description: 'Obter dados do usuário logado',
        explanation: 'Retorna informações completas do usuário autenticado incluindo saldo, nível, data de registro, upline e estatísticas básicas. Essencial para mostrar o perfil do usuário no dashboard.',
        needsAuth: true,
        note: 'O userAddress é extraído automaticamente do token de autenticação'
      },
      {
        method: 'GET',
        path: '/users/me/network',
        description: 'Obter rede do usuário logado',
        explanation: 'Mostra a árvore de indicações do usuário (downline), incluindo informações sobre usuários diretos e indiretos na rede. Usado para visualizar a estrutura de marketing multinível.',
        needsAuth: true,
        note: 'O userAddress é extraído automaticamente do token de autenticação'
      },
      {
        method: 'GET',
        path: '/users/me/debt',
        description: 'Obter dívida do usuário logado',
        explanation: 'Calcula quanto o sistema deve ao usuário em comissões, bônus de rede e outros ganhos pendentes. Importante para mostrar valores disponíveis para saque.',
        needsAuth: true,
        note: 'O userAddress é extraído automaticamente do token de autenticação'
      }
    ]
  },
  positions: {
    title: '📊 Posições',
    description: 'Gestão de posições de investimento do usuário autenticado',
    endpoints: [
      {
        method: 'GET',
        path: '/positions/me',
        description: 'Obter posições do usuário logado',
        explanation: 'Lista todas as posições de investimento do usuário com paginação. Inclui status, valores, datas e rendimentos de cada posição. Ideal para mostrar histórico completo de investimentos.',
        queryParams: {
          page: 'Número da página (padrão: 1)',
          limit: 'Itens por página (padrão: 10, máximo: 50)',
          status: 'Filtrar por status (ativa, inativa, concluída)',
          sortBy: 'Ordenar por campo (createdAt, amount, status)',
          sortOrder: 'Ordem (asc, desc - padrão: desc)'
        },
        needsAuth: true,
        note: 'Retorna posições do usuário identificado pelo token'
      },
      {
        method: 'GET',
        path: '/positions/me/summary',
        description: 'Resumo das posições do usuário logado',
        explanation: 'Fornece estatísticas consolidadas das posições: total investido, rendimento acumulado, posições ativas/inativas, e métricas de performance. Perfeito para dashboards.',
        needsAuth: true,
        note: 'Resumo das posições do usuário identificado pelo token'
      },
      {
        method: 'POST',
        path: '/positions/me',
        description: 'Criar nova posição para o usuário logado',
        explanation: 'Cria uma ou múltiplas posições de investimento. Cada posição custa 7 USDT. Use o multiplicador para criar várias posições de uma vez. O sistema valida saldo disponível antes de criar.',
        params: { multiplier: 'number (1-100, padrão: 1) - Quantidade de posições a criar' },
        needsAuth: true,
        note: 'Posição criada automaticamente para o usuário do token'
      },
      {
        method: 'GET',
        path: '/positions/me/:positionId',
        description: 'Detalhes de uma posição específica',
        explanation: 'Mostra informações detalhadas de uma posição específica incluindo histórico de rendimentos, status atual, datas importantes e projeções. Inclui verificação de propriedade.',
        pathParams: { positionId: 'ID da posição' },
        needsAuth: true,
        note: 'Verificação de propriedade da posição pelo token do usuário'
      }
    ]
  },
  transfers: {
    title: '💸 Transferências',
    description: 'Sistema de transferências para usuário autenticado',
    endpoints: [
      {
        method: 'GET',
        path: '/transfers/check-balance',
        description: 'Verificar saldo para transferência do usuário logado',
        explanation: 'Verifica se o usuário tem saldo suficiente para realizar uma transferência. Retorna saldo disponível, limites e taxas aplicáveis. Essencial antes de criar transferências.',
        queryParams: {
          amount: 'Valor da transferência para simular (opcional)'
        },
        needsAuth: true,
        note: 'Verifica saldo do usuário identificado pelo token'
      },
      {
        method: 'GET',
        path: '/transfers/me/stats',
        description: 'Estatísticas de transferências do usuário logado',
        explanation: 'Mostra estatísticas completas de transferências: total enviado/recebido, quantidade de transações, transferências por período e análise de padrões de uso.',
        needsAuth: true,
        note: 'Estatísticas do usuário identificado pelo token'
      },
      {
        method: 'POST',
        path: '/transfers/auto-process',
        description: 'Criar e processar transferência automaticamente',
        explanation: 'Cria e executa uma transferência instantaneamente. Aplica taxa de 5% para DEBT automaticamente. Ideal para transferências simples que não precisam de aprovação manual.',
        params: { 
          receiverWalletAddress: 'string - Endereço da carteira destinatária', 
          amount: 'number - Valor a transferir (em USDT)',
          description: 'string (opcional) - Descrição da transferência'
        },
        needsAuth: true,
        note: 'Remetente identificado automaticamente pelo token'
      },
      {
        method: 'GET',
        path: '/transfers/me/history',
        description: 'Histórico de transferências do usuário logado',
        explanation: 'Lista completa de todas as transferências enviadas e recebidas pelo usuário com filtros por data, status e tipo. Inclui paginação e busca avançada para análise histórica.',
        queryParams: {
          page: 'Número da página (padrão: 1)',
          limit: 'Itens por página (padrão: 10, máximo: 50)',
          type: 'Tipo de transferência (sent, received, all - padrão: all)',
          status: 'Status (pending, processing, completed, failed, cancelled)',
          sortBy: 'Ordenar por (createdAt, amount, status)',
          sortOrder: 'Ordem (asc, desc - padrão: desc)',
          dateFrom: 'Data inicial (YYYY-MM-DD)',
          dateTo: 'Data final (YYYY-MM-DD)'
        },
        needsAuth: true,
        note: 'Histórico do usuário identificado pelo token'
      }
    ]
  },
  deposits: {
    title: '🏦 Depósitos',
    description: 'Sistema de depósitos automático de carteiras internas para a carteira central',
    endpoints: [
      {
        method: 'POST',
        path: '/deposits/process',
        description: 'Processar depósito automático do saldo total',
        explanation: 'Processa automaticamente TODO o saldo USDT da carteira interna para a central: verifica saldo USDT na carteira interna, transfere USDT da carteira interna para a carteira central do sistema, credita o valor no saldo do usuário e registra a transação.',
        params: { 
          // Nenhum parâmetro necessário - processa automaticamente todo o saldo USDT
        },
        example: {
          // Corpo vazio - não são necessários parâmetros
        },
        needsAuth: true,
        note: '🚀 AUTOMÁTICO: Processa todo o saldo USDT disponível na carteira interna. Usuário identificado pelo token JWT. Não requer parâmetros no body.',
        responseExample: {
          success: true,
          message: 'Depósito processado automaticamente com sucesso',
          data: {
            userId: '64f8b2c8e1234567890abcdef',
            userAddress: '0x1234...5678',
            internalWallet: '0x5678...9abc',
            processedAmount: 50.5,
            token: 'USDT',
            depositResult: {
              transactionHash: '0xabc123...',
              blockNumber: 12345678,
              gasUsed: '21000',
              gasPrice: '5000000000',
              balanceUpdates: {
                user: { previous: 100.20, current: 150.70, difference: 50.5 },
                internalWallet: { previous: 50.5, current: 0, difference: -50.5 }
              },
              processedAt: '2024-01-15T10:30:00.000Z'
            }
          }
        }
      },
      {
        method: 'GET',
        path: '/deposits/check-eligibility',
        description: 'Verificar elegibilidade para depósito',
        explanation: 'Verifica se o usuário pode fazer depósito: saldo USDT na carteira interna (mínimo 1 USDT), saldo BNB para gas (mínimo 0.001 BNB) e calcula valores estimados.',
        needsAuth: true,
        note: 'Retorna saldos atuais e requisitos mínimos',
        responseExample: {
          success: true,
          data: {
            userAddress: '0x1234...5678',
            eligible: true,
            balances: { usdt: 50.5, bnb: 0.005 },
            requirements: { minUSDT: 1, minBNB: 0.001, hasMinUSDT: true, hasMinBNB: true },
            estimatedCredit: 50.5,
            canDeposit: true
          }
        }
      },
      {
        method: 'GET',
        path: '/deposits/history',
        description: 'Histórico de depósitos',
        explanation: 'Lista todos os depósitos do usuário com paginação, filtros por status e ordenação. Inclui detalhes completos das transações.',
        params: {
          page: 'number (query) - Página (padrão: 1)',
          limit: 'number (query) - Itens por página (padrão: 10)',
          status: 'string (query) - Filtrar por status: pending, processing, completed, failed',
          sortBy: 'string (query) - Campo para ordenação (padrão: createdAt)',
          sortOrder: 'string (query) - Ordem: asc, desc (padrão: desc)'
        },
        needsAuth: true,
        note: 'Lista completa com paginação e filtros',
        responseExample: {
          success: true,
          data: {
            deposits: [
              {
                depositId: '64f8b2c8e1234567890abcdef',
                userAddress: '0x1234...5678',
                depositedAmount: 50.5,
                creditedAmount: 50.5,
                status: 'completed',
                transactionHashes: { centralTransferTx: '0xabc123...' },
                timestamps: { createdAt: '2024-01-15T10:30:00Z', completedAt: '2024-01-15T10:31:00Z' }
              }
            ],
            pagination: { page: 1, limit: 10, total: 25, pages: 3 }
          }
        }
      },
      {
        method: 'GET',
        path: '/deposits/stats',
        description: 'Estatísticas de depósitos',
        explanation: 'Estatísticas completas dos depósitos do usuário: totais, médias, contadores por status e últimas atividades.',
        needsAuth: true,
        note: 'Estatísticas agregadas do usuário',
        responseExample: {
          success: true,
          data: {
            userId: '64f8b2c8e1234567890abcdef',
            userAddress: '0x1234...5678',
            currentBalance: 155.75,
            totalDeposits: 8,
            totalDepositedAmount: 125.50,
            totalCreditedAmount: 125.50,
            completedDeposits: 7,
            pendingDeposits: 1,
            failedDeposits: 0,
            averageDeposit: 15.69,
            lastDeposit: '2024-01-15T10:30:00Z'
          }
        }
      }
    ]
  },
  withdraws: {
    title: '💰 Saques',
    description: 'Sistema simplificado de saques com processamento automático',
    endpoints: [
      {
        method: 'POST',
        path: '/withdraws/process',
        description: 'Processar saque automaticamente',
        explanation: 'Processa saque completo em uma única operação: verifica saldo do usuário, consulta saldo real da carteira central na blockchain BSC, aplica taxa de 5%, executa transferência real de USDT na blockchain e atualiza registros.',
        params: { 
          amount: 'number - Valor solicitado para saque (mínimo: 1 USDT)' 
        },
        example: {
          amount: 100
        },
        needsAuth: true,
        note: 'Usuário identificado automaticamente pelo token. Transferência real na blockchain BSC.',
        responseExample: {
          success: true,
          message: 'Saque processado com sucesso',
          data: {
            requestedAmount: 100,
            feeAmount: 5,
            netAmount: 95,
            feeRate: 0.05,
            transaction: {
              txHash: '0x1234567890abcdef...',
              blockNumber: 30123456,
              status: 'confirmed'
            }
          }
        }
      },
      {
        method: 'GET',
        path: '/withdraws/history',
        description: 'Histórico de saques do usuário logado',
        explanation: 'Lista todos os saques realizados pelo usuário com status, datas, valores e detalhes de processamento. Inclui filtros por período e status para análise histórica.',
        queryParams: {
          page: 'Número da página (padrão: 1)',
          limit: 'Itens por página (padrão: 10, máximo: 50)',
          status: 'Filtrar por status (pending, processing, completed, failed, cancelled)',
          sortBy: 'Ordenar por (createdAt, amount, status)',
          sortOrder: 'Ordem (asc, desc - padrão: desc)',
          dateFrom: 'Data inicial (YYYY-MM-DD)',
          dateTo: 'Data final (YYYY-MM-DD)'
        },
        needsAuth: true,
        note: 'Histórico do usuário identificado pelo token'
      },
      {
        method: 'GET',
        path: '/withdraws/stats',
        description: 'Estatísticas de saques do usuário logado',
        explanation: 'Apresenta métricas consolidadas: total sacado, quantidade de saques, médias por período, saques pendentes e análise de padrões de comportamento.',
        needsAuth: true,
        note: 'Estatísticas do usuário identificado pelo token'
      },
      {
        method: 'GET',
        path: '/withdraws/check-eligibility/:amount',
        description: 'Verificar elegibilidade para saque',
        explanation: 'Verifica se o usuário pode sacar um valor específico. Consulta saldo real da carteira central na blockchain BSC, analisa saldo do usuário, calcula taxas e valida todas as condições antes de permitir o saque.',
        pathParams: { 
          amount: 'Valor do saque a verificar' 
        },
        example: {
          amount: 100
        },
        needsAuth: true,
        note: 'Verificação em tempo real com saldo da blockchain BSC',
        responseExample: {
          success: true,
          message: 'Usuário elegível para saque',
          data: {
            eligible: true,
            requestedAmount: 100,
            feeAmount: 5,
            netAmount: 95,
            centralWallet: {
              address: '0x142508972303783F24905369D27C43E7E10AA3e5',
              description: 'Carteira Central do Sistema',
              currentBalance: 50000
            }
          }
        }
      },
    ]
  },
  'network-bonus': {
    title: '🎁 Bônus de Rede',
    description: 'Sistema de bônus por rede de indicações do usuário autenticado',
    endpoints: [
      {
        method: 'GET',
        path: '/network-bonus/me/received',
        description: 'Bônus recebidos pelo usuário logado',
        explanation: 'Lista todos os bônus que o usuário recebeu por suas indicações na rede. Inclui valores, origem dos bônus, datas e status de pagamento. Essencial para acompanhar ganhos MLM.',
        queryParams: {
          page: 'Número da página (padrão: 1)',
          limit: 'Itens por página (padrão: 10, máximo: 50)',
          level: 'Nível da rede (1-10, vazio para todos)',
          dateFrom: 'Data inicial (YYYY-MM-DD)',
          dateTo: 'Data final (YYYY-MM-DD)',
          sortBy: 'Ordenar por (createdAt, amount, level)',
          sortOrder: 'Ordem (asc, desc - padrão: desc)'
        },
        needsAuth: true,
        note: 'Bônus do usuário identificado pelo token'
      },
      {
        method: 'GET',
        path: '/network-bonus/me/generated',
        description: 'Bônus gerados pelo usuário logado',
        explanation: 'Mostra todos os bônus que as atividades do usuário geraram para seus uplines na rede. Útil para entender como as ações do usuário beneficiam a rede acima dele.',
        queryParams: {
          page: 'Número da página (padrão: 1)',
          limit: 'Itens por página (padrão: 10, máximo: 50)',
          dateFrom: 'Data inicial (YYYY-MM-DD)',
          dateTo: 'Data final (YYYY-MM-DD)',
          sortBy: 'Ordenar por (createdAt, amount)',
          sortOrder: 'Ordem (asc, desc - padrão: desc)'
        },
        needsAuth: true,
        note: 'Bônus gerados pelo usuário identificado pelo token'
      }
    ]
  }
};

function ApiDocumentation({ account, isAuthenticated, authToken, userData, onSuccessfulLogin }) {
  const [selectedCategory, setSelectedCategory] = useState('auth');
  const [selectedEndpoint, setSelectedEndpoint] = useState(null);
  const [testResult, setTestResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({});

  const testEndpoint = async (endpoint) => {
    setIsLoading(true);
    setTestResult(null);

    let url = `${API_BASE_URL}${endpoint.path}`;
    let response;

    try {
      let config = { headers: {} };

      // Substituir parâmetros de path
      if (endpoint.pathParams) {
        Object.keys(endpoint.pathParams).forEach(param => {
          const value = formData[param] || (param === 'userAddress' && account ? account : `example_${param}`);
          url = url.replace(`:${param}`, value);
        });
      }

      // Adicionar query parameters
      if (endpoint.queryParams) {
        const queryParams = new URLSearchParams();
        Object.keys(endpoint.queryParams).forEach(param => {
          const value = formData[param];
          if (value && value.trim() !== '') {
            queryParams.append(param, value);
          }
        });
        const queryString = queryParams.toString();
        if (queryString) {
          url += (url.includes('?') ? '&' : '?') + queryString;
        }
      }

      // Adicionar autenticação se necessário
      if (endpoint.needsAuth && authToken) {
        config.headers['Authorization'] = `Bearer ${authToken}`;
      }

      console.log('🔗 Testando endpoint:', {
        method: endpoint.method,
        url: url,
        headers: config.headers,
        needsAuth: endpoint.needsAuth,
        isAuthenticated: isAuthenticated
      });
      
      if (endpoint.method === 'GET') {
        response = await axios.get(url, config);
      } else if (endpoint.method === 'POST') {
        const data = endpoint.params ? 
          Object.keys(endpoint.params).reduce((acc, key) => {
            acc[key] = formData[key] || endpoint.example?.[key] || `example_${key}`;
            return acc;
          }, {}) : {};
        
        response = await axios.post(url, data, config);
      }

      // Se for endpoint de login e sucesso, salvar dados de autenticação
      if (endpoint.path === '/auth/login' && response.status === 200) {
        onSuccessfulLogin(response.data, formData.walletAddress || account);
      }

      setTestResult({
        success: true,
        status: response.status,
        data: response.data,
        url: url
      });

    } catch (error) {
      setTestResult({
        success: false,
        status: error.response?.status || 'Network Error',
        data: error.response?.data || error.message,
        url: url
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (key, value) => {
    setFormData(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const generateWeb3AuthData = async () => {
    if (!account || !window.ethereum) {
      alert('Conecte sua carteira primeiro!');
      return;
    }

    try {
      // 1. Gerar nonce
      const nonce = Math.floor(Math.random() * 1000000).toString();
      
      // 2. Criar mensagem
      const message = `Login message with nonce: ${nonce}`;
      
      // 3. Assinar com MetaMask
      const signature = await window.ethereum.request({
        method: 'personal_sign',
        params: [message, account],
      });

      // 4. Preencher o formulário automaticamente
      setFormData(prev => ({
        ...prev,
        walletAddress: account,
        signature: signature,
        message: message,
        nonce: nonce
      }));

      alert('✅ Dados de autenticação Web3 gerados automaticamente!');
    } catch (error) {
      console.error('Erro ao gerar dados de autenticação:', error);
      alert('❌ Erro ao gerar assinatura: ' + error.message);
    }
  };

  return (
    <div className="api-documentation">
      <div className="api-header">
        <h2>📚 Documentação da API Fortunity</h2>
        <p>Teste todos os endpoints da API em tempo real</p>
        
        <div className="api-base-url">
          <h3>🔗 URL Base da API</h3>
          <div className="base-url-box">
            <code className="base-url">{API_BASE_URL}</code>
            <button 
              className="copy-button"
              onClick={() => {
                navigator.clipboard.writeText(API_BASE_URL);
                alert('URL copiada para a área de transferência!');
              }}
              title="Copiar URL"
            >
              📋
            </button>
          </div>
          <p className="api-note">
            <strong>Nota:</strong> Todos os endpoints devem ser precedidos por esta URL base. 
            Por exemplo: <code>{API_BASE_URL}/users/0x123...</code>
            <br />
            <strong>⚠️ Importante:</strong> Certifique-se de que o backend está rodando na porta 8181 antes de testar os endpoints.
          </p>
        </div>

        <div className="connection-status">
          <div className="status-grid">
            <div className="status-item">
              <span className="status-label">🔗 Carteira:</span>
              <span className={`status-value ${account ? 'connected' : 'disconnected'}`}>
                {account ? account : 'Não conectada'}
              </span>
            </div>
            <div className="status-item">
              <span className="status-label">🔐 Autenticação:</span>
              <span className={`status-value ${isAuthenticated ? 'authenticated' : 'unauthenticated'}`}>
                {isAuthenticated ? 'Autenticado' : 'Não autenticado'}
              </span>
            </div>
            {isAuthenticated && userData && (
              <div className="status-item">
                <span className="status-label">👤 Usuário:</span>
                <span className="status-value authenticated">
                  {userData.name || userData.address || 'Usuário logado'}
                </span>
              </div>
            )}
          </div>
          {!isAuthenticated && (
            <p className="auth-instruction">
              ⚠️ Conecte sua carteira e faça login para testar endpoints autenticados
            </p>
          )}
        </div>
      </div>

      <div className="api-content">
        <nav className="api-sidebar">
          <h3>Categorias</h3>
          {Object.keys(API_ROUTES).map(category => (
            <button
              key={category}
              className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
              onClick={() => {
                setSelectedCategory(category);
                setSelectedEndpoint(null);
                setTestResult(null);
              }}
            >
              {API_ROUTES[category].title}
            </button>
          ))}
        </nav>

        <div className="api-main">
          <div className="category-info">
            <h3>{API_ROUTES[selectedCategory].title}</h3>
            <p>{API_ROUTES[selectedCategory].description}</p>
          </div>

          {selectedCategory === 'auth' && (
            <div className="api-info-section">
              <h4>🔐 Como Funciona a Autenticação Web3</h4>
              <div className="auth-flow">
                <div className="auth-step">
                  <h5>1️⃣ Gerar Nonce</h5>
                  <p>O frontend deve gerar um nonce único (número aleatório) para cada tentativa de login.</p>
                </div>
                <div className="auth-step">
                  <h5>2️⃣ Criar Mensagem</h5>
                  <p>Criar uma mensagem contendo o nonce: "Login message with nonce: [NONCE_VALUE]"</p>
                </div>
                <div className="auth-step">
                  <h5>3️⃣ Assinar Mensagem</h5>
                  <p>Usar MetaMask para assinar a mensagem com a chave privada do usuário.</p>
                </div>
                <div className="auth-step">
                  <h5>4️⃣ Enviar para API</h5>
                  <p>Enviar walletAddress, signature, message e nonce para /auth/login</p>
                </div>
              </div>
              
              <div className="auth-example">
                <h5>📝 Exemplo de Implementação JavaScript:</h5>
                <pre className="code-example">{`// 1. Gerar nonce
const nonce = Math.floor(Math.random() * 1000000).toString();

// 2. Criar mensagem
const message = 'Login message with nonce: ' + nonce;

// 3. Assinar com MetaMask
const signature = await window.ethereum.request({
  method: 'personal_sign',
  params: [message, walletAddress],
});

// 4. Enviar para API
const response = await fetch('/api/fortunityplus/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    walletAddress,
    signature,
    message,
    nonce
  })
});`}</pre>
              </div>
            </div>
          )}

          {selectedCategory === 'auth' && (
            <div className="api-info-section">
              <h4>ℹ️ Informações Gerais da API</h4>
              <div className="info-grid">
                <div className="info-card">
                  <h5>🔐 Autenticação</h5>
                  <p>Todos os endpoints autenticados extraem automaticamente o userAddress do token JWT no header Authorization.</p>
                </div>
                <div className="info-card">
                  <h5>🌐 Rede</h5>
                  <p>Todos os endereços de carteira devem ser da Binance Smart Chain (BSC).</p>
                </div>
                <div className="info-card">
                  <h5>📦 Formato</h5>
                  <p>Todas as respostas são em formato JSON. Parâmetros POST no body da requisição.</p>
                </div>
                <div className="info-card">
                  <h5>🛡️ Segurança</h5>
                  <p>Rotas autenticadas identificam o usuário pelo token, não por parâmetros na URL.</p>
                </div>
              </div>
            </div>
          )}

          <div className="endpoints-list">
            {API_ROUTES[selectedCategory].endpoints.map((endpoint, index) => (
              <div key={index} className="endpoint-card">
                <div className="endpoint-header">
                  <span className={`method-badge ${endpoint.method.toLowerCase()}`}>
                    {endpoint.method}
                  </span>
                  <code className="endpoint-path">{endpoint.path}</code>
                  {endpoint.needsAuth && <span className="auth-badge">🔒 Auth</span>}
                </div>
                
                <p className="endpoint-description">{endpoint.description}</p>

                {endpoint.explanation && (
                  <div className="endpoint-explanation">
                    <h4>💡 Como funciona:</h4>
                    <p className="explanation-text">{endpoint.explanation}</p>
                  </div>
                )}

                {endpoint.note && (
                  <div className="endpoint-note">
                    <span className="note-icon">💡</span>
                    <span className="note-text">{endpoint.note}</span>
                  </div>
                )}

                <div className="endpoint-details">
                  {endpoint.pathParams && (
                    <div className="params-section">
                      <h4>Parâmetros de Path:</h4>
                      {Object.entries(endpoint.pathParams).map(([param, desc]) => (
                        <div key={param} className="param-item">
                          <label>{param}:</label>
                          <input
                            type="text"
                            placeholder={desc}
                            value={formData[param] || ''}
                            onChange={(e) => handleInputChange(param, e.target.value)}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {endpoint.queryParams && (
                    <div className="params-section">
                      <h4>Parâmetros de Query (Opcionais):</h4>
                      {Object.entries(endpoint.queryParams).map(([param, desc]) => (
                        <div key={param} className="param-item">
                          <label>{param}:</label>
                          <input
                            type="text"
                            placeholder={desc}
                            value={formData[param] || ''}
                            onChange={(e) => handleInputChange(param, e.target.value)}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {endpoint.params && (
                    <div className="params-section">
                      <h4>Parâmetros do Body:</h4>
                      
                      {/* Botão especial para autenticação Web3 */}
                      {endpoint.path === '/auth/login' && account && (
                        <div className="web3-auth-helper">
                          <button
                            className="web3-auth-button"
                            onClick={generateWeb3AuthData}
                          >
                            🔐 Gerar Autenticação Web3 Automaticamente
                          </button>
                          <p className="helper-text">
                            Clique para gerar automaticamente signature, message e nonce usando sua carteira conectada.
                          </p>
                        </div>
                      )}
                      
                      {Object.entries(endpoint.params).map(([param, type]) => (
                        <div key={param} className="param-item">
                          <label>{param} ({type}):</label>
                          <input
                            type={type === 'number' ? 'number' : 'text'}
                            placeholder={`${param} (${type})`}
                            value={formData[param] || ''}
                            onChange={(e) => handleInputChange(param, e.target.value)}
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    className="test-button"
                    onClick={() => testEndpoint(endpoint)}
                    disabled={isLoading || (endpoint.needsAuth && !isAuthenticated)}
                  >
                    {isLoading ? '⏳ Testando...' : '🧪 Testar Endpoint'}
                  </button>

                  {endpoint.needsAuth && !isAuthenticated && (
                    <p className="auth-warning">⚠️ Faça login primeiro para testar este endpoint</p>
                  )}
                  
                  {endpoint.path === '/auth/login' && !account && (
                    <p className="auth-warning">⚠️ Conecte sua carteira primeiro para fazer login</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {testResult && (
            <div className={`test-result ${testResult.success ? 'success' : 'error'}`}>
              <h4>📋 Resultado do Teste</h4>
              <div className="result-header">
                <span className={`status-badge ${testResult.success ? 'success' : 'error'}`}>
                  Status: {testResult.status}
                </span>
                <code className="result-url">{testResult.url}</code>
              </div>
              <pre className="result-data">
                {JSON.stringify(testResult.data, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ApiDocumentation;
