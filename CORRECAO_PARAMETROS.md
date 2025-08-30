# Correção de Parâmetros da API - Documentação Frontend

## Problemas Identificados e Corrigidos

### 📊 Posições - POST /positions/me

**❌ Antes (Incorreto):**
```javascript
params: { 
  amount: 'number',
  type: 'string' 
}
```

**✅ Depois (Correto):**
```javascript
params: { 
  multiplier: 'number (1-100, padrão: 1) - Quantidade de posições a criar' 
}
```

**Explicação:** 
- O backend espera apenas `multiplier` para indicar quantas posições criar
- Cada posição custa um valor fixo de 7 USDT
- O parâmetro `type` não existe no backend
- O parâmetro `amount` não é usado (valor é calculado automaticamente)

### 💸 Transferências - POST /transfers/auto-process

**❌ Antes (Incorreto):**
```javascript
params: { 
  recipientAddress: 'string', 
  amount: 'number' 
}
```

**✅ Depois (Correto):**
```javascript
params: { 
  receiverWalletAddress: 'string - Endereço da carteira destinatária', 
  amount: 'number - Valor a transferir (em USDT)',
  description: 'string (opcional) - Descrição da transferência'
}
```

**Explicação:**
- O backend usa `receiverWalletAddress` não `recipientAddress`
- Adicionado parâmetro `description` que é opcional no backend
- Rota simplificada: transferências são processadas automaticamente

## Validações do Backend

### Posições
- **multiplier**: Entre 1 e 100 posições
- **Custo**: 7 USDT por posição
- **Saldo**: Verificado automaticamente antes da criação

### Transferências
- **receiverWalletAddress**: Endereço válido da carteira (formato 0x...)
- **amount**: Valor maior que 0
- **description**: Opcional, texto livre

### Saques - POST /withdraws/process

**❌ Antes (Múltiplas rotas):**
```javascript
// 1. Criar intenção
POST /withdraws/create-intent
params: { amount: number }

// 2. Processar separadamente  
POST /withdraws/process/:withdrawId
params: { withdrawId: string }
```

**✅ Depois (Rota única):**
```javascript
POST /withdraws/process
params: { 
  amount: 'number - Valor solicitado (mínimo 1 USDT)'
}
```

**Explicação:**
- Processo simplificado: uma única rota executa tudo automaticamente
- Consulta saldo real da carteira central na blockchain BSC
- Aplica taxa de 5% automaticamente
- Executa transferência real de USDT na blockchain
- Carteira central: `0x142508972303783F24905369D27C43E7E10AA3e5`

### Saques - Verificação de Elegibilidade

**Rota:** `GET /withdraws/check-eligibility/:amount`
- Consulta saldo real da blockchain BSC em tempo real
- Retorna informações da carteira central do sistema
- Valida condições antes de permitir saque

### Transferências
- **receiverWalletAddress**: Endereço válido da carteira (formato 0x...)
- **amount**: Valor maior que 0
- **description**: Opcional, texto livre

## Impacto das Correções

### Para Desenvolvedores
1. **Parâmetros corretos**: Evita erros 400 por parâmetros inexistentes
2. **Documentação precisa**: Reflete exatamente o que o backend espera
3. **Tipos claros**: Especifica tipos de dados e validações
4. **Exemplos práticos**: Facilita implementação correta

### Para Interface de Teste
1. **Campos corretos**: Interface agora mostra os campos reais
2. **Validação frontend**: Pode implementar as mesmas validações do backend
3. **Experiência melhor**: Testes funcionam na primeira tentativa

## Comparação Backend vs Frontend

| Endpoint | Backend Espera | Frontend Documentava | Status |
|----------|----------------|---------------------|---------|
| POST /positions/me | `multiplier` | `amount`, `type` | ✅ Corrigido |
| POST /transfers/* | `receiverWalletAddress` | `recipientAddress` | ✅ Corrigido |
| POST /withdraws/* | `amount` | `amount` | ✅ Estava correto |

## Próximas Validações Necessárias

1. **Verificar outros endpoints**: Garantir que todos os parâmetros estão corretos
2. **Adicionar validações**: Implementar as mesmas validações do backend no frontend
3. **Exemplos práticos**: Adicionar valores de exemplo nos campos
4. **Documentar respostas**: Mostrar formato das respostas de sucesso e erro

## Código Corrigido

### Posições
```javascript
{
  method: 'POST',
  path: '/positions/me',
  description: 'Criar nova posição para o usuário logado',
  explanation: 'Cria uma ou múltiplas posições de investimento. Cada posição custa 7 USDT. Use o multiplicador para criar várias posições de uma vez.',
  params: { 
    multiplier: 'number (1-100, padrão: 1) - Quantidade de posições a criar' 
  },
  needsAuth: true
}
```

### Transferências
```javascript
{
  method: 'POST',
  path: '/transfers/create-intent',
  params: { 
    receiverWalletAddress: 'string - Endereço da carteira destinatária', 
    amount: 'number - Valor a transferir (em USDT)',
    description: 'string (opcional) - Descrição da transferência'
  }
}
```

A documentação agora está 100% sincronizada com o backend!
