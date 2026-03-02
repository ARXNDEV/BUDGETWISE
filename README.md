# 💰 BudgetWise — Full Stack Budget Tracker

A full-featured personal finance tracker built with the **MERN stack** (MongoDB, Express, React, Node.js).

## ✨ Features

- 📊 Dashboard with spending overview & charts
- ➕ Add / edit / delete income and expense transactions
- 🗂️ Category-based filtering (Food, Rent, Salary, etc.)
- 📅 Filter by date range
- 🔐 JWT-based user authentication (register/login)
- 📱 Fully responsive design

## 🛠️ Tech Stack

| Layer     | Tech                          |
|-----------|-------------------------------|
| Frontend  | React 18, React Router, Chart.js, Axios |
| Backend   | Node.js, Express.js           |
| Database  | MongoDB + Mongoose            |
| Auth      | JWT + bcrypt                  |
| Styling   | CSS Modules + CSS Variables   |

## 📁 Project Structure

```
budget-tracker/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Route-level pages
│   │   ├── context/      # React Context (Auth, Transactions)
│   │   └── hooks/        # Custom React hooks
│   └── package.json
├── server/          # Express backend
│   ├── models/      # Mongoose schemas
│   ├── routes/      # API route handlers
│   ├── middleware/  # Auth middleware
│   └── server.js
└── README.md
```

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone the repo
```bash
git clone https://github.com/your-username/budget-tracker.git
cd budget-tracker
```

### 2. Setup the backend
```bash
cd server
npm install
cp .env.example .env       # Fill in your MongoDB URI and JWT secret
npm run dev
```

### 3. Setup the frontend
```bash
cd client
npm install
npm start
```

### 4. Open the app
Visit `http://localhost:3000`

## 🔑 Environment Variables

Create a `server/.env` file:
```env
MONGO_URI=mongodb://localhost:27017/budgetwise
JWT_SECRET=your_super_secret_key_here
PORT=5000
```

## 📡 API Endpoints

### Auth
| Method | Endpoint            | Description       |
|--------|---------------------|-------------------|
| POST   | /api/auth/register  | Register new user |
| POST   | /api/auth/login     | Login user        |

### Transactions
| Method | Endpoint                  | Description              |
|--------|---------------------------|--------------------------|
| GET    | /api/transactions         | Get all transactions     |
| POST   | /api/transactions         | Create transaction       |
| PUT    | /api/transactions/:id     | Update transaction       |
| DELETE | /api/transactions/:id     | Delete transaction       |
| GET    | /api/transactions/summary | Get totals & breakdown   |

## 🧠 Key Concepts Demonstrated

- RESTful API design
- MVC architecture pattern
- JWT authentication flow
- MongoDB aggregation pipelines
- React Context API for global state
- Custom React hooks
- Protected routes
- Form validation (client + server side)
- Error handling middleware

## 📸 Screenshots

> Add screenshots of your dashboard here after running the app!

## 🤝 Contributing

Pull requests welcome! Open an issue first to discuss major changes.

## 📄 License

MIT
