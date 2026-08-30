import { Home, FileCheck2, BarChart2, History, Plus } from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="hidden md:flex w-56 shrink-0 border-r border-gray-100 bg-white flex-col p-4">
      <div className="flex items-center gap-2 mb-6 px-1">
        <div className="h-7 w-7 rounded-lg bg-black flex items-center justify-center text-white text-xs font-bold">V</div>
        <span className="font-semibold text-sm">VedaAI</span>
      </div>

      <button className="bg-black text-white text-sm rounded-full py-2.5 mb-6 flex items-center justify-center gap-1.5 hover:bg-gray-800 transition-colors">
        <Plus size={15} /> New Session
      </button>

      <nav className="flex flex-col gap-1 text-sm text-gray-500">
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-gray-50">
          <Home size={16} /> Home
        </div>
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-gray-50">
          <BarChart2 size={16} /> Analytics
        </div>
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-orange-50 text-orange-600 font-medium">
          <FileCheck2 size={16} /> Assess
        </div>
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-gray-50">
          <History size={16} /> History
        </div>
      </nav>

      <div className="mt-auto bg-gray-50 rounded-xl p-3">
        <p className="text-xs font-medium text-gray-700">Free Plan</p>
        <p className="text-xs text-gray-400">Upgrade for more sessions</p>
      </div>
    </aside>
  );
}