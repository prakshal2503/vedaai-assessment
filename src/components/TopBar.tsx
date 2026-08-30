import { ChevronLeft, Bell, HelpCircle } from "lucide-react";

export default function TopBar({ title }: { title: string }) {
  return (
    <div className="h-14 border-b border-gray-100 flex items-center justify-between px-4 shrink-0 bg-white">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <ChevronLeft size={18} className="cursor-pointer" />
        <span>{title}</span>
      </div>
      <div className="flex items-center gap-3 text-gray-400">
        <HelpCircle size={17} />
        <div className="relative">
          <Bell size={17} />
          <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-orange-500" />
        </div>
        <div className="h-7 w-7 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-600">P</div>
      </div>
    </div>
  );
}