import { Bell, MoreVertical } from "lucide-react";

interface HeaderProps {
  title?: string;
}

export function Header({ title = "Let's Travel" }: HeaderProps) {
  return (
    <header className="gradient-blue-pink px-4 py-3 flex items-center justify-between sticky top-0 z-40 shadow-sm">
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
          <i className="fas fa-map-marker-alt text-white text-sm"></i>
        </div>
        <h1 className="text-lg font-bold text-white">{title}</h1>
      </div>
      <div className="flex items-center space-x-4">
        <button className="text-white/80 hover:text-white transition-colors">
          <Bell className="w-5 h-5" />
        </button>
        <button className="text-white/80 hover:text-white transition-colors">
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
