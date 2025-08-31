'use client'

import { ConnectButton } from '@rainbow-me/rainbowkit'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useAccount } from 'wagmi'

export default function HomePage() {
  const router = useRouter()
  const { isConnected } = useAccount()

  const handleGetStarted = () => {
    if (isConnected) {
      router.push('/lobby')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-game-background via-purple-900/20 to-cyan-900/20">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className="text-6xl font-bold bg-gradient-to-r from-game-primary to-game-secondary bg-clip-text text-transparent mb-4">
            BLUFF
          </h1>
          <p className="text-xl text-gray-300 mb-8">
            The ultimate Web3 multiplayer card game on Avalanche
          </p>
          <div className="flex justify-center">
            <ConnectButton />
          </div>
        </motion.div>

        {/* Game Features */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid md:grid-cols-3 gap-8 mb-16"
        >
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-game-primary">🎮 Real-time Multiplayer</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Play with friends in real-time using WebSocket technology. Experience smooth, lag-free gameplay.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-game-secondary">💰 Web3 Rewards</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Win real AVAX tokens on the Avalanche blockchain. Secure, transparent, and instant payouts.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-game-primary">🃏 Classic Bluff</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                The classic card game of deception and strategy. Call bluffs, play cards, and outsmart your opponents.
              </CardDescription>
            </CardContent>
          </Card>
        </motion.div>

        {/* How to Play */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mb-16"
        >
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-center text-2xl">How to Play</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-game-primary">Game Rules</h3>
                  <ul className="space-y-2 text-sm">
                    <li>• Each player starts with a hand of cards</li>
                    <li>• Play cards face-down and claim a rank</li>
                    <li>• Other players can call "bluff" if they doubt you</li>
                    <li>• If bluff is called, reveal the cards</li>
                    <li>• Truthful player gets the pile, liar loses</li>
                    <li>• First to get rid of all cards wins</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-game-secondary">Getting Started</h3>
                  <ul className="space-y-2 text-sm">
                    <li>1. Connect your wallet (MetaMask, etc.)</li>
                    <li>2. Switch to Avalanche Fuji testnet</li>
                    <li>3. Get some test AVAX from the faucet</li>
                    <li>4. Create or join a game</li>
                    <li>5. Pay the buy-in amount</li>
                    <li>6. Start playing and winning!</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="text-center"
        >
          <Button
            size="xl"
            variant="game"
            onClick={handleGetStarted}
            disabled={!isConnected}
            className="text-lg px-12 py-6"
          >
            {isConnected ? 'Enter Game Lobby' : 'Connect Wallet to Play'}
          </Button>
          {!isConnected && (
            <p className="text-gray-400 mt-4">
              Please connect your wallet to start playing
            </p>
          )}
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="text-center mt-16 text-gray-400"
        >
          <p>Built on Avalanche C-Chain • Powered by Web3 • Secure & Transparent</p>
        </motion.div>
      </div>
    </div>
  )
}
