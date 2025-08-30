# 🏦 Sistema de Depósitos - FortunityPlus

## Visão Geral

O sistema de depósitos permite que os usuários transfiram USDT de suas carteiras internas para a carteira central do sistema, creditando automaticamente o valor no saldo da conta.

## Fluxo de Depósito

### 1. Verificação de Elegibilidade
- ✅ Usuário deve ter USDT em sua `internalWallet`
- ✅ Usuário deve ter BNB suficiente para gas
- ✅ Valor mínimo: 1 USDT

### 2. Processamento Automático
1. **Validação**: Verifica saldos e elegibilidade
2. **Transferência**: Move USDT da carteira interna para a central
3. **Crédito**: Adiciona valor ao saldo do usuário
4. **Registro**: Salva transação no histórico

## Endpoints da API

### 🔐 Rotas Autenticadas (Recomendadas)

Todas as rotas autenticadas usam JWT token e identificam o usuário automaticamente.

#### `POST /api/fortunityplus/deposits/process`
Processa depósito automaticamente do saldo total de USDT da carteira interna.

**Características:**
- 🚀 **Automático**: Processa TODO o saldo USDT disponível na carteira interna
- 🔒 **Seguro**: Identificação do usuário via token JWT
- ⚡ **Simples**: Não requer parâmetros no body
- 📊 **Completo**: Transferência real + crédito + histórico

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Body:**
```json
// Nenhum parâmetro necessário!
// A rota automaticamente processa todo o saldo USDT da carteira interna
{}
```

**Resposta de Sucesso:**
```json
{
  "success": true,
  "message": "Depósito processado automaticamente com sucesso",
  "data": {
    "userId": "64f8b2c8e1234567890abcdef",
    "userAddress": "0x1234...5678", 
    "internalWallet": "0x5678...9abc",
    "processedAmount": 10.5,
    "token": "USDT",
    "depositResult": {
      "transactionHash": "0xabc123...",
      "blockNumber": 12345678,
      "gasUsed": "21000",
      "gasPrice": "5000000000",
      "balanceUpdates": {
        "user": {
          "previous": 45.20,
          "current": 55.70,
          "difference": 10.5
        },
        "internalWallet": {
          "previous": 10.5,
          "current": 0,
          "difference": -10.5
        }
      },
      "processedAt": "2024-01-15T10:30:00.000Z"
    }
  }
}
```

**Resposta de Erro (Saldo Insuficiente):**
```json
{
  "success": false,
  "message": "Saldo insuficiente de USDT na carteira interna",
  "data": {
    "currentBalance": 0,
    "internalWallet": "0x5678...9abc"
  }
}
```

#### `GET /api/fortunityplus/deposits/check-eligibility`
Verifica se o usuário pode fazer depósito.

**Resposta:**
```json
{
  "success": true,
  "data": {
    "userAddress": "0x1234...5678",
    "eligible": true,
    "balances": {
      "usdt": 10.5,
      "bnb": 0.005
    },
    "requirements": {
      "minUSDT": 1,
      "minBNB": 0.001,
      "hasMinUSDT": true,
      "hasMinBNB": true
    },
    "estimatedCredit": 10.5,
    "canDeposit": true
  }
}
```

#### `GET /api/fortunityplus/deposits/history`
Histórico de depósitos do usuário.

**Query Parameters:**
- `page` (default: 1)
- `limit` (default: 10)
- `status` (optional): pending, processing, completed, failed
- `sortBy` (default: createdAt)
- `sortOrder` (default: desc)

**Resposta:**
```json
{
  "success": true,
  "data": {
    "deposits": [
      {
        "_id": "64f8b2c8e1234567890abcdef",
        "depositId": "64f8b2c8e1234567890abcdef",
        "userAddress": "0x1234...5678",
        "internalWallet": "0x5678...9abc",
        "depositedAmount": 10.5,
        "creditedAmount": 10.5,
        "status": "completed",
        "transactionHashes": {
          "centralTransferTx": "0xabc123..."
        },
        "timestamps": {
          "createdAt": "2024-01-15T10:30:00.000Z",
          "completedAt": "2024-01-15T10:31:00.000Z"
        }
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "pages": 3
    }
  }
}
```

#### `GET /api/fortunityplus/deposits/stats`
Estatísticas de depósitos do usuário.

