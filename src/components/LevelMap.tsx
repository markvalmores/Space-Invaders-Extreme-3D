import React, { useEffect, useState } from 'react';

export default function LevelMap({ onBack, onSelectStage }: { onBack: () => void, onSelectStage: (stage: number) => void }) {
  const [maxStageUnlocked, setMaxStageUnlocked] = useState(1);

  useEffect(() => {
    const saved = localStorage.getItem('gameSave');
    if (saved) {
      const { maxStage } = JSON.parse(saved);
      if (maxStage) {
        setMaxStageUnlocked(maxStage);
      } else {
        // Fallback for older saves
        const { stage } = JSON.parse(saved);
        if (stage) setMaxStageUnlocked(stage);
      }
    }
  }, []);

  const totalStages = 50; // Let's show up to 50 stages in the map
  const stages = Array.from({ length: totalStages }, (_, i) => i + 1);

  return (
    <div className="w-full h-full bg-slate-900 text-white flex flex-col items-center overflow-hidden">
      <div className="w-full flex items-center justify-between p-4 bg-slate-800 shrink-0">
        <button onClick={onBack} className="px-4 py-2 bg-red-500 rounded">Back</button>
        <h1 className="text-2xl font-bold">SELECT LEVEL</h1>
        <div className="w-20"></div>
      </div>
      
      <div className="flex-1 w-full overflow-y-auto p-8 relative flex flex-col-reverse items-center gap-12" style={{ scrollBehavior: 'smooth' }}>
        {/* Candy Crush style winding path */}
        <div className="absolute top-0 bottom-0 w-2 bg-slate-700 -z-10" style={{ left: '50%', transform: 'translateX(-50%)' }}></div>
        
        {stages.map((stage, index) => {
          const isUnlocked = stage <= maxStageUnlocked;
          const isBoss = stage % 10 === 0;
          const offset = (index % 4 === 0) ? 0 : (index % 4 === 1 || index % 4 === 3) ? 60 : 120;
          const side = (index % 8 >= 4) ? -1 : 1;
          
          return (
            <button
              key={stage}
              disabled={!isUnlocked}
              onClick={() => onSelectStage(stage)}
              className={`relative rounded-full w-20 h-20 flex items-center justify-center font-bold text-2xl transition-transform hover:scale-110 ${
                isUnlocked ? (isBoss ? 'bg-red-600' : 'bg-blue-500') : 'bg-slate-600 opacity-50 cursor-not-allowed'
              }`}
              style={{
                transform: `translateX(${offset * side}px)`,
                border: isUnlocked ? '4px solid white' : '4px solid #475569'
              }}
            >
              {stage}
              {isBoss && isUnlocked && <div className="absolute -top-6 text-sm text-red-400">BOSS</div>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
