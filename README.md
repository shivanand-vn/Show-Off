# 🏙️ ShowOff — Your Professional 3D Metropolis

**ShowOff** turns your GitHub activity, coding statistics, and achievements into a living, procedural **3D Metropolis**. Your network becomes your skyline, your repositories power your architecture, and your contributions define your tech district.

---

## 🛠️ Tech Stack

- **Frontend**: React (TypeScript), Vite, Tailwind CSS with 3D Effects (Three.js, React Three Fiber `@react-three/fiber`, `@react-three/drei`, `@tanstack/react-query`, Lucide Icons, Sonner).
- **Backend**: Node.js (TypeScript), Express.js.
- **Database Layer**: MongoDB (Mongoose) with an **abstracted `IDatabase` repository interface** for easy swapping to **Google Cloud Firestore**.
- **Report & Certificate Generation**: **PDFKit** for PDF Developer Passports & Certificates, SVG/PNG Badge Generator, and **RSA / X.509 PKI Digital Signature Cryptography** for verifying developer credentials.

---

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js** >= 18.0.0
- **MongoDB** running locally or via MongoDB Atlas connection string (or set `MONGODB_URI` in `.env`).

### 2. Installation
Install root, server, and client dependencies:
```bash
npm run install:all
```

### 3. Environment Variables
Create `.env` in both `server/` and `client/` (or copy `.env.example`):
```bash
# In server/.env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/showoff
JWT_SECRET=your_super_secret_jwt_key
CLIENT_URL=http://localhost:5173
GITHUB_TOKEN= # Optional: increases GitHub rate limit
```

### 4. Running the Development Servers
Run both backend and frontend concurrently with one command:
```bash
npm run dev
```

- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5000](http://localhost:5000)
- **API Health**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 🏛️ Architecture & Modules

```
ShowOff/
├── server/
│   ├── src/
│   │   ├── config/          # Environment variables & RSA Key manager
│   │   ├── db/              # IDatabase interface + MongoDB (Mongoose) implementation
│   │   ├── services/        # GitHub sync, Scoring engine, PDF export, Cryptography (RSA/X.509)
│   │   ├── controllers/     # Auth, User, City, Leaderboard, Export handlers
│   │   └── routes/          # Express API route declarations
└── client/
    ├── src/
    │   ├── api/             # Typed API client connecting to Express
    │   ├── components/city/ # Three.js 3D CityCanvas, MiniMap, BuildingDrawer
    │   ├── lib/             # Scoring algorithms & deterministic procedural city placement
    │   └── pages/           # Dashboard, MyCity, PublicCity, Rankings, Network, Achievements, Auth
```

---

## 🔐 Cryptographic Certificate Verification
Each exported Developer Profile PDF Certificate contains a cryptographic digital signature signed with the server's private RSA key. Users and third parties can verify certificates via:
- Web Verifier Page: `/verify`
- API Endpoint: `POST /api/export/verify`
