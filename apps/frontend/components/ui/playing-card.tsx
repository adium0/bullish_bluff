import React from 'react';
import { motion } from 'framer-motion';
import { cn, getCardColor, getSuitSymbol } from '@/lib/utils';

interface PlayingCardProps {
  rank: string;
  suit: string;
  isFaceDown?: boolean;
  isSelected?: boolean;
  onClick?: () => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const PlayingCard: React.FC<PlayingCardProps> = ({
  rank,
  suit,
  isFaceDown = false,
  isSelected = false,
  onClick,
  className,
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'w-12 h-16 text-xs',
    md: 'w-16 h-24 text-sm',
    lg: 'w-20 h-28 text-base'
  };

  const cardColor = getCardColor(suit);
  const suitSymbol = getSuitSymbol(suit);

  if (isFaceDown) {
    return (
      <motion.div
        whileHover={{ scale: 1.05, rotateY: 5 }}
        whileTap={{ scale: 0.95 }}
        className={cn(
          'card-back cursor-pointer select-none',
          sizeClasses[size],
          'flex items-center justify-center text-white font-bold',
          isSelected && 'ring-4 ring-game-primary ring-opacity-50',
          className
        )}
        onClick={onClick}
      >
        <div className="text-center">
          <div className="text-xs opacity-80">BLUFF</div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ scale: 1.05, rotateY: 5 }}
      whileTap={{ scale: 0.95 }}
      className={cn(
        'card-front cursor-pointer select-none relative',
        sizeClasses[size],
        'flex flex-col justify-between p-1',
        isSelected && 'ring-4 ring-game-primary ring-opacity-50',
        className
      )}
      onClick={onClick}
    >
      {/* Top left corner */}
      <div className={cn('text-left', cardColor)}>
        <div className="font-bold">{rank}</div>
        <div className="text-xs">{suitSymbol}</div>
      </div>

      {/* Center suit */}
      <div className={cn('absolute inset-0 flex items-center justify-center text-2xl', cardColor)}>
        {suitSymbol}
      </div>

      {/* Bottom right corner (rotated) */}
      <div className={cn('text-right rotate-180', cardColor)}>
        <div className="font-bold">{rank}</div>
        <div className="text-xs">{suitSymbol}</div>
      </div>
    </motion.div>
  );
};

export default PlayingCard;