**Resposta:**
```json
{
  "success": true,
  "message": "Estatísticas de depósitos obtidas com sucesso",
  "data": {
    "userId": "64f8b2c8e1234567890abcdef",
    "userAddress": "0x1234...5678",
    "internalWallet": "0x5678...9abc",
    "currentBalance": 155.75,
    "totalDeposits": 8,
    "totalDepositedAmount": 125.50,
    "totalUSDTDeposited": 125.50,
    "totalBNBDeposited": 0.025,
    "totalCreditedAmount": 125.50,
    "totalFees": 0,
    "completedDeposits": 7,
    "pendingDeposits": 1,
    "failedDeposits": 0,
    "averageDeposit": 15.69,
    "lastDeposit": "2024-01-15T10:30:00.000Z",
    "feeRate": 0
  }
}
```

### 📊 Rotas Legacy (Desenvolvimento)

Mantidas para compatibilidade durante o desenvolvimento.

- `GET /api/fortunityplus/deposits/check-balances/:userId`
- `GET /api/fortunityplus/deposits/stats/:userId`
- `POST /api/fortunityplus/deposits/auto-process/:userId`
- `GET /api/fortunityplus/deposits/user/:userId`

## Estados do Depósito

| Status | Descrição |
|--------|-----------|
| `pending` | Depósito criado, aguardando processamento |
| `processing` | Transferência blockchain em andamento |
| `completed` | Depósito concluído com sucesso |
| `failed` | Falha no processamento |
| `cancelled` | Depósito cancelado |

## Integração com Blockchain

### Rede: Binance Smart Chain (BSC)
- **USDT Contract**: `0x55d398326f99059fF775485246999027B3197955`
- **Decimals**: 18
- **Gas Token**: BNB

### Requisitos de Gas
- **Mínimo BNB**: 0.001 BNB
- **Estimativa Gas**: ~50,000 - 80,000 units
- **Gas Price**: Dinâmico conforme rede

## Modelo de Dados

### DepositHistory Schema
```javascript
{
  depositId: String,           // ID único do depósito
  userId: ObjectId,            // Referência ao usuário
  userAddress: String,         // Endereço da carteira externa
  internalWallet: String,      // Endereço da carteira interna
  depositedAmount: Number,     // Valor total depositado
  bnbAmount: Number,           // Quantidade de BNB na carteira
  usdtAmount: Number,          // Quantidade de USDT depositada
  creditedAmount: Number,      // Valor creditado ao usuário
  feeAmount: Number,           // Taxa cobrada (se houver)
  status: String,              // Status atual
  transactionHashes: {
    usdtTx: String,            // Hash da transação USDT
    bnbTx: String,             // Hash da transação BNB
    centralTransferTx: String  // Hash da transferência para central
  },
  balanceUpdates: {
    userPreviousBalance: Number,
    userCurrentBalance: Number,
    internalWalletPreviousBalance: Number,
    internalWalletCurrentBalance: Number
  },
  timestamps: {
    createdAt: Date,
    processedAt: Date,
    completedAt: Date,
    updatedAt: Date
  }
}
```

## Tratamento de Erros

### Códigos de Erro Comuns

| Código | Mensagem | Causa |
|--------|----------|-------|
| 400 | "Endereço do usuário é obrigatório" | Token JWT inválido |
| 400 | "Usuário não encontrado" | UserId não existe |
| 400 | "Usuário não possui carteira interna configurada" | internalWallet vazio |
| 400 | "USDT insuficiente na carteira interna" | Saldo USDT < 1 |
| 400 | "BNB insuficiente para gas" | Saldo BNB < 0.001 |
| 400 | "Falha na transferência blockchain" | Erro na transação |

## Configuração de Ambiente

### Variáveis Necessárias
```env
# Blockchain
BSC_RPC_URL=https://bsc-dataseed1.binance.org/
USDT_CONTRACT_ADDRESS=0x55d398326f99059fF775485246999027B3197955

# Carteira Central
CENTRAL_WALLET_USER_ID=66f7043b3bb065d5777c2db6
CENTRAL_WALLET_ADDRESS=0x0C4a74fD3A821bBf351E6f9B4BD120FEe50E4B03

# Configurações de Depósito
DEPOSIT_FEE_RATE=0              # 0% taxa por padrão
MIN_USDT_DEPOSIT=1              # 1 USDT mínimo
MIN_BNB_FOR_GAS=0.001           # 0.001 BNB mínimo

# Criptografia
ENCRYPTION_KEY=your-32-character-secret-key-here
```

## Fluxo de Processamento Detalhado

