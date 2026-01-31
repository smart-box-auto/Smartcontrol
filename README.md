# SMART LOFT CONTROL - Painel Web (React + FastAPI)

Projeto didático e completo para um painel de controle de loft com visual moderno preto/amarelo.
Tudo está comentado em PT-BR e pronto para rodar localmente.

## Visão geral
- Frontend: React + Vite + TypeScript
- Estilo: Tailwind CSS
- Animações: Framer Motion
- Ícones: lucide-react
- Backend: Python + FastAPI
- Comunicação: REST (JSON)

## Estrutura de pastas
```
LABSMARTBOX/
├─ backend/
│  ├─ app/
│  │  └─ main.py
│  ├─ .env.example
│  └─ requirements.txt
├─ frontend/
│  ├─ src/
│  │  ├─ components/
│  │  ├─ hooks/
│  │  ├─ pages/
│  │  └─ services/
│  ├─ .env.example
│  └─ ...
└─ README.md
```

## Requisitos
- Node.js 18+
- Python 3.10+

---

## 1) Backend (FastAPI)

### 1.1 Criar ambiente virtual
```bash
cd backend
python -m venv .venv
```
Ative o ambiente:
- **Windows (PowerShell):**
```bash
.\.venv\Scripts\Activate.ps1
```
- **Windows (cmd):**
```bash
.\.venv\Scripts\activate.bat
```

### 1.2 Instalar dependências
```bash
pip install -r requirements.txt
```

### 1.3 Configurar .env
Copie o exemplo e ajuste se quiser:
```bash
copy .env.example .env
```

### 1.4 Rodar o servidor
```bash
uvicorn app.main:app --reload --port 8000 --env-file .env
```

A API ficará em:
- http://localhost:8000
- Docs: http://localhost:8000/docs

---

## 2) Frontend (React + Vite)

### 2.1 Instalar dependências
```bash
cd frontend
npm install
```

### 2.2 Configurar .env
```bash
copy .env.example .env
```
Se o backend estiver em outra URL, ajuste `VITE_API_URL`.

### 2.3 Rodar o frontend
```bash
npm run dev
```

Abra no navegador:
- http://localhost:5173

---

## 3) Build de produção

### Frontend
```bash
npm run build
npm run preview
```

### Backend
Em produção, recomendamos:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --env-file .env
```

---

## 4) Deploy no Render (guia rápido)

### 4.1 Backend (Web Service)
1. Crie um **Web Service** apontando para o repositório.
2. **Root directory:** `backend`
3. **Build Command:**
   ```bash
   pip install -r requirements.txt
   ```
4. **Start Command:**
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port $PORT
   ```
5. Variáveis de ambiente:
   - `CORS_ORIGINS=https://SEU-FRONTEND.onrender.com`

### 4.2 Frontend (Static Site)
1. Crie um **Static Site**.
2. **Root directory:** `frontend`
3. **Build Command:**
   ```bash
   npm install && npm run build
   ```
4. **Publish directory:** `dist`
5. Variáveis de ambiente:
   - `VITE_API_URL=https://SEU-BACKEND.onrender.com`

---

## Observações para iniciantes
- O backend usa armazenamento em memória (dicionários). Para integrar ESP32, substitua as alterações nesses estados por chamadas reais.
- A consulta periodica de energia acontece a cada 5 segundos no frontend.
- Toda a UI foi feita para funcionar primeiro em mobile e depois em desktop.

---

## Checklist rápido de validação
- [ ] Backend respondeu em `http://localhost:8000/docs`
- [ ] Frontend abriu em `http://localhost:5173`
- [ ] Luzes ligam e desligam corretamente
- [ ] Ar-condicionado atualiza temperatura e estado
- [ ] Fechadura destranca e trava após 10s
- [ ] Card de energia atualiza a cada 5s
