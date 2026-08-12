export default function Menu({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h1 className="text-6xl font-bold mb-8 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
        SPACE INVADERS EXTREME 3D
      </h1>
      <button
        onClick={onStart}
        className="px-8 py-4 bg-white text-black font-bold rounded-full text-xl hover:bg-gray-200 transition"
      >
        START GAME
      </button>
    </div>
  );
}
