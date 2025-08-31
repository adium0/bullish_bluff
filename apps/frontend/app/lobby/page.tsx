'use client'

import { useEffect, useState } from 'react'
import { useAccount } from 'wagmi'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useGameStore } from '@/stores/game-store'
import { useToast } from '@/hooks/use-toast'
import { motion } from 'framer-motion'
import { formatAddress } from '@/lib/utils'

interface Game {
  id: string
  players: any[]
  buyIn: number
  gameState: string
}

export default function LobbyPage() {
  const { address, isConnected } = useAccount()
  const router = useRouter()
  const { toast } = useToast()
  const [games, setGames] = useState<Game[]>([])
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [buyIn, setBuyIn] = useState('0.1')
  const [maxPlayers, setMaxPlayers] = useState(6)
  const [isLoading, setIsLoading] = useState(false)

  const { connectSocket, createGame, joinGame, currentGame } = useGameStore()

  useEffect(() => {
    if (!isConnected) {
      router.push('/')
      return
    }

    if (address) {
      connectSocket(address)
    }

    fetchGames()
    const interval = setInterval(fetchGames, 5000) // Refresh every 5 seconds

    return () => clearInterval(interval)
  }, [isConnected, address])

  useEffect(() => {
    if (currentGame) {
      router.push(`/game/${currentGame.id}`)
    }
  }, [currentGame, router])

  const fetchGames = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/games`)
      const data = await response.json()
      setGames(data)
    } catch (error) {
      console.error('Failed to fetch games:', error)
    }
  }

  const handleCreateGame = async () => {
    if (!address) return

    setIsLoading(true)
    try {
      createGame(parseFloat(buyIn), maxPlayers)
      setIsCreateDialogOpen(false)
      toast({
        title: 'Game Created',
        description: 'Your game has been created successfully!',
        variant: 'success',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create game. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleJoinGame = async (gameId: string) => {
    if (!address) return

    try {
      joinGame(gameId, address)
      toast({
        title: 'Joined Game',
        description: 'You have successfully joined the game!',
        variant: 'success',
      })
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to join game. Please try again.',
        variant: 'destructive',
      })
    }
  }

  if (!isConnected) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-game-background via-purple-900/20 to-cyan-900/20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-8"
        >
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-game-primary to-game-secondary bg-clip-text text-transparent">
              Game Lobby
            </h1>
            <p className="text-gray-300 mt-2">
              Connected: {formatAddress(address || '')}
            </p>
          </div>
          
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="game" size="lg">
                Create New Game
              </Button>
            </DialogTrigger>
            <DialogContent className="glass-card">
              <DialogHeader>
                <DialogTitle>Create New Game</DialogTitle>
                <DialogDescription>
                  Set up a new bluff game for players to join.
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Buy-in Amount (AVAX)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={buyIn}
                    onChange={(e) => setBuyIn(e.target.value)}
                    className="w-full p-3 rounded-xl bg-background border border-input focus:ring-2 focus:ring-game-primary"
                    placeholder="0.1"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-2">Max Players</label>
                  <select
                    value={maxPlayers}
                    onChange={(e) => setMaxPlayers(Number(e.target.value))}
                    className="w-full p-3 rounded-xl bg-background border border-input focus:ring-2 focus:ring-game-primary"
                  >
                    <option value={2}>2 Players</option>
                    <option value={3}>3 Players</option>
                    <option value={4}>4 Players</option>
                    <option value={5}>5 Players</option>
                    <option value={6}>6 Players</option>
                  </select>
                </div>
              </div>
              
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="game"
                  onClick={handleCreateGame}
                  disabled={isLoading}
                >
                  {isLoading ? 'Creating...' : 'Create Game'}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </motion.div>

        {/* Available Games */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-2xl font-semibold mb-6 text-white">Available Games</h2>
          
          {games.length === 0 ? (
            <Card className="glass-card">
              <CardContent className="p-8 text-center">
                <p className="text-gray-400 mb-4">No games available</p>
                <p className="text-sm text-gray-500">
                  Create a new game to get started!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {games.map((game, index) => (
                <motion.div
                  key={game.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="glass-card">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h3 className="text-lg font-semibold text-white mb-2">
                            Game #{game.id.slice(0, 8)}
                          </h3>
                          <div className="space-y-1 text-sm text-gray-300">
                            <p>Buy-in: {game.buyIn} AVAX</p>
                            <p>Players: {game.players.length}/6</p>
                            <p>Status: {game.gameState}</p>
                          </div>
                        </div>
                        
                        <div className="flex gap-2">
                          <Button
                            variant="gameOutline"
                            onClick={() => handleJoinGame(game.id)}
                            disabled={game.players.length >= 6}
                          >
                            {game.players.length >= 6 ? 'Full' : 'Join Game'}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Game Rules */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-12"
        >
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-game-primary">Quick Rules</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-2 text-game-secondary">Objective</h4>
                  <p className="text-sm text-gray-300">
                    Be the first player to get rid of all your cards by playing them face-down and claiming a rank.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-game-secondary">Bluffing</h4>
                  <p className="text-sm text-gray-300">
                    Other players can call "bluff" if they doubt your claim. If called, cards are revealed.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
