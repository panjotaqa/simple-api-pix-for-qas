# Guia de Deploy - API REST PIX

Este guia mostra como fazer deploy da API em diferentes plataformas.

## 🚀 Render (Recomendado - Mais Simples)

### Passo a Passo:

1. **Criar conta no Render**
   - Acesse: https://render.com
   - Faça login com GitHub

2. **Preparar o repositório**
   - Faça push do código para o GitHub
   - Certifique-se de que o `package.json` está configurado corretamente

3. **Criar novo Web Service**
   - No dashboard do Render, clique em "New +"
   - Selecione "Web Service"
   - Conecte seu repositório GitHub
   - Selecione o repositório da API

4. **Configurar o serviço**
   - **Name**: `api-rest-pix` (ou o nome que preferir)
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Plan**: Free

5. **Variáveis de Ambiente**
   - Adicione as seguintes variáveis:
     ```
     PORT=10000
     JWT_SECRET=seu-secret-jwt-aqui-mude-em-producao
     NODE_ENV=production
     ```

6. **Deploy**
   - Clique em "Create Web Service"
   - O deploy será feito automaticamente
   - Aguarde alguns minutos
   - Sua API estará online em: `https://seu-app.onrender.com`

### ⚠️ Nota sobre SQLite no Render:
O Render usa sistema de arquivos efêmero, então o banco SQLite será recriado a cada deploy. Para produção, considere usar PostgreSQL (Render oferece banco gratuito).

---

## 🚂 Railway

### Passo a Passo:

1. **Criar conta**
   - Acesse: https://railway.app
   - Faça login com GitHub

2. **Criar novo projeto**
   - Clique em "New Project"
   - Selecione "Deploy from GitHub repo"
   - Escolha seu repositório

3. **Configurar**
   - Railway detecta automaticamente Node.js
   - Adicione variáveis de ambiente:
     ```
     PORT=3000
     JWT_SECRET=seu-secret-jwt-aqui
     NODE_ENV=production
     ```

4. **Deploy**
   - Railway faz deploy automaticamente
   - Sua API estará online em: `https://seu-app.railway.app`

---

## ✈️ Fly.io

### Passo a Passo:

1. **Instalar Fly CLI**
   ```bash
   # Windows (PowerShell)
   powershell -Command "iwr https://fly.io/install.ps1 -useb | iex"
   ```

2. **Login**
   ```bash
   fly auth login
   ```

3. **Inicializar projeto**
   ```bash
   fly launch
   ```

4. **Deploy**
   ```bash
   fly deploy
   ```

---

## 🎨 Glitch (Mais Simples - Edição Online)

### Passo a Passo:

1. **Acesse Glitch**
   - https://glitch.com
   - Faça login com GitHub

2. **Criar novo projeto**
   - Clique em "New Project"
   - Selecione "Import from GitHub"
   - Cole a URL do seu repositório

3. **Configurar**
   - Adicione variáveis de ambiente no arquivo `.env`
   - Glitch faz deploy automaticamente

4. **Acesso**
   - Sua API estará em: `https://seu-projeto.glitch.me`

---

## 📝 Preparação do Código para Deploy

### 1. Atualizar package.json

Certifique-se de que o script `start` está correto:

```json
{
  "scripts": {
    "start": "node dist/app.js",
    "build": "tsc"
  }
}
```

### 2. Criar arquivo .env.example

```env
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-change-in-production
NODE_ENV=development
```

### 3. Atualizar app.ts para usar PORT do ambiente

O código já está configurado para usar `process.env.PORT || 3000`, então está pronto!

### 4. (Opcional) Adicionar Procfile para algumas plataformas

Crie um arquivo `Procfile` na raiz:

```
web: npm start
```

---

## 🔒 Segurança em Produção

1. **JWT_SECRET**: Use um secret forte e único em produção
2. **CORS**: Configure CORS adequadamente se necessário
3. **Rate Limiting**: Considere adicionar rate limiting
4. **Banco de Dados**: Para produção, use PostgreSQL ao invés de SQLite

---

## 📊 Comparação Rápida

| Plataforma | Dificuldade | Plano Gratuito | SQLite | Melhor Para |
|------------|-------------|----------------|--------|-------------|
| Render     | ⭐ Fácil    | ✅ Sim         | ⚠️ Limitado | Produção |
| Railway    | ⭐ Fácil    | ✅ Sim         | ✅ Sim | Desenvolvimento |
| Fly.io     | ⭐⭐ Médio  | ✅ Sim         | ✅ Sim | APIs |
| Glitch     | ⭐ Muito Fácil | ✅ Sim      | ✅ Sim | Protótipos |

---

## 🎯 Recomendação

Para começar rapidamente: **Render** ou **Railway**
- Render: Melhor para produção, mais estável
- Railway: Mais flexível, melhor para desenvolvimento

Para testes rápidos: **Glitch**
- Edição online
- Deploy instantâneo
- Ideal para demonstrações

