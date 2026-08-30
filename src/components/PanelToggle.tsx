export default function PanelToggle({
  options, active, onChange, dark = false,
}: { options: string[]; active: string; onChange: (v: string) => void; dark?: boolean }) {
  return (
    <div className={`inline-flex rounded-full p-1 ${dark ? "bg-black" : "bg-gray-100"}`}>
      {options.map((opt) => (
        <button key={opt} onClick={() => onChange(opt)} className={`px-4 py-1.5 text-sm rounded-full transition-colors ${
          active === opt ? "bg-white text-black" : dark ? "text-white/70" : "text-gray-500"
        }`}>
          {opt}
        </button>
      ))}
    </div>
  );
}