### 1. Verificação Inicial
```javascript
// Verificar usuário e carteira interna
const user = await FortunityUsers.findOne({ userAddress });
if (!user.internalWallet) throw new Error('Carteira interna não configurada');

// Verificar saldos
const usdtBalance = await getUSDTBalance(user.internalWallet);
const bnbBalance = await getBNBBalance(user.internalWallet);
```

### 2. Criação do Registro
```javascript
// Criar registro no histórico
const depositRecord = new DepositHistory({
  depositId: new mongoose.Types.ObjectId().toString(),
  userId: user._id,
  userAddress: user.userAddress,
  internalWallet: user.internalWallet,
  depositedAmount: usdtAmount,
  status: 'pending'
});
await depositRecord.save();
```

### 3. Transferência Blockchain
```javascript
// Descriptografar chave privada da carteira interna
const privateKey = decrypt(user.privateKey);

// Executar transferência USDT
const wallet = new ethers.Wallet(privateKey, provider);
const usdtContract = new ethers.Contract(USDT_ADDRESS, USDT_ABI, wallet);
const tx = await usdtContract.transfer(CENTRAL_WALLET_ADDRESS, amountWei);
```

### 4. Atualização de Saldos
```javascript
// Creditar saldo no usuário
const newBalance = currentBalance + creditedAmount;
await FortunityUsers.findByIdAndUpdate(userId, {
  balance: newBalance,
  lastDeposit: new Date(),
  $inc: { 
    totalDeposited: creditedAmount,
    depositCount: 1
  }
});
```

### 5. Finalização
```javascript
// Marcar como concluído
await DepositHistory.findOneAndUpdate(
  { depositId },
  { 
    status: 'completed',
    transactionHash: txHash,
    'timestamps.completedAt': new Date()
  }
);
```

## Monitoramento e Logs

### Logs de Sistema
```javascript
console.log(`🚀 [DEPOSIT] Iniciando depósito: ${userAddress}`);
console.log(`💰 [DEPOSIT] Saldos verificados: USDT=${usdtBalance}, BNB=${bnbBalance}`);
console.log(`📤 [DEPOSIT] Transferindo ${amount} USDT para central...`);
console.log(`✅ [DEPOSIT] Transferência concluída: ${txHash}`);
console.log(`💳 [DEPOSIT] Saldo creditado: ${previousBalance} → ${newBalance}`);
```

### Métricas Importantes
- **Taxa de Sucesso**: % de depósitos completed vs total
- **Tempo Médio**: Tempo entre criação e conclusão
- **Volume Diário**: Total depositado por dia
- **Falhas de Gas**: Depósitos que falharam por falta de BNB

## Segurança

### Criptografia de Chaves
- Chaves privadas armazenadas criptografadas no banco
- Descriptografia apenas durante execução de transações
- Chaves nunca expostas em logs ou respostas da API

### Validações
- Verificação de propriedade da carteira interna
- Validação de saldos antes da transferência
- Confirmação de transações na blockchain

### Rate Limiting
- Limite de depósitos por usuário por dia
- Proteção contra ataques de spam
- Monitoramento de padrões suspeitos

## Troubleshooting

### Problemas Comuns

#### Depósito com status "processing" travado
```bash
# Verificar se a transação foi minerada
curl -X GET "https://api.bscscan.com/api?module=transaction&action=gettxreceiptstatus&txhash=<TX_HASH>&apikey=<API_KEY>"

# Se confirmada, atualizar status manualmente
db.deposithistories.updateOne(
  { transactionHashes.centralTransferTx: "<TX_HASH>" },
  { $set: { status: "completed", "timestamps.completedAt": new Date() } }
)
```

#### Erro "BNB insuficiente para gas"
```javascript
// Verificar saldo BNB atual
const bnbBalance = await getBNBBalance(internalWallet);
console.log(`Saldo BNB atual: ${bnbBalance}`);

// Usuário deve depositar mais BNB na carteira interna
```

#### Erro de chave privada
```javascript
// Verificar se o usuário tem chave privada criptografada
const user = await FortunityUsers.findOne({ userAddress });
console.log('Tem chave privada:', !!user.privateKey);
```

## Próximos Passos

### Funcionalidades Futuras
- [ ] Suporte a múltiplas moedas (BTC, ETH)
- [ ] Depósitos automáticos via webhooks
- [ ] Interface web para monitoramento
- [ ] Alertas automáticos para administradores
- [ ] Relatórios financeiros detalhados

### Otimizações
- [ ] Cache de saldos para reduzir chamadas RPC
- [ ] Processamento em lote de múltiplos depósitos
- [ ] Estimativa dinâmica de gas price
- [ ] Retry automático para transações falhadas
