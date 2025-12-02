# ChemAPI

Uma API simples baseada em Node.js e Express para consulta de elementos da tabela periódica e simulação de combinações químicas através de um algoritmo heurístico.

## Funcionalidades

- ✅ **Endpoints Completos**: Listagem de elementos, combinação de moléculas e verificação de status.
- 🛡️ **Segurança**: Proteção automática contra vulnerabilidades web comuns com `helmet`.
- 🚦 **Limite de Requisições (Rate Limit)**: Limite de 100 requisições por IP a cada 15 minutos para prevenir abuso.
- 📝 **Logging Estruturado**: Logs detalhados em JSON para produção e formato legível para desenvolvimento.
- 🧪 **Testado**: Lógica de negócio principal coberta por testes unitários.

## Endpoints da API

### Status da API
Retorna uma mensagem simples para indicar que a API está em execução.

- **URL**: `/`
- **Método**: `GET`
- **Resposta de Sucesso (200 OK)**:
  ```
  chem-api — alive ✨
  ```

### Health Check
Verifica se a API está online.

- **URL**: `/health`
- **Método**: `GET`
- **Resposta de Sucesso (200 OK)**:
  ```json
  {
    "status": "ok",
    "ts": 1672531200000
  }
  ```

### Listar Elementos
Retorna a lista completa de elementos químicos do arquivo `elements.json`.

- **URL**: `/elements`
- **Método**: `GET`
- **Resposta de Sucesso (200 OK)**:
  ```json
  [
    {
      "name": "Hydrogen",
      "symbol": "H",
      "atomicNumber": 1,
      ...
    },
    ...
  ]
  ```

### Combinar Átomos
Processa uma lista de átomos e suas quantidades para tentar formar uma molécula.

- **URL**: `/combine`
- **Método**: `POST`
- **Corpo da Requisição (Body)**:
  ```json
  {
    "atoms": [
      { "symbol": "H", "count": 2 },
      { "symbol": "O", "count": 1 }
    ],
    "mode": "strict"
  }
  ```
  - `atoms`: Um array de objetos, onde cada objeto representa um elemento e sua quantidade.
  - `mode` (opcional): Pode ser `"strict"` (padrão) ou `"lenient"`. O modo `lenient` permite a formação de radicais (moléculas com elétrons desemparelhados).

- **Exemplo de Resposta de Sucesso (200 OK)**:
  ```json
  {
    "valid": true,
    "formula": "H2O",
    "name": "Água",
    "counts": { "H": 2, "O": 1 },
    "bonds": [[1, 2], [0, 2]],
    "unfinished": [],
    "message": "Combinação possível (segundo heurística).",
    "mode": "strict"
  }
  ```

## Como Executar o Projeto

### Pré-requisitos
- [Node.js](https://nodejs.org/) (versão 14 ou superior)
- npm (geralmente incluído com o Node.js)

### Instalação

1. Clone este repositório.
2. Navegue até o diretório do projeto.
3. Instale as dependências:
   ```bash
   npm install
   ```

### Execução

- **Modo de Desenvolvimento** (com auto-reload usando `nodemon`):
  ```bash
  npm run dev
  ```

- **Modo de Produção**:
  ```bash
  npm start
  ```

A API estará disponível em `http://localhost:3000`.

## Exemplo de Uso com cURL

Você pode testar o endpoint de combinação usando o cURL:
```bash
curl -X POST http://localhost:3000/combine \
-H "Content-Type: application/json" \
-d '{
      "atoms": [
        { "symbol": "C", "count": 1 },
        { "symbol": "H", "count": 4 }
      ]
    }'
```
