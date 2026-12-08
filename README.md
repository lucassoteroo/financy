# Financy

Aplicação de finanças pessoais para cadastrar categorias e registrar receitas e despesas. Cada usuário acessa apenas seus próprios dados, armazenados em um banco SQLite.

O projeto está dividido em duas aplicações:

- `front/`: interface em React, TypeScript e Vite, com Apollo Client para acesso à API GraphQL.
- `back/`: API GraphQL em TypeScript, com Prisma, SQLite e autenticação por JWT.

## Pré-requisitos

- Node.js 22.18 ou superior na série 22, ou Node.js 24 ou superior, e npm.
- Git.
- Conexão com a internet para instalar as dependências e carregar a fonte e o Tailwind no navegador.

Os comandos abaixo usam Bash, incluindo Git Bash no Windows. Execute os comandos a partir da raiz do repositório, salvo indicação diferente.

## Backend

### 1. Instalar dependências

```bash
cd back
npm ci
```

### 2. Configurar o ambiente

Dentro de `back/`, crie um arquivo `.env` a partir do exemplo:

```bash
cp .env.example .env
```

No PowerShell, o comando equivalente é `Copy-Item .env.example .env`.

Defina em `.env` uma chave secreta aleatória para `JWT_SECRET`, com pelo menos 32 bytes. Para gerar uma chave hexadecimal no Git Bash, execute:

```bash
command node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

No PowerShell, execute o mesmo comando sem `command`. Use o valor gerado em `JWT_SECRET`. Não compartilhe essa chave nem versione o arquivo `.env`. Alterar a chave invalida os tokens existentes.

As variáveis do backend são:

| Variável | Descrição |
| --- | --- |
| `JWT_SECRET` | Chave usada para assinar os tokens de autenticação. |
| `DATABASE_URL` | Caminho do SQLite. O padrão do exemplo, `file:./dev.db`, cria o banco em `back/prisma/dev.db`. |
| `PORT` | Porta da API. O exemplo usa `4000`. |
| `CORS_ORIGIN` | Origem do frontend autorizada pela API. O exemplo usa `http://localhost:5173`. |

### 3. Preparar o banco e iniciar a API

Ainda dentro de `back/`, execute:

```bash
npm run db:migrate
npm run dev
```

O Prisma cria o banco SQLite local e aplica as migrações. Mantenha esse terminal aberto. A API e o GraphiQL ficam disponíveis em [http://localhost:4000/graphql](http://localhost:4000/graphql).

## Frontend

Em outro terminal, a partir da raiz do repositório:

```bash
cd front
npm ci
npm run dev
```

Abra [http://localhost:5173](http://localhost:5173), crie uma conta e faça login. Uma conta nova começa sem categorias; crie uma categoria antes de cadastrar uma transação.

Por padrão, o frontend acessa `http://localhost:4000/graphql`. Para usar outro endereço, defina `VITE_GRAPHQL_URL` no ambiente do frontend ou em `front/.env`, com a URL completa do endpoint GraphQL, por exemplo:

```dotenv
VITE_GRAPHQL_URL=http://localhost:4000/graphql
```

Reinicie o Vite depois de alterar essa variável. Atualmente, o frontend lê `VITE_GRAPHQL_URL`, não `VITE_BACKEND_URL`.

Se o Vite usar outra porta ou outro endereço, ajuste `CORS_ORIGIN` no `.env` do backend para corresponder exatamente à origem exibida pelo Vite e reinicie a API.

## Como usar

- Na tela inicial, crie uma conta ou entre com uma conta existente.
- Em **Categorias**, crie e edite categorias. Categorias com transações vinculadas não podem ser excluídas.
- Em **Transações**, crie, edite, exclua e filtre receitas e despesas.
- O dashboard apresenta os totais e as transações do usuário autenticado. O perfil permite alterar o nome e sair da conta.

As alterações são persistidas no SQLite. A sessão fica disponível na aba atual do navegador e é removida ao sair. A recuperação de senha ainda não está disponível.

## Comandos úteis

Execute os comandos na pasta indicada:

| Pasta | Comando | Finalidade |
| --- | --- | --- |
| `back/` | `npm run dev` | Inicia a API em desenvolvimento. |
| `back/` | `npm run db:migrate` | Aplica ou cria migrações de desenvolvimento. |
| `back/` | `npm run prisma:generate` | Gera o cliente Prisma. |
| `back/` | `npm run build` | Compila o backend em `dist/`. |
| `back/` | `npm start` | Inicia o backend compilado, após o build. |
| `front/` | `npm run dev` | Inicia o Vite. |
| `front/` | `npm run build` | Gera a versão de produção do frontend. |
| `front/` | `npm run preview` | Abre localmente o frontend gerado pelo build. |

## Problemas comuns

- **`JWT_SECRET deve conter pelo menos 32 bytes`**: confira se a chave está definida no `.env` do backend e reinicie a API.
- **`stdout is not a tty` no Git Bash**: gere a chave usando `command node`, conforme o exemplo acima, para ignorar um possível alias de `node` com `winpty`.
- **Erro de conexão ou CORS**: confira se a API está em execução, se `VITE_GRAPHQL_URL` aponta para o endpoint correto e se `CORS_ORIGIN` corresponde ao endereço do frontend.
- **Sessão expirada após reiniciar a API**: use uma `JWT_SECRET` fixa no `.env` para desenvolvimento e entre novamente se a chave tiver mudado.

O Tailwind é carregado pelo navegador via CDN, adequado à etapa atual de desenvolvimento; para produção, sua integração ao build ainda precisa ser configurada.
