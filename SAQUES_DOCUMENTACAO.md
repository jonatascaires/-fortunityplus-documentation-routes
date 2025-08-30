# 💰 Sistema de Saques - Documentação Atualizada

## 🎯 Nova Estrutura Simplificada

### Rota Única de Saque
```
POST /api/fortunityplus/withdraws/process
```

**Características:**
- ✅ Processamento automático completo
- ✅ Consulta saldo real da blockchain BSC
- ✅ Taxa de 5% aplicada automaticamente
- ✅ Transferência real de USDT
- ✅ Validações de segurança integradas

### Exemplo de Uso

**Request:**
```javascript
{
  "amount": 100
}
```

**Response (Sucesso):**
```javascript
{
  "success": true,
  "message": "Saque processado com sucesso",
  "data": {
    "requestedAmount": 100,
    "feeAmount": 5,
    "netAmount": 95,
    "feeRate": 0.05,
    "transaction": {
      "txHash": "0x1234567890abcdef...",
      "blockNumber": 30123456,
      "status": "confirmed"
    },
    "centralWallet": {
      "address": "0x142508972303783F24905369D27C43E7E10AA3e5",
      "description": "Carteira Central do Sistema"
    }
  }
}
```

## 🔍 Verificação de Elegibilidade

### Rota de Verificação
```
GET /api/fortunityplus/withdraws/check-eligibility/:amount
```

**Características:**
- ✅ Consulta saldo real da carteira central na BSC
- ✅ Valida saldo do usuário
- ✅ Calcula taxas em tempo real
- ✅ Retorna informações da carteira central

### Exemplo de Verificação

**Request:**
```
GET /withdraws/check-eligibility/100
```

**Response:**
```javascript
{
  "success": true,
  "message": "Usuário elegível para saque",
  "data": {
    "eligible": true,
    "requestedAmount": 100,
    "feeAmount": 5,
    "netAmount": 95,
    "centralWallet": {
      "address": "0x142508972303783F24905369D27C43E7E10AA3e5",
      "description": "Carteira Central do Sistema",
      "currentBalance": 50000
    }
  }
}
```

## 🔧 Especificações Técnicas

### Carteira Central
- **Endereço:** `0x142508972303783F24905369D27C43E7E10AA3e5`
- **Rede:** BSC (Binance Smart Chain)
- **Token:** USDT (0x55d398326f99059fF775485246999027B3197955)
- **Chave Privada:** Criptografada no banco de dados

### Processo de Saque
1. **Validação de Parâmetros:** Verifica valor mínimo (1 USDT)
2. **Consulta de Saldos:** Saldo do usuário + saldo real da carteira central na BSC
3. **Cálculo de Taxas:** Taxa fixa de 5% sobre o valor solicitado
4. **Verificação de Elegibilidade:** Saldo suficiente em ambas as carteiras
5. **Execução da Transferência:** Transferência real na blockchain BSC
6. **Atualização de Registros:** Saldos e histórico atualizados

### Segurança
- ✅ Autenticação obrigatória via token JWT
- ✅ Chave privada criptografada no banco
- ✅ Validação de endereços na blockchain
- ✅ Confirmação de transação na blockchain
- ✅ Logs detalhados de auditoria

## 📋 Outras Rotas Disponíveis

### Histórico de Saques
```
GET /api/fortunityplus/withdraws/history
```

### Estatísticas de Saques
```
GET /api/fortunityplus/withdraws/stats
```

## 🚀 Vantagens da Nova Estrutura

1. **Simplicidade:** Uma única rota para tudo
2. **Confiabilidade:** Consulta saldos reais da blockchain
3. **Transparência:** Informações da carteira central expostas
4. **Segurança:** Transferências reais na blockchain
5. **Auditoria:** Logs completos de todas as operações

---

Para mais detalhes, consulte o arquivo `ApiDocumentation.js` ou acesse a interface de documentação da API.
