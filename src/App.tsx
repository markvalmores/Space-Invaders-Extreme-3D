/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import Game from './components/Game';
import Menu from './components/Menu';
import Gacha from './components/Gacha';
import Settings from './components/Settings';
import LevelMap from './components/LevelMap';
import CalendarRewards from './components/CalendarRewards';

export default function App() {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gacha' | 'settings' | 'map' | 'calendar'>('menu');
  const [shipColor, setShipColor] = useState('white');
  const [selectedStage, setSelectedStage] = useState(1);

  return (
    <div className="w-full h-screen bg-black text-white">
      {gameState === 'menu' && (
        <div className="flex flex-col items-center justify-center h-full gap-4">
          <Menu onStart={() => setGameState('map')} />
          <div className="flex gap-4">
            <button onClick={() => setGameState('gacha')} className="px-6 py-3 bg-yellow-500 text-black font-bold rounded-full">
              GACHA
            </button>
            <button onClick={() => setGameState('calendar')} className="px-6 py-3 bg-blue-500 text-white font-bold rounded-full">
              DAILY REWARDS
            </button>
            <button onClick={() => setGameState('settings')} className="px-6 py-3 bg-gray-500 text-white font-bold rounded-full">
              SETTINGS
            </button>
          </div>
        </div>
      )}
      {gameState === 'map' && <LevelMap onBack={() => setGameState('menu')} onSelectStage={(stage) => { setSelectedStage(stage); setGameState('playing'); }} />}
      {gameState === 'playing' && <Game onExit={() => setGameState('map')} shipColor={shipColor} initialStage={selectedStage} />}
      {gameState === 'gacha' && <Gacha onBack={() => setGameState('menu')} shipColor={shipColor} setShipColor={setShipColor} />}
      {gameState === 'settings' && <Settings onBack={() => setGameState('menu')} />}
      {gameState === 'calendar' && <CalendarRewards onBack={() => setGameState('menu')} />}
    </div>
  );
}
