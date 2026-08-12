import { useState } from 'react';

export default function Gacha({ onBack, shipColor, setShipColor }: { onBack: () => void, shipColor: string, setShipColor: (color: string) => void }) {
  const roll = () => {
    const colors = ['red', 'blue', 'green', 'yellow', 'purple', 'white', 'orange'];
    setShipColor(colors[Math.floor(Math.random() * colors.length)]);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h2 className="text-4xl font-bold mb-8">Gacha Ship Color</h2>
      <div className="w-32 h-32 mb-8 border-4 border-white" style={{ backgroundColor: shipColor }}></div>
      <button onClick={roll} className="px-6 py-3 bg-blue-500 text-white rounded-full mb-4">
        ROLL
      </button>
      <button onClick={onBack} className="px-6 py-3 bg-gray-500 text-white rounded-full">
        BACK
      </button>
    </div>
  );
}
