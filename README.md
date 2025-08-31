# 🃏 Bluff - Web3 Multiplayer Card Game

A modern, real-time multiplayer card game built on the Avalanche blockchain. Players compete in the classic game of Bluff, where deception and strategy determine the winner.

## 🚀 Features

- **Real-time Multiplayer**: Play with friends using WebSocket technology
- **Web3 Integration**: Built on Avalanche C-Chain with smart contract payouts
- **Modern UI**: Beautiful, responsive design with glassmorphism effects
- **Wallet Integration**: Connect with MetaMask, WalletConnect, and more
- **Provably Fair**: Deterministic card shuffling with seed-based RNG
- **Auto-payouts**: Smart contract handles prize distribution automatically

## 🏗️ Architecture

```
bluff-game/
├── apps/
│   ├── frontend/          # Next.js 14 + TypeScript + shadcn/ui
│   ├── backend/           # Node.js + Express + Socket.IO
│   └── contracts/         # Solidity smart contracts (Hardhat)
└── packages/
    └── ui/               # Shared UI components
```

## 🛠️ Tech Stack

### Frontend
- **Next.js 14** with App Router
- **TypeScript** for type safety
- **shadcn/ui** + **TailwindCSS** for styling
- **Framer Motion** for animations
- **wagmi** + **RainbowKit** for Web3 integration
- **Zustand** for state management
- **Socket.IO Client** for real-time communication

### Backend
- **Node.js** + **Express** server
- **Socket.IO** for real-time multiplayer
- **TypeScript** for type safety
- **Game logic** with provably fair shuffling

### Smart Contracts
- **Solidity** on Avalanche C-Chain
- **Hardhat** for development and testing
- **OpenZeppelin** for security
- **Avalanche Fuji Testnet** for deployment

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn
- MetaMask or compatible wallet
- Avalanche Fuji testnet configured

### 1. Clone the Repository
```bash
git clone <repository-url>
cd bluff-game
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install all workspace dependencies
npm run install:all
```

### 3. Environment Setup

Create environment files for each app:

#### Frontend (.env.local)
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
NEXT_PUBLIC_CONTRACT_ADDRESS=your_deployed_contract_address
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id
```

#### Backend (.env)
```env
PORT=3001
FRONTEND_URL=http://localhost:3000
PRIVATE_KEY=your_private_key_for_contract_interaction
```

#### Contracts (.env)
```env
PRIVATE_KEY=your_deployment_private_key
SNOWTRACE_API_KEY=your_snowtrace_api_key
```

### 4. Deploy Smart Contracts

```bash
cd apps/contracts

# Compile contracts
npm run compile

# Deploy to Fuji testnet
npm run deploy

# Copy the deployed contract address to frontend .env.local
```

### 5. Start Development Servers

```bash
# Start both frontend and backend
npm run dev

# Or start individually:
npm run dev:frontend  # Frontend on http://localhost:3000
npm run dev:backend   # Backend on http://localhost:3001
```

## 🎮 How to Play

### Game Rules
1. **Objective**: Be the first player to get rid of all your cards
2. **Setup**: Each player receives an equal number of cards
3. **Gameplay**: 
   - Play cards face-down and claim a rank
   - Other players can call "bluff" if they doubt you
   - If bluff is called, cards are revealed
   - Truthful player gets the pile, liar loses
4. **Winning**: First to empty their hand wins

### Getting Started
1. Connect your wallet (MetaMask, etc.)
2. Switch to Avalanche Fuji testnet
3. Get test AVAX from the [faucet](https://faucet.avax.network/)
4. Create or join a game
5. Pay the buy-in amount
6. Start playing!

## 🧪 Testing

### Smart Contract Tests
```bash
cd apps/contracts
npm run test
```

### Frontend Tests
```bash
cd apps/frontend
npm run test
```

### Backend Tests
```bash
cd apps/backend
npm run test
```

## 🚀 Deployment

### Frontend (Vercel)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Backend (Render/Heroku)
1. Connect your repository
2. Set environment variables
3. Deploy with Node.js buildpack

### Smart Contracts (Avalanche Fuji)
```bash
cd apps/contracts
npm run deploy
```

## 🔧 Configuration

### Game Settings
- **Max Players**: 6
- **Turn Timeout**: 15 seconds
- **Buy-in Range**: 0.01 - 10 AVAX
- **Winner Limit**: 3 winners maximum

### Network Configuration
- **Testnet**: Avalanche Fuji (Chain ID: 43113)
- **Mainnet**: Avalanche C-Chain (Chain ID: 43114)

## 📱 Features

### Real-time Features
- Live game updates via WebSocket
- Turn-based gameplay with countdown timer
- Player elimination notifications
- Game state synchronization

### Web3 Features
- Wallet connection with multiple providers
- Smart contract integration for payouts
- On-chain game registration
- Transparent prize distribution

### UI/UX Features
- Responsive design for mobile and desktop
- Smooth animations and transitions
- Glassmorphism design elements
- Dark theme with purple/cyan accents
- Toast notifications for game events

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check the code comments and this README
- **Issues**: Report bugs and feature requests via GitHub Issues
- **Discussions**: Join the community discussions

## 🙏 Acknowledgments

- **Avalanche** for the blockchain infrastructure
- **OpenZeppelin** for secure smart contract libraries
- **shadcn/ui** for the beautiful UI components
- **Socket.IO** for real-time communication
- **RainbowKit** for wallet integration

---

**Built with ❤️ for the Web3 gaming community**
