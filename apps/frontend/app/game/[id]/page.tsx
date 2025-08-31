'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAccount } from 'wagmi'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useGameStore } from '@/stores/game-store'
import { useToast } from '@/hooks/use-toast'
import PlayingCard from '@/components/ui/playing-card'
import { motion } from 'framer-motion'
import { formatAddress } from '@/lib/utils'

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

export default function GamePage() {
  const params = useParams()
  const router = useRouter()
  const { address, isConnected } = useAccount()
  const { toast } = useToast()
  const [isBluffDialogOpen, setIsBluffDialogOpen] = useState(false)
  const [selectedPlayerForBluff, setSelectedPlayerForBluff] = useState<string | null>(null)
  const [timeLeft, setTimeLeft] = useState(15)

  const {
    currentGame,
    selectedCards,
    claimedRank,
    playCards,
    callBluff,
    pass,
    selectCard,
    setClaimedRank,
    clearSelection,
    isConnected: socketConnected
  } = useGameStore()

  const gameId = params.id as string

  useEffect(() => {
    if (!isConnected) {
      router.push('/')
      return
    }

    if (!currentGame || currentGame.id !== gameId) {
      router.push('/lobby')
      return
    }
  }, [isConnected, currentGame, gameId, router])

  useEffect(() => {
    if (!currentGame || currentGame.gameState !== 'playing') return

    const interval = setInterval(() => {
      if (currentGame.turnStartTime) {
        const elapsed = Math.floor((Date.now() - new Date(currentGame.turnStartTime).getTime()) / 1000)
        const remaining = Math.max(0, currentGame.maxTurnTime / 1000 - elapsed)
        setTimeLeft(remaining)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [currentGame])

  if (!currentGame || !isConnected) {
    return (
      <div className="min-h-screen bg-game-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-game-primary mx-auto mb-4"></div>
          <p className="text-white">Loading game...</p>
        </div>
      </div>
    )
  }

  const currentPlayer = currentGame.players.find(p => p.wallet === address)
  const isMyTurn = currentGame.currentTurn === currentPlayer?.id
  const isGameWaiting = currentGame.gameState === 'waiting'
  const isGameEnded = currentGame.gameState === 'ended'

  const handlePlayCards = () => {
    if (!selectedCards.length || !claimedRank) {
      toast({
        title: 'Invalid Play',
        description: 'Please select cards and claim a rank',
        variant: 'destructive',
      })
      return
    }

    playCards(selectedCards, claimedRank)
  }

  const handleCallBluff = (playerId: string) => {
    setSelectedPlayerForBluff(playerId)
    setIsBluffDialogOpen(true)
  }

  const confirmCallBluff = () => {
    if (selectedPlayerForBluff) {
      callBluff(selectedPlayerForBluff)
      setIsBluffDialogOpen(false)
      setSelectedPlayerForBluff(null)
    }
  }

  const handlePass = () => {
    pass()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-game-background via-purple-900/20 to-cyan-900/20">
      <div className="container mx-auto px-4 py-4">
        {/* Game Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Game #{gameId.slice(0, 8)}</h1>
            <p className="text-gray-300">Buy-in: {currentGame.buyIn} AVAX</p>
          </div>
          
          <div className="text-right">
            <p className="text-white">Connected: {formatAddress(address || '')}</p>
            <p className="text-gray-300">Status: {currentGame.gameState}</p>
          </div>
        </div>

        {/* Game State */}
        {isGameWaiting && (
          <Card className="glass-card mb-6">
            <CardContent className="p-6 text-center">
              <h2 className="text-xl font-semibold text-game-primary mb-2">Waiting for Players</h2>
              <p className="text-gray-300">
                {currentGame.players.length} / 6 players joined
              </p>
              <div className="mt-4 flex justify-center gap-2">
                {currentGame.players.map((player, index) => (
                  <div key={player.id} className="text-sm text-gray-400">
                    {formatAddress(player.wallet)}
                    {index < currentGame.players.length - 1 && ', '}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {isGameEnded && (
          <Card className="glass-card mb-6">
            <CardContent className="p-6 text-center">
              <h2 className="text-xl font-semibold text-game-success mb-2">Game Ended</h2>
              <p className="text-gray-300">
                Winners: {currentGame.winners.map(w => formatAddress(w)).join(', ')}
              </p>
              <Button
                variant="game"
                onClick={() => router.push('/lobby')}
                className="mt-4"
              >
                Back to Lobby
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Game Board */}
        {currentGame.gameState === 'playing' && (
          <div className="space-y-6">
            {/* Turn Indicator */}
            <div className="text-center">
              <div className="inline-flex items-center gap-4 bg-game-card rounded-2xl px-6 py-3">
                <span className="text-white font-semibold">
                  Current Turn: {formatAddress(currentGame.players.find(p => p.id === currentGame.currentTurn)?.wallet || '')}
                </span>
                {isMyTurn && (
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-game-warning rounded-full animate-pulse"></div>
                    <span className="text-game-warning font-bold">{timeLeft}s</span>
                  </div>
                )}
              </div>
            </div>

            {/* Opponents */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {currentGame.players
                .filter(p => p.wallet !== address)
                .map((player, index) => (
                  <motion.div
                    key={player.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="glass-card">
                      <CardContent className="p-4 text-center">
                        <p className="text-sm text-gray-300 mb-2">
                          {formatAddress(player.wallet)}
                        </p>
                        <div className="flex justify-center gap-1">
                          {Array.from({ length: player.hand.length }, (_, i) => (
                            <PlayingCard
                              key={i}
                              rank=""
                              suit=""
                              isFaceDown={true}
                              size="sm"
                            />
                          ))}
                        </div>
                        {player.eliminated && (
                          <p className="text-game-error text-xs mt-2">Eliminated</p>
                        )}
                        {!player.eliminated && isMyTurn && (
                          <Button
                            variant="error"
                            size="sm"
                            onClick={() => handleCallBluff(player.id)}
                            className="mt-2"
                          >
                            Call Bluff
                          </Button>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
            </div>

            {/* Pile */}
            <div className="text-center">
              <h3 className="text-white font-semibold mb-4">Pile ({currentGame.pile.length} cards)</h3>
              <div className="flex justify-center gap-2">
                {currentGame.pile.slice(-5).map((card, index) => (
                  <PlayingCard
                    key={index}
                    rank={card.rank}
                    suit={card.suit}
                    size="md"
                  />
                ))}
              </div>
            </div>

            {/* My Hand */}
            {currentPlayer && (
              <div className="space-y-4">
                <h3 className="text-white font-semibold text-center">
                  Your Hand ({currentPlayer.hand.length} cards)
                </h3>
                
                <div className="flex justify-center gap-2 flex-wrap">
                  {currentPlayer.hand.map((card, index) => (
                    <PlayingCard
                      key={index}
                      rank={card.rank}
                      suit={card.suit}
                      isSelected={selectedCards.some(c => c.suit === card.suit && c.rank === card.rank)}
                      onClick={() => selectCard(card)}
                      size="lg"
                    />
                  ))}
                </div>

                {/* Game Actions */}
                {isMyTurn && !currentPlayer.eliminated && (
                  <div className="space-y-4">
                    {/* Rank Selection */}
                    <div className="text-center">
                      <label className="block text-sm font-medium text-white mb-2">
                        Claim Rank:
                      </label>
                      <select
                        value={claimedRank}
                        onChange={(e) => setClaimedRank(e.target.value)}
                        className="p-2 rounded-xl bg-background border border-input text-white"
                      >
                        <option value="">Select rank...</option>
                        {RANKS.map(rank => (
                          <option key={rank} value={rank}>{rank}</option>
                        ))}
                      </select>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-center gap-4">
                      <Button
                        variant="game"
                        onClick={handlePlayCards}
                        disabled={!selectedCards.length || !claimedRank}
                      >
                        Play Cards ({selectedCards.length})
                      </Button>
                      
                      <Button
                        variant="outline"
                        onClick={handlePass}
                      >
                        Pass
                      </Button>
                      
                      <Button
                        variant="outline"
                        onClick={clearSelection}
                      >
                        Clear Selection
                      </Button>
                    </div>
                  </div>
                )}

                {currentPlayer.eliminated && (
                  <div className="text-center">
                    <p className="text-game-error font-semibold">You have been eliminated!</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Bluff Call Dialog */}
        <Dialog open={isBluffDialogOpen} onOpenChange={setIsBluffDialogOpen}>
          <DialogContent className="glass-card">
            <DialogHeader>
              <DialogTitle>Call Bluff</DialogTitle>
              <DialogDescription>
                Are you sure you want to call bluff on this player?
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsBluffDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="error"
                onClick={confirmCallBluff}
              >
                Call Bluff
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
