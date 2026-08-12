import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import { generateStageConfig } from '../services/geminiService';

function Spaceship({ color, position }: { color: string, position: THREE.Vector3 }) {
  return (
    <group position={position}>
      <mesh>
        <boxGeometry args={[1, 0.5, 0.5]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial color={color} />
      </mesh>
    </group>
  );
}

function Bullet({ position }: { position: THREE.Vector3 }) {
  return (
    <mesh position={position}>
      <boxGeometry args={[0.1, 0.3, 0.1]} />
      <meshStandardMaterial color="yellow" />
    </mesh>
  );
}

function Boss({ position, stage }: { position: THREE.Vector3, stage: number }) {
  const bossType = Math.floor(stage / 10) % 3;
  return (
    <group position={position}>
      <mesh>
        {bossType === 0 && <sphereGeometry args={[1, 32, 32]} />}
        {bossType === 1 && <boxGeometry args={[1.5, 1.5, 1.5]} />}
        {bossType === 2 && <dodecahedronGeometry args={[1, 0]} />}
        <meshStandardMaterial color="purple" />
      </mesh>
    </group>
  );
}

function Enemy({ position, color, stage }: { position: THREE.Vector3, color: string, stage: number }) {
  const design = stage % 3;
  return (
    <group position={position}>
      {/* Main alien body */}
      <mesh>
        {design === 0 && <sphereGeometry args={[0.4, 16, 16]} />}
        {design === 1 && <boxGeometry args={[0.6, 0.6, 0.6]} />}
        {design === 2 && <coneGeometry args={[0.4, 0.8, 16]} />}
        <meshStandardMaterial color={color} />
      </mesh>
      {/* Eyes */}
      <mesh position={[-0.15, 0.15, 0.3]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="white" />
      </mesh>
      <mesh position={[0.15, 0.15, 0.3]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="white" />
      </mesh>
    </group>
  );
}

function PowerUp({ position }: { position: THREE.Vector3 }) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[0.3, 16, 16]} />
      <meshStandardMaterial color="green" />
    </mesh>
  );
}

type EnemyType = {
  position: THREE.Vector3;
  direction: number; // 1 for right, -1 for left
};

