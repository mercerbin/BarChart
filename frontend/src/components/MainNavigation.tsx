import React from 'react';
import { LayoutDashboard, Briefcase, List, Search, Bell, User } from 'lucide-react';

export const MainNavigation = () => {
    return (
        <nav className="h-16 border-b border-gray-800 bg-chart-panel flex items-center px-6 justify-between shrink-0">
            {/* Left: Branding & Main Links */}
            <div className="flex items-center gap-8">
                <div className="flex items-center gap-2">
                    <div className="bg-accent-primary w-8 h-8 rounded flex items-center justify-center text-white font-bold">
                        B
                    </div>
                    <span className="font-bold text-xl text-text-primary tracking-tight">Barchart</span>
                </div>

                <div className="hidden md:flex items-center gap-1">
                    <button className="flex items-center gap-2 px-3 py-2 text-text-primary bg-gray-800 rounded-md font-medium text-sm transition-colors">
                        <LayoutDashboard size={18} />
                        <span>Dashboard</span>
                    </button>
                    <button className="flex items-center gap-2 px-3 py-2 text-text-secondary hover:text-text-primary hover:bg-gray-800 rounded-md font-medium text-sm transition-colors">
                        <List size={18} />
                        <span>Watchlist</span>
                    </button>
                    <button className="flex items-center gap-2 px-3 py-2 text-text-secondary hover:text-text-primary hover:bg-gray-800 rounded-md font-medium text-sm transition-colors">
                        <Briefcase size={18} />
                        <span>Portfolio</span>
                    </button>
                </div>
            </div>

            {/* Center: Global Symbol Search */}
            <div className="flex-1 max-w-xl mx-4">
                <div className="relative group">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary group-focus-within:text-accent-primary transition-colors" />
                    <input
                        type="text"
                        placeholder="Search markets, news, or symbols..."
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2 pl-10 pr-4 text-sm text-text-primary focus:outline-none focus:border-accent-primary transition-all"
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        <span className="text-xs text-gray-500 bg-gray-800 px-1.5 rounded border border-gray-700">Ctrl+K</span>
                    </div>
                </div>
            </div>

            {/* Right: User Profile & Actions */}
            <div className="flex items-center gap-4">
                <button className="text-text-secondary hover:text-text-primary transition-colors relative">
                    <Bell size={20} />
                    <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-chart-panel"></span>
                </button>
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xs cursor-pointer border border-gray-700">
                    JD
                </div>
            </div>
        </nav>
    );
};
