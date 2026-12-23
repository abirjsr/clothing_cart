import React, { useState } from 'react';
import { GarmentPiece } from '../types/runway';
import { ProductArtwork } from './ProductArtwork';

interface PiecePreviewProps {
  piece: GarmentPiece;
  className?: string;
}

export const PiecePreview: React.FC<PiecePreviewProps> = ({
  piece,
  className = 'w-full h-full',
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !piece.imageUrl) {
    return (
      <div className={`flex items-center justify-center p-2 ${className}`}>
        <ProductArtwork
          kind={piece.artwork}
          primaryColor={piece.primaryColor}
          secondaryColor={piece.secondaryColor}
          className="w-3/4 h-3/4"
        />
      </div>
    );
  }

  return (
    <img
      src={piece.imageUrl}
      alt={`${piece.name} in ${piece.colorway}`}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-contain mix-blend-multiply select-none ${className}`}
    />
  );
};
