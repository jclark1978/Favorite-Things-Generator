# 5 Favorite Things Assignment Generator

A modern web application for generating random gift recipient assignments for the "5 Favorite Things" gift exchange game. Perfect for office parties, family gatherings, and group gift exchanges!

## 🎁 Features

- **Random Assignment Generator**: Uses a circular shuffle algorithm to assign exactly 5 recipients to each participant
- **Smart Validation**: Ensures minimum 6 players and prevents duplicate names
- **Edit Player Names**: Easily update player names after assignments are generated
- **Reshuffle Anytime**: Generate new assignments without losing the player list
- **Multiple Views**: 
  - Card view for a beautiful, grid-based display
  - Table view for a comprehensive master list
- **Export Options**:
  - Copy assignments to clipboard
  - Export to CSV for sharing or printing
- **Share-Friendly**: Games are identified by unique codes for easy sharing
- **Dark Mode Support**: Fully responsive with light and dark theme support

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/5-favorite-things-generator.git
cd 5-favorite-things-generator
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5000`

## 💻 How to Use

### Create a Game

1. Enter the number of players (minimum 6)
2. Add each player's name
3. Click "Generate Assignments"
4. Share the game code with others or keep it for yourself

### View and Manage Assignments

- **Cards View**: See each person's assignments in a card layout
- **List View**: View all assignments in a table format
- **Edit Names**: Hover over a giver's name and click the edit icon to update their name
- **Reshuffle**: Click "Reshuffle" to generate new assignments with the same players
- **Copy/Export**: Use the buttons to copy or download assignments as CSV

## 🏗️ Architecture

This is a full-stack application built with:

### Frontend
- **React** with TypeScript
- **Vite** for fast development and bundling
- **Tailwind CSS** for styling
- **Shadcn/ui** for component library
- **TanStack Query** for state management and API communication
- **Wouter** for client-side routing
- **Framer Motion** for animations
- **Canvas Confetti** for celebration effects

### Backend
- **Express.js** with TypeScript
- **In-memory storage** for game data
- **Zod** for runtime validation
- **RESTful API** design

## 📊 Algorithm

The app uses a **Circular Shuffle Assignment** algorithm:

1. Create an array of all players
2. Randomly shuffle the array
3. For each player at position `i`:
   - Assign the next 5 players using circular indexing: `players[(i+1) % N]` through `players[(i+5) % N]`

This ensures:
- ✅ No player is assigned to themselves
- ✅ Each player receives exactly 5 recipients
- ✅ Each player is assigned as a recipient exactly 5 times
- ✅ Works for any group size ≥ 6

## 🗂️ Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/    # React components (AssignmentCard, ResultsTable, etc.)
│   │   ├── pages/         # Page components (Home, GameResults)
│   │   ├── hooks/         # Custom hooks (use-games, use-mobile, use-toast)
│   │   ├── lib/           # Utilities (queryClient, utils)
│   │   ├── App.tsx        # Main app component with routing
│   │   ├── index.css      # Global styles with CSS variables
│   │   └── main.tsx       # Entry point
│   └── index.html
├── server/                # Backend Express application
│   ├── index.ts           # Server entry point
│   ├── routes.ts          # API route handlers
│   ├── storage.ts         # In-memory storage implementation
│   ├── db.ts              # Database configuration
│   └── vite.ts            # Vite dev server integration
├── shared/                # Shared code between frontend and backend
│   ├── schema.ts          # Data models and types
│   └── routes.ts          # API contract definitions
└── package.json
```

## 🔌 API Endpoints

### Games

**POST /api/games**
- Create a new game
- Request: `{ playerNames: string[] }`
- Response: `{ code: string }`

**GET /api/games/:code**
- Retrieve game details and assignments
- Response: `{ game, players, assignments }`

**PUT /api/games/:code/shuffle**
- Generate new assignments for existing game
- Response: `{ game, players, assignments }`

### Players

**PUT /api/games/:code/players/:id**
- Update a player's name
- Request: `{ name: string }`
- Response: `{ game, players, assignments }`

## 🎨 Customization

### Colors
Edit CSS variables in `client/src/index.css`:
- Light mode colors in `:root`
- Dark mode colors in `.dark`

### Fonts
The app uses custom fonts configured in `index.css`:
- **Display font**: Playfair Display (headings)
- **Body font**: DM Sans (text)
- **Mono font**: JetBrains Mono (code)

## 🧪 Testing

The app includes test IDs on all interactive elements following the pattern:
- Interactive: `{action}-{target}` (e.g., `button-shuffle`, `input-edit-giver`)
- Display: `{type}-{content}` (e.g., `text-username`)

## 📝 Environment Variables

No environment variables are required for local development. The app uses in-memory storage by default.

## 🚀 Deployment

The app is designed to work on Replit and can be deployed to any platform supporting Node.js:

1. Ensure `npm run build` completes successfully
2. Ensure `npm run dev` runs without errors
3. Deploy to your preferred hosting platform

## 📄 License

MIT License - feel free to use this for personal or commercial projects

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

## 💡 Future Ideas

- **Exclusion Rules**: Prevent certain players from being assigned to each other
- **Privacy Mode**: Reveal assignments one player at a time
- **Fairness Controls**: Limit mutual pairings and reshuffle if needed
- **Database Persistence**: Move beyond in-memory storage
- **User Accounts**: Save games and share via user profiles
- **Statistics**: View historical data about assignments
- **Mobile App**: Native iOS/Android applications

---

Made with ❤️ for gift exchanges everywhere
