# 🧠 BrainDots — Physics Puzzle Game

A 2D physics-based puzzle game where players draw shapes to guide a ball to a target flag. Built with vanilla JavaScript, Matter.js, and a full-stack Node.js backend.

## ✨ Features

- **Multi-Point Drawing** — Click to place points and create lines, bridges, or closed shapes
- **Real-Time Physics** — Drawn shapes are dynamic rigid bodies affected by gravity
- **Intersection Blocking** — Raycasting prevents drawing through existing objects
- **60-Second Timer** — Race against the clock to solve each puzzle
- **Level Editor** — Admin Panel with visual drag-and-drop editor and JSON code editor
- **REST API** — Full CRUD backend with SQLite database for level management
- **Debug Wireframes** — Toggle physics hitbox overlays for development

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18 or higher
- **npm** v9 or higher

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd braindots

# Install dependencies
npm install

# Start development servers
npm run dev
```

This launches two servers concurrently:
- 🎮 **Game** → [http://localhost:5173](http://localhost:5173)
- 🔧 **API** → [http://localhost:3000](http://localhost:3000)
- 📋 **Admin Panel** → [http://localhost:5173/admin.html](http://localhost:5173/admin.html)

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vanilla JS, Canvas 2D, ES6 Modules |
| Physics | Matter.js v0.20 |
| Build | Vite v5 |
| Backend | Express v5, Node.js |
| Database | SQLite (via `sqlite` + `sqlite3`) |
| Dev Tools | Concurrently |

## 📖 Documentation

See [DOCUMENTATION.md](./DOCUMENTATION.md) for full technical docs including:
- Architecture overview
- Module descriptions
- API reference
- Admin Panel usage guide

## 📋 Project Status

See [ROADMAP.md](./ROADMAP.md) for the full development roadmap and [CHANGELOG.md](./CHANGELOG.md) for version history.

## 📄 License

This project is for educational and personal use.