function GameLogic({
  playerPos,
  setBullets,
  setEnemies,
  setScore,
  setStageCleared,
  setPowerUps,
  setBulletSpeed,
  bulletSpeed,
  stage,
  enemies,
  isBossStage,
}: {
  playerPos: THREE.Vector3;
  setBullets: React.Dispatch<React.SetStateAction<THREE.Vector3[]>>;
  setEnemies: React.Dispatch<React.SetStateAction<EnemyType[]>>;
  setScore: React.Dispatch<React.SetStateAction<number>>;
  setStageCleared: React.Dispatch<React.SetStateAction<boolean>>;
  setPowerUps: React.Dispatch<React.SetStateAction<THREE.Vector3[]>>;
  setBulletSpeed: React.Dispatch<React.SetStateAction<number>>;
  bulletSpeed: number;
  stage: number;
  enemies: EnemyType[];
  isBossStage: boolean;
}) {
  const [enemyBullets, setEnemyBullets] = useState<THREE.Vector3[]>([]);

  useEffect(() => {
    if (enemies.length === 0) {
      const newEnemies = [];
      if (isBossStage) {
        newEnemies.push({ position: new THREE.Vector3(0, 3, 0), direction: 1 });
      } else {
        for (let i = 0; i < 5 + stage; i++) {
          newEnemies.push({ position: new THREE.Vector3(-4 + (i % 8) * 1.2, 4 - Math.floor(i / 8) * 1.2, 0), direction: 1 });
        }
      }
      setEnemies(newEnemies);
    }
  }, [enemies.length, isBossStage, stage, setEnemies]);

  useFrame((state, delta) => {
    // Update bullets
    setBullets(b => b.map(p => p.clone().add(new THREE.Vector3(0, delta * bulletSpeed, 0))).filter(p => p.y < 6));
    
    // Update enemy bullets
    setEnemyBullets(b => b.map(p => p.clone().add(new THREE.Vector3(0, -delta * 5, 0))).filter(p => p.y > -6));

    // Update enemies (left-to-right)
    setEnemies(e => e.map(enemy => {
      const newPos = enemy.position.clone().add(new THREE.Vector3(enemy.direction * delta * (1 + stage * 0.2), 0, 0));
      let newDirection = enemy.direction;
      if (newPos.x > 4 || newPos.x < -4) {
        newDirection *= -1;
      }
      return { position: newPos, direction: newDirection };
    }));
    
    // Enemy shooting
    if (Math.random() < 0.01) {
      const shooter = enemies[Math.floor(Math.random() * enemies.length)];
      if (shooter) {
        setEnemyBullets(b => [...b, shooter.position.clone()]);
      }
    }
    
    // Collision detection (simplified)
    setBullets(b => b.filter(bullet => {
      let hit = false;
      setEnemies(e => e.filter(enemy => {
        if (bullet.distanceTo(enemy.position) < 0.8) {
          hit = true;
          setScore(s => s + 10);
          if (Math.random() < 0.2) setPowerUps(p => [...p, enemy.position.clone()]);
          return false;
        }
        return true;
      }));
      return !hit;
    }));

    // Player collision with enemy bullets
    setEnemyBullets(b => b.filter(bullet => {
      if (bullet.distanceTo(playerPos) < 0.5) {
        // Player hit - reset position for now
        // In a real game, this would decrease lives or end game
        return false;
      }
      return true;
    }));

    // Collect power-ups
    setPowerUps(p => p.filter(powerUp => {
      if (playerPos.distanceTo(powerUp) < 1) {
        setBulletSpeed(s => s + 5);
        return false;
      }
      return true;
    }));
    
    // Update power-ups
    setPowerUps(p => p.map(pos => pos.clone().add(new THREE.Vector3(0, -delta * 2, 0))));

    // Stage complete
    if (enemies.length === 0) {
      setStageCleared(true);
    }
  });
  return (
    <>
      {enemyBullets.map((b, i) => (
        <mesh key={i} position={b}>
          <boxGeometry args={[0.1, 0.3, 0.1]} />
          <meshStandardMaterial color="red" />
        </mesh>
      ))}
    </>
  );
}

function Background({ stage }: { stage: number }) {
  const gridRef = useRef<THREE.GridHelper>(null);
  
  useFrame((state, delta) => {
    if (gridRef.current) {
      gridRef.current.position.y -= delta * 2;
      if (gridRef.current.position.y < -10) {
        gridRef.current.position.y = 0;
      }
    }
  });

  const isBoss = stage % 10 === 0;
  const color = isBoss ? '#ff0000' : '#00ffff';

  return (
    <group rotation={[Math.PI / 2, 0, 0]} position={[0, -10, -5]}>
      <gridHelper ref={gridRef} args={[100, 100, color, '#222222']} position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <gridHelper args={[100, 100, color, '#222222']} position={[0, 10, 0]} rotation={[Math.PI / 2, 0, 0]} />
    </group>
  );
}

