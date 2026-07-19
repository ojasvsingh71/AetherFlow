import React from 'react';
import { useStore } from '../state/store';

export default function Topbar() {
  const { 
    isAiPrioritizing, 
    runAiPrioritization, 
    searchQuery, 
    setSearchQuery, 
    drawerOpen, 
    setDrawerOpen 
  } = useStore();

  return (
    <header className="flex justify-between items-center w-full px-container-padding h-16 bg-background dark:bg-background border-b border-outline-variant shrink-0 z-10 relative">
      <div className="flex items-center gap-8">
        {/* Mobile Menu Button */}
        <button className="md:hidden text-on-surface-variant hover:text-primary transition-colors">
          <span className="material-symbols-outlined">menu</span>
        </button>

        {/* Brand Title */}
        <h1 className="font-sans text-headline-lg font-black text-primary-container hidden md:block tracking-tight">
          AetherFlow
        </h1>
        <h1 className="font-sans text-headline-lg-mobile font-black text-primary-container md:hidden tracking-tight">
          AetherFlow
        </h1>

        {/* Search workflows input */}
        <div className="relative w-64 hidden md:block">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-surface-container-low border border-outline-variant rounded-full pl-9 pr-4 py-1.5 font-sans text-label-sm text-on-surface focus:border-primary-container focus:ring-0 focus:outline-none focus:shadow-[inset_0px_0px_5px_rgba(0,209,255,0.1)] transition-colors placeholder:text-on-surface-variant"
            placeholder="Search tasks or nodes..."
          />
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 h-full ml-4">
          <a className="h-full flex items-center text-on-surface-variant font-medium text-sm hover:text-primary transition-colors duration-200" href="#workspaces">
            Workspaces
          </a>
          <a className="h-full flex items-center text-on-surface-variant font-medium text-sm hover:text-primary transition-colors duration-200" href="#teams">
            Teams
          </a>
        </nav>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-4">
        {/* Mobile Search Button */}
        <button className="md:hidden flex items-center justify-center w-10 h-10 rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-colors">
          <span className="material-symbols-outlined text-[20px]">search</span>
        </button>

        {/* AI Prioritize Button */}
        <button
          onClick={runAiPrioritization}
          disabled={isAiPrioritizing}
          className="flex items-center gap-2 bg-primary-container text-[#000000] px-4 py-2 rounded-lg font-sans text-label-sm font-semibold hover:bg-surface-tint transition-all ai-glow ai-glow-hover disabled:opacity-70 cursor-pointer"
        >
          <span className={`material-symbols-outlined text-[18px] ${isAiPrioritizing ? 'animate-spin' : ''}`} style={{ fontVariationSettings: "'FILL' 1" }}>
            {isAiPrioritizing ? 'sync' : 'bolt'}
          </span>
          {isAiPrioritizing ? 'Prioritizing...' : 'AI Prioritize'}
        </button>

        <div className="h-6 w-[1px] bg-outline-variant mx-2 hidden md:block"></div>

        <div className="flex items-center gap-2">
          {/* AI Panel Toggle Button */}
          <button 
            onClick={() => setDrawerOpen(!drawerOpen)}
            className={`text-on-surface-variant hover:text-primary transition-colors p-2 rounded-full hover:bg-surface-container-highest relative ${drawerOpen ? 'text-primary' : ''}`}
            title="Toggle AI Assistant"
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              auto_awesome
            </span>
          </button>

          <button className="text-on-surface-variant hover:text-primary transition-colors p-2 rounded-full hover:bg-surface-container-highest">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              notifications
            </span>
          </button>

          <button 
            onClick={() => setDrawerOpen(!drawerOpen)}
            className="w-8 h-8 rounded-full overflow-hidden border border-outline-variant hover:border-primary transition-colors"
          >
            <img 
              alt="User Profile" 
              className="w-full h-full object-cover" 
              src="/avatar.png"
            />
          </button>
        </div>
      </div>
    </header>
  );
}
