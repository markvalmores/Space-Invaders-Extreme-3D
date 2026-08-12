import React, { useEffect, useState } from 'react';

type RewardStatus = 'claimed' | 'available' | 'locked';

export default function CalendarRewards({ onBack }: { onBack: () => void }) {
  const [loginCount, setLoginCount] = useState(1);
  const [lastLoginDate, setLastLoginDate] = useState<string>('');
  const [hasClaimedToday, setHasClaimedToday] = useState(false);

  useEffect(() => {
    const today = new Intl.DateTimeFormat('en-US', { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    
    const saved = localStorage.getItem('calendarRewards');
    if (saved) {
      const data = JSON.parse(saved);
      if (data.lastLoginDate === today) {
        setHasClaimedToday(data.hasClaimedToday);
        setLoginCount(data.loginCount);
      } else {
        // New day! Check if it's consecutive (simplified for now: just increment if it's a new day)
        // In a real app, you'd parse dates to check if it's exactly 1 day later.
        setLoginCount(data.loginCount + 1 > 7 ? 1 : data.loginCount + 1);
        setHasClaimedToday(false);
      }
      setLastLoginDate(today);
    } else {
      setLastLoginDate(today);
      setLoginCount(1);
      setHasClaimedToday(false);
    }
  }, []);

  const claimReward = () => {
    setHasClaimedToday(true);
    localStorage.setItem('calendarRewards', JSON.stringify({
      lastLoginDate,
      hasClaimedToday: true,
      loginCount
    }));
    // In a real game, this would add coins, power-ups, etc.
    alert('Reward Claimed!');
  };

  const days = [
    { day: 1, reward: '100 Coins' },
    { day: 2, reward: 'Blue Ship' },
    { day: 3, reward: '500 Coins' },
    { day: 4, reward: 'Green Ship' },
    { day: 5, reward: '1000 Coins' },
    { day: 6, reward: 'Red Ship' },
    { day: 7, reward: 'MYSTERY BOX' },
  ];

  return (
    <div className="w-full h-full bg-slate-900 text-white flex flex-col items-center">
      <div className="w-full flex items-center justify-between p-4 bg-slate-800 shrink-0">
        <button onClick={onBack} className="px-4 py-2 bg-red-500 rounded">Back</button>
        <h1 className="text-2xl font-bold">DAILY REWARDS</h1>
        <div className="w-20"></div>
      </div>
      
      <div className="flex-1 w-full max-w-4xl p-8 flex flex-col items-center justify-center">
        <h2 className="text-3xl mb-8">Login consecutive days for better rewards!</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
          {days.map((item) => {
            let status: RewardStatus = 'locked';
            if (item.day < loginCount) status = 'claimed';
            else if (item.day === loginCount && hasClaimedToday) status = 'claimed';
            else if (item.day === loginCount && !hasClaimedToday) status = 'available';

            return (
              <div 
                key={item.day} 
                className={`p-4 rounded-xl flex flex-col items-center justify-center h-40 border-4 transition-all
                  ${status === 'claimed' ? 'bg-green-900 border-green-500 opacity-50' : ''}
                  ${status === 'available' ? 'bg-yellow-600 border-yellow-400 scale-110 shadow-[0_0_20px_rgba(250,204,21,0.6)] z-10' : ''}
                  ${status === 'locked' ? 'bg-slate-800 border-slate-600' : ''}
                `}
              >
                <span className="text-lg font-bold mb-2">Day {item.day}</span>
                <span className="text-center">{item.reward}</span>
                {status === 'available' && (
                  <button onClick={claimReward} className="mt-4 px-4 py-2 bg-white text-black font-bold rounded-full text-sm">
                    CLAIM
                  </button>
                )}
                {status === 'claimed' && <span className="mt-4 text-green-400 font-bold">✓ CLAIMED</span>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
