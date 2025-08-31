import { create } from 'zustand'
import { io, Socket } from 'socket.io-client'

export interface Card {
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades'
  rank: string
}

export interface Player {
  id: string
  wallet: string
  hand: Card[]
  eliminated: boolean
  isConnected: boolean
  lastSeen: Date
}

export interface Game {
  id: string
  players: Player[]
  pile: Card[]
  currentTurn: string
  winners: string[]
  buyIn: number
  gameState: 'waiting' | 'playing' | 'ended'
  turnStartTime: Date | null
  maxTurnTime: number
}

export interface GameAction {
  type: 'play' | 'bluff' | 'call'
  cards?: Card[]
  claimedRank?: string
}

interface GameStore {
  // Connection state
  socket: Socket | null
  isConnected: boolean
  
  // Game state
  currentGame: Game | null
  selectedCards: Card[]
  claimedRank: string
  
  // UI state
  isLoading: boolean
  error: string | null
  
  // Actions
  connectSocket: (wallet: string) => void
  disconnectSocket: () => void
  createGame: (buyIn: number, maxPlayers: number) => void
  joinGame: (gameId: string, wallet: string) => void
  playCards: (cards: Card[], claimedRank: string) => void
  callBluff: (targetPlayerId: string) => void
  pass: () => void
  selectCard: (card: Card) => void
  deselectCard: (card: Card) => void
  setClaimedRank: (rank: string) => void
  clearSelection: () => void
  setError: (error: string | null) => void
  setLoading: (loading: boolean) => void
}

export const useGameStore = create<GameStore>((set, get) => ({
  socket: null,
  isConnected: false,
  currentGame: null,
  selectedCards: [],
  claimedRank: '',
  isLoading: false,
  error: null,

  connectSocket: (wallet: string) => {
    const socket = io(process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001')
    
    socket.on('connect', () => {
      set({ socket, isConnected: true })
    })

    socket.on('disconnect', () => {
      set({ isConnected: false })
    })

    socket.on('playerJoined', (data) => {
      set({ currentGame: data.game })
    })

    socket.on('gameStarted', (data) => {
      set({ currentGame: data.game })
    })

    socket.on('turnPlayed', (data) => {
      set({ currentGame: data.game })
    })

    socket.on('bluffCalled', (data) => {
      set({ currentGame: data.game })
    })

    socket.on('roundResolved', (data) => {
      set({ currentGame: data.game })
    })

    socket.on('playerEliminated', (data) => {
      set({ currentGame: data.game })
    })

    socket.on('gameEnded', (data) => {
      set({ currentGame: data.game })
    })

    socket.on('turnTimeout', (data) => {
      set({ currentGame: data.game })
    })

    socket.on('error', (data) => {
      set({ error: data.message })
    })

    set({ socket })
  },

  disconnectSocket: () => {
    const { socket } = get()
    if (socket) {
      socket.disconnect()
    }
    set({ socket: null, isConnected: false, currentGame: null })
  },

  createGame: (buyIn: number, maxPlayers: number) => {
    const { socket } = get()
    if (socket) {
      socket.emit('createGame', { buyIn, maxPlayers })
    }
  },

  joinGame: (gameId: string, wallet: string) => {
    const { socket } = get()
    if (socket) {
      socket.emit('joinGame', { gameId, wallet })
    }
  },

  playCards: (cards: Card[], claimedRank: string) => {
    const { socket } = get()
    if (socket) {
      socket.emit('playCards', { cards, claimedRank })
      set({ selectedCards: [], claimedRank: '' })
    }
  },

  callBluff: (targetPlayerId: string) => {
    const { socket } = get()
    if (socket) {
      socket.emit('callBluff', { targetPlayerId })
    }
  },

  pass: () => {
    const { socket } = get()
    if (socket) {
      socket.emit('pass')
    }
  },

  selectCard: (card: Card) => {
    const { selectedCards } = get()
    const isSelected = selectedCards.some(
      c => c.suit === card.suit && c.rank === card.rank
    )
    
    if (isSelected) {
      set({
        selectedCards: selectedCards.filter(
          c => !(c.suit === card.suit && c.rank === card.rank)
        )
      })
    } else {
      set({ selectedCards: [...selectedCards, card] })
    }
  },

  deselectCard: (card: Card) => {
    const { selectedCards } = get()
    set({
      selectedCards: selectedCards.filter(
        c => !(c.suit === card.suit && c.rank === card.rank)
      )
    })
  },

  setClaimedRank: (rank: string) => {
    set({ claimedRank: rank })
  },

  clearSelection: () => {
    set({ selectedCards: [], claimedRank: '' })
  },

  setError: (error: string | null) => {
    set({ error })
  },

  setLoading: (loading: boolean) => {
    set({ isLoading: loading })
  }
}))
