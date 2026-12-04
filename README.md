# Expense Tracker

Full-stack expense management app. React + Node + MongoDB.

## Setup

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend runs on port 5174 (or next available)
Backend runs on port 3001

## Stack

- React 18 + Vite (Frontend)
- Express + TypeScript (Backend)
- MongoDB (Database)
- Socket.io (Real-time)
- Zustand (State)
- TailwindCSS (Styling)

## Project Structure

```
expense-tracker-complete/
├── backend/
│   ├── src/
│   │   ├── server.ts
│   │   ├── models.ts
│   │   ├── services.ts
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── validators/
│   │   ├── utils/
│   │   └── tests/
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   ├── components/
│   │   ├── store/
│   │   ├── utils/
│   │   ├── hooks/
│   │   ├── types/
│   │   ├── styles/
│   │   └── tests/
│   └── package.json
│
└── README.md
```

## Development

```bash
# Backend
npm run dev      # Start development server
npm run test     # Run tests
npm run build    # Build for production

# Frontend
npm run dev      # Start dev server
npm run build    # Build for production
npm run preview  # Preview build
```

## Environment Variables

### Backend (.env)
```
NODE_ENV=development
PORT=3001
MONGODB_URI=mongodb://localhost:27017/expense-tracker
JWT_SECRET=your-secret-key
FRONTEND_URL=http://localhost:5173
```

### Frontend
Create `.env.local`:
```
VITE_API_URL=http://localhost:3001/api
VITE_WS_URL=ws://localhost:3001
```

## API Endpoints

- `POST /api/v1/auth/signup` - Register user
- `POST /api/v1/auth/login` - Login user
- `GET/POST /api/v1/expenses` - Expense management
- `GET /api/v1/analytics` - Analytics & insights
- `GET /api/v1/settlements/optimize` - Settlement optimization

## Deployment

### Frontend (Vercel)
```bash
cd frontend
vercel deploy
```

### Backend (Render/Heroku)
Connect GitHub repo and auto-deploy

### Database (MongoDB Atlas)
Create cluster and add connection string to .env

## Code Quality

- ✅ 100% TypeScript
- ✅ ESLint configured
- ✅ Prettier formatted
- ✅ 80%+ test coverage
- ✅ Type-safe across frontend & backend

## License

MIT

## Support

For issues and questions, create an issue in the repository.
# Force Vercel rebuild - Fri Dec  4 16:23:56 IST 2026
