# SDR Nexx

Gerador de e-mails de prospecção personalizada com Firecrawl + Anthropic.

## Deploy no Vercel (passo a passo)

### 1. Suba no GitHub

```bash
git init
git add .
git commit -m "first commit"
git remote add origin https://github.com/SEU_USUARIO/sdr-nexx.git
git push -u origin main
```

### 2. Importe no Vercel

- Acesse vercel.com > Add New Project
- Selecione o repositório
- O Vercel vai detectar Next.js automaticamente (via vercel.json)
- Clique em Deploy sem mudar nada

### 3. Variáveis de ambiente

Em Settings > Environment Variables, adicione:

```
ANTHROPIC_API_KEY=sk-ant-...
FIRECRAWL_API_KEY=fc-...
```

Depois faça Redeploy.

## Local

```bash
cp .env.example .env.local
# preencha as chaves
npm install
npm run dev
```