export default function Game({ onExit, shipColor, initialStage = 1 }: { onExit: () => void, shipColor: string, initialStage?: number }) {
  const [config, setConfig] = useState<any>(null);
  const [playerPos, setPlayerPos] = useState(new THREE.Vector3(0, -5, 0));
  const [bullets, setBullets] = useState<THREE.Vector3[]>([]);
  const [enemies, setEnemies] = useState<EnemyType[]>([]);
  const [powerUps, setPowerUps] = useState<THREE.Vector3[]>([]);
  const [score, setScore] = useState(0);
  const [stage, setStage] = useState(initialStage);
  const [bulletSpeed, setBulletSpeed] = useState(10);
  const [paused, setPaused] = useState(false);
  const [stageCleared, setStageCleared] = useState(false);
  const [isBossStage, setIsBossStage] = useState(false);

  useEffect(() => {
    // Auto-load score but use initialStage for the actual level
    const saved = localStorage.getItem('gameSave');
    if (saved) {
      const { score } = JSON.parse(saved);
      if (score) setScore(score);
    }
    
    // Always load config for styling
    generateStageConfig('cyberpunk').then(setConfig);
    
    // Set initial enemies empty so GameLogic handles spawning based on stage
    setEnemies([]);
  }, []);

  useEffect(() => {
    // Auto-save the MAX stage unlocked
    const saved = localStorage.getItem('gameSave');
    let maxStage = stage;
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.maxStage && parsed.maxStage > stage) {
        maxStage = parsed.maxStage;
      }
    }
    localStorage.setItem('gameSave', JSON.stringify({ score, stage, maxStage }));
    setStageCleared(false);
    setIsBossStage(stage % 10 === 0);
  }, [score, stage]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (paused || stageCleared) return;
      if (e.key === 'ArrowLeft') setPlayerPos(p => p.clone().add(new THREE.Vector3(-0.5, 0, 0)));
      if (e.key === 'ArrowRight') setPlayerPos(p => p.clone().add(new THREE.Vector3(0.5, 0, 0)));
      if (e.key === ' ') setBullets(b => [...b, playerPos.clone().add(new THREE.Vector3(0, 1, 0))]);
      if (e.key === 'p') setPaused(p => !p);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [playerPos, paused, stageCleared]);

  if (!config) return <div className="text-white flex items-center justify-center h-full">Loading Stage...</div>;

  return (
    <div className="w-full h-full relative">
      <div className="absolute top-4 right-4 text-white">Score: {score} | Stage: {stage} {isBossStage && <span className="text-red-500 font-bold">BOSS</span>}</div>
      {paused && (
        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white z-10">
          <h2 className="text-4xl mb-4">PAUSED</h2>
          <button onClick={() => setPaused(false)} className="px-4 py-2 bg-blue-500 rounded mb-2">Resume</button>
          <button onClick={onExit} className="px-4 py-2 bg-red-500 rounded">Return Home</button>
        </div>
      )}
      {stageCleared && (
        <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white z-10">
          <h2 className="text-4xl mb-4">STAGE {stage} CLEARED!</h2>
          <button onClick={() => { setStage(s => s + 1); setStageCleared(false); }} className="px-4 py-2 bg-green-500 rounded">Next Stage</button>
        </div>
      )}
      <Canvas camera={{ position: [0, 0, 10] }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} />
        <Stars />
        <Background stage={stage} />
        {!paused && !stageCleared && (
          <GameLogic 
            playerPos={playerPos}
            setBullets={setBullets}
            setEnemies={setEnemies}
            setScore={setScore}
            setStageCleared={setStageCleared}
            setPowerUps={setPowerUps}
            setBulletSpeed={setBulletSpeed}
            bulletSpeed={bulletSpeed}
            stage={stage}
            enemies={enemies}
            isBossStage={isBossStage}
          />
        )}
        <Spaceship color={shipColor} position={playerPos} />
        {bullets.map((b, i) => <Bullet key={i} position={b} />)}
        {isBossStage ? (
          <Boss position={new THREE.Vector3(0, 3, 0)} stage={stage} />
        ) : (
          enemies.map((e, i) => <Enemy key={i} position={e.position} color={config.enemyPalette?.[0] || 'hotpink'} stage={stage} />)
        )}
        {powerUps.map((p, i) => <PowerUp key={i} position={p} />)}
        <OrbitControls />
      </Canvas>
      <button
        onClick={onExit}
        className="absolute top-4 left-4 px-4 py-2 bg-red-500 text-white rounded"
      >
        EXIT
      </button>
    </div>
  );
}
