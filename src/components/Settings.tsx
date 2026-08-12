export default function Settings({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h2 className="text-4xl font-bold mb-8">Settings</h2>
      <div className="mb-4">
        <label>Volume</label>
        <input type="range" className="ml-4" />
      </div>
      <div className="mb-8">
        <label>Speed</label>
        <input type="range" className="ml-4" />
      </div>
      <button onClick={onBack} className="px-6 py-3 bg-gray-500 text-white rounded-full">
        BACK
      </button>
    </div>
  );
}
