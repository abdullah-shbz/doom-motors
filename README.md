# SehgalMotors.PK Clone — MERN + Chatwoot Community Edition + n8n

A complete, deployment-ready clone of **sehgalmotors.pk** built on the **MERN** stack with all 3 interfaces (**Public Storefront**, **User Panel**, **Admin Panel**), **Cloudinary** image & PDF invoice storage, **Brevo** transactional emails, **Dockerized Chatwoot Community Edition + n8n**, and **4 importable n8n workflow JSONs**.

---

## Folder Structure

```text
sehgalmotors-clone/
├── client/                  # React 18 + Vite + Tailwind CSS (port 5173)
│   ├── public/images/       # Replaceable store banners & product visuals
│   ├── vercel.json          # Vercel SPA rewrite rules
│   ├── netlify.toml         # Netlify SPA redirect rules
│   └── .env.example
├── server/                  # Node.js + Express + MongoDB REST API (port 5000)
│   ├── src/
│   │   ├── config/          # MongoDB & Cloudinary config
│   │   ├── models/          # User, Product, Order, Branch, ContactMessage
│   │   ├── routes/          # auth, products, orders, admin, branches, contact, n8n webhooks
│   │   ├── services/        # PDFKit invoices, Brevo email, n8n webhook triggers
│   │   └── seed/seedData.js # 24 products + 16 branches across 5 Pakistani cities
│   └── .env.example
├── n8n-workflows/           # 4 ready-to-import n8n workflow JSON files
│   ├── 01-chatwoot-ai-support-chatbot.json
│   ├── 02-order-analysis-workflow.json
│   ├── 03-gmail-brevo-invoice-workflow.json
│   └── 04-whatsapp-invoice-workflow.json
├── docker-compose.yml       # Chatwoot Community Edition (port 3000) + n8n (port 5678)
├── .env.docker.example
├── railway.json             # Railway deployment config for Express API
└── IMAGE_REPLACEMENT_GUIDE.md
```

---

## Phase 1: Run MERN Locally

### 1. Backend (`server/`)
```bash
cd server
cp .env.example .env
# Edit server/.env and paste your MONGODB_URI, JWT_SECRET, CLOUDINARY_*, BREVO_API_KEY
npm install
npm run seed    # Seeds 24 products, 16 branches, Admin & Customer accounts, sample orders
npm run dev     # Starts Express API on http://localhost:5000
```

**Seeded Demo Accounts:**
- **Admin Panel (`/admin`):** `admin@sehgalmotors.pk` / `Admin@12345`
- **User Panel (`/account`):** `customer@sehgalmotors.pk` / `Customer@12345`

### 2. Frontend (`client/`)
```bash
cd client
cp .env.example .env
npm install
npm run dev     # Starts React app on http://localhost:5173
```

---

## Phase 2: Run Chatwoot Community Edition + n8n Locally (Docker)

```bash
cp .env.docker.example .env.docker
# Fill in your GEMINI_API_KEY, BREVO_API_KEY, and generate a 64-hex CHATWOOT_SECRET_KEY_BASE:
# openssl rand -hex 64

# 1. Initialize Chatwoot PostgreSQL database (first time only)
docker compose --env-file .env.docker run --rm chatwoot-rails bundle exec rails db:chatwoot_prepare

# 2. Start Chatwoot CE (http://localhost:3000) and n8n (http://localhost:5678)
docker compose --env-file .env.docker up -d
```

### Connect Chatwoot CE → n8n → React Storefront
1. Open **Chatwoot CE** at `http://localhost:3000`, create your admin account, then go to **Settings → Inboxes → Add Inbox → Website**.
2. Copy the **Website Token** and paste it into `client/.env` as `VITE_CHATWOOT_WEBSITE_TOKEN=...`.
3. In Chatwoot, go to **Profile Settings → Access Token**, copy it, and paste it into `.env.docker` as `CHATWOOT_API_ACCESS_TOKEN=...` (restart n8n: `docker compose --env-file .env.docker up -d n8n`).
4. Open **n8n** at `http://localhost:5678`, click **Workflows → Import from File**, and import all 4 files in `n8n-workflows/`.
5. Activate all 4 workflows in n8n!
6. In Chatwoot, go to **Settings → Integrations → Webhooks → Add new webhook**:
   - **Endpoint URL:** `http://n8n:5678/webhook/chatwoot-ai-bot` (internal Docker network URL — avoids `localhost` container issues!)
   - **Event:** `message_created`

Now any message typed in the Chatwoot website bubble hits n8n → fetches live products & branches from Express → replies via Gemini Flash → sends the reply back to Chatwoot!

---

## Phase 3: Cloud Hosting (MongoDB Atlas + Railway + Vercel/Netlify)

1. **MongoDB Atlas (Free M0):** Create a cluster, allow `0.0.0.0/0` network access, and copy your `MONGODB_URI`.
2. **Railway (Express API):**
   - Push this repo to GitHub (`.gitignore` already blocks `.env` and `node_modules`).
   - Create a new Railway project from your GitHub repo (`railway.json` automatically builds and runs `server/`).
   - Add all environment variables from `server/.env.example` into Railway's **Variables** tab (set `MONGODB_URI` to Atlas, and `CLIENT_URL` to your Vercel URL).
   - Run `npm run seed` once via Railway CLI or locally against your Atlas URI.
3. **Vercel / Netlify (React Frontend):**
   - Import the repo, set **Root Directory** to `client`, Build Command `npm run build`, Output Directory `dist`.
   - Set Environment Variables:
     - `VITE_API_URL=https://your-railway-app.up.railway.app/api`
     - `VITE_CHATWOOT_BASE_URL=https://your-hosted-chatwoot-url`
     - `VITE_CHATWOOT_WEBSITE_TOKEN=your_token`
4. **Update n8n Cloud/Hosted `API_BASE_URL`:** Point `API_BASE_URL` in n8n to your Railway URL (`https://your-railway-app.up.railway.app`) so all 4 workflows talk to your live cloud API.
