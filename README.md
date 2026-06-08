# CricPath – AI-Powered Cricket Analytics SaaS

CricPath is a full-stack MERN application designed to track, simulate, and analyze cricket player performances using real-time data and AI-driven coaching insights.

## Project Architecture
This project is built as a **Monorepo**. It contains both the frontend (React/Vite) and backend (Node/Express) in a single repository, making it easy to manage and run together.

- `/client` - The Vite React frontend.
- `/server` - The Express Node.js backend.

## Prerequisites
Ensure you have the following installed on your machine:
- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)
- **MongoDB** (A MongoDB Atlas URI is required for production, but the development environment falls back to an in-memory database if no URI is provided).

## Local Setup Instructions

1. **Download/Clone the Repository**
   Extract or clone the project folder to your local machine. Ensure you have the `package.json`, `client`, and `server` folders intact.

2. **Install Dependencies**
   Navigate to the root directory of the project in your terminal and run the all-in-one install script:
   ```bash
   npm run install:all
   ```
   *This command installs the root dependencies (`concurrently`), the `/client` dependencies, and the `/server` dependencies automatically.*

3. **Environment Variables Configuration**
   Copy the provided `.env.example` file and rename it to `.env` in the root directory. Fill in your secrets:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string (Optional for local dev)
   JWT_SECRET=your_super_secret_jwt_key
   CLIENT_URL=http://localhost:5173
   CLAUDE_API_KEY=your_anthropic_api_key_here (Optional: Fallback engine will run if missing)
   ```

4. **Run the Application**
   Start both the frontend and backend concurrently from the root directory:
   ```bash
   npm run dev
   ```
   - The React frontend will run on [http://localhost:5173](http://localhost:5173)
   - The Express backend will run on [http://localhost:5000](http://localhost:5000)

## Features
- **Real Match & Simulator Modes**: Log actual matches or simulate innings ball-by-ball.
- **Live Match Dashboard**: Watch your innings simulate in real-time using Socket.io.
- **Advanced Analytics Engine**: Generates highly personalized reports based on batting average, strike rate, pressure performance, and dismissal patterns.
- **Claude AI Scout**: (When an API key is provided) Connects to Anthropic's Claude to generate natural language coaching advice.

## Tech Stack & Dependencies

### Root
- `concurrently`

### Backend (/server)
- **Core**: `express`, `mongoose`, `socket.io`
- **Security**: `bcryptjs`, `jsonwebtoken`, `cors`, `helmet`, `express-rate-limit`
- **AI**: `@anthropic-ai/sdk`, `dotenv`
- **Dev**: `nodemon`, `mongodb-memory-server`

### Frontend (/client)
- **Core**: `react`, `react-dom`, `react-router-dom`, `vite`
- **Networking**: `axios`, `socket.io-client`
- **UI/Charts**: `recharts`, `tailwindcss`, `autoprefixer`, `postcss`

## Export Recommended Method
**GitHub Repository** is the highly recommended export method. Since this is a structured monorepo with multiple `package.json` files and potentially hidden files (like `.gitignore`), exporting via GitHub ensures version control is maintained and no structural files are lost during compression. It also makes deploying to platforms like Vercel or Render much easier in the future.
