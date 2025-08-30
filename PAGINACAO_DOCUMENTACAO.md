# Parâmetros de Paginação e Query - Documentação da API

## Melhorias Implementadas

Adicionado suporte completo para **parâmetros de query** na documentação da API, incluindo paginação, filtros e ordenação para todas as rotas que suportam essas funcionalidades.

## Rotas com Paginação Documentada

### 📊 Posições
**GET /positions/me**
- `page`: Número da página (padrão: 1)
- `limit`: Itens por página (padrão: 10, máximo: 50)
- `status`: Filtrar por status (ativa, inativa, concluída)
- `sortBy`: Ordenar por campo (createdAt, amount, status)
- `sortOrder`: Ordem (asc, desc - padrão: desc)

**Exemplo de uso:**
```
GET /positions/me?page=2&limit=20&status=ativa&sortBy=amount&sortOrder=desc
```

### 💸 Transferências
**GET /transfers/me/history**
- `page`: Número da página (padrão: 1)
- `limit`: Itens por página (padrão: 10, máximo: 50)
- `type`: Tipo (sent, received, all - padrão: all)
- `status`: Status (pending, processing, completed, failed, cancelled)
- `sortBy`: Ordenar por (createdAt, amount, status)
- `sortOrder`: Ordem (asc, desc - padrão: desc)
- `dateFrom`: Data inicial (YYYY-MM-DD)
- `dateTo`: Data final (YYYY-MM-DD)

**Exemplo de uso:**
```
GET /transfers/me/history?page=1&limit=10&type=sent&status=completed&dateFrom=2025-01-01&dateTo=2025-01-31
```

**GET /transfers/check-balance**
- `amount`: Valor da transferência para simular (opcional)

### 💰 Saques
**GET /withdraws/history**
- `page`: Número da página (padrão: 1)
- `limit`: Itens por página (padrão: 10, máximo: 50)
- `status`: Filtrar por status (pending, processing, completed, failed, cancelled)
- `sortBy`: Ordenar por (createdAt, amount, status)
- `sortOrder`: Ordem (asc, desc - padrão: desc)
- `dateFrom`: Data inicial (YYYY-MM-DD)
- `dateTo`: Data final (YYYY-MM-DD)

**Exemplo de uso:**
```
GET /withdraws/history?page=1&limit=5&status=completed&sortBy=createdAt&sortOrder=desc
```

### 🎁 Bônus de Rede
**GET /network-bonus/me/received**
- `page`: Número da página (padrão: 1)
- `limit`: Itens por página (padrão: 10, máximo: 50)
- `level`: Nível da rede (1-10, vazio para todos)
- `dateFrom`: Data inicial (YYYY-MM-DD)
- `dateTo`: Data final (YYYY-MM-DD)
- `sortBy`: Ordenar por (createdAt, amount, level)
- `sortOrder`: Ordem (asc, desc - padrão: desc)

**GET /network-bonus/me/generated**
- `page`: Número da página (padrão: 1)
- `limit`: Itens por página (padrão: 10, máximo: 50)
- `dateFrom`: Data inicial (YYYY-MM-DD)
- `dateTo`: Data final (YYYY-MM-DD)
- `sortBy`: Ordenar por (createdAt, amount)
- `sortOrder`: Ordem (asc, desc - padrão: desc)

## Melhorias na Interface

### Nova Seção de Query Parameters
- **Localização**: Após os parâmetros de path
- **Título**: "Parâmetros de Query (Opcionais)"
- **Funcionalidade**: Campos de input para testar parâmetros
- **Integração**: Automaticamente adicionados à URL de teste

### Funcionalidade de Teste
- **URL Automática**: Query parameters são automaticamente adicionados à URL
- **Validação**: Apenas parâmetros com valores são incluídos
- **Formato**: Suporte completo ao URLSearchParams

### Exemplos de Teste na Interface
```javascript
// URL gerada automaticamente:
http://localhost:8181/api/fortunityplus/positions/me?page=2&limit=20&status=ativa

// Query parameters detectados:
{
  page: "2",
  limit: "20", 
  status: "ativa"
}
```

## Padrões de Paginação

### Parâmetros Comuns
- **page**: Sempre começa em 1
- **limit**: Máximo de 50 itens por página
- **sortBy**: Campo para ordenação
- **sortOrder**: asc (crescente) ou desc (decrescente)

### Filtros de Data
- **dateFrom/dateTo**: Formato YYYY-MM-DD
- **Validação**: Data final deve ser maior que inicial
- **Timezone**: UTC por padrão

### Status Disponíveis
- **Transferências**: pending, processing, completed, failed, cancelled
- **Saques**: pending, processing, completed, failed, cancelled
- **Posições**: ativa, inativa, concluída

## Resposta da API

### Estrutura de Paginação
```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "currentPage": 1,
      "totalPages": 5,
      "totalItems": 47,
      "hasNextPage": true,
      "hasPreviousPage": false,
      "limit": 10
    }
  }
}
```

## Benefícios para Desenvolvedores

1. **Controle Total**: Paginação personalizada para cada necessidade
2. **Performance**: Limite de itens evita sobrecarga
3. **Filtros Avançados**: Busca específica por critérios
4. **Ordenação**: Flexibilidade na apresentação dos dados
5. **Intervalos de Data**: Análise temporal precisa
6. **Interface Interativa**: Teste direto na documentação

A documentação agora oferece uma experiência completa para entender e testar todos os aspectos de paginação e filtros da API FortunityPlus!
