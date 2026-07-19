import React from 'react';
import { useStore } from '../state/store';

export default function Sidebar() {
  const { activeTab, setActiveTab } = useStore();

  // The 3 core prototype tabs
  const navItems = [
    { id: 'meeting',    label: 'Meeting',   icon: 'graphic_eq',   description: 'Summarize & extract' },
    { id: 'dashboard',  label: 'Tasks',     icon: 'checklist',    description: 'Sprint board' },
    { id: 'workflows',  label: 'Workflows', icon: 'device_hub',   description: 'Automation builder' },
  ];

  return (
    <nav className="hidden md:flex flex-col h-full w-[260px] p-4 gap-2 bg-surface-container shrink-0 border-r border-outline-variant/30 relative z-20">
      {/* Branding */}
      <div className="flex items-center gap-3 px-3 py-4 mb-4">
        <div className="w-9 h-9 rounded-lg bg-primary-container/10 flex items-center justify-center border border-primary-container/20 shadow-[0_0_12px_rgba(0,209,255,0.15)]">
          <span className="material-symbols-outlined text-primary-container text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>
            graphic_eq
          </span>
        </div>
        <div>
          <h2 className="text-sm font-bold text-on-surface tracking-tight">AetherFlow</h2>
          <p className="text-[10px] text-on-surface-variant">Meeting Intelligence</p>
        </div>
      </div>

      {/* Nav items */}
      <div className="flex-1 flex flex-col gap-1">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-150 cursor-pointer group text-left ${
                isActive
                  ? 'bg-primary-container/10 border border-primary-container/20 text-on-surface shadow-[0_0_10px_rgba(0,209,255,0.08)]'
                  : 'text-on-surface-variant hover:bg-surface-container-high border border-transparent'
              }`}
            >
              <span className={`material-symbols-outlined text-xl transition-colors ${
                isActive ? 'text-primary-container' : 'group-hover:text-primary'
              }`}>
                {item.icon}
              </span>
              <div>
                <p className={`text-sm font-medium ${isActive ? 'text-on-surface' : ''}`}>{item.label}</p>
                <p className="text-[10px] text-on-surface-variant/60">{item.description}</p>
              </div>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary-container shadow-[0_0_6px_rgba(0,209,255,0.6)]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Quick New Meeting CTA */}
      <div className="px-1 py-3 border-t border-outline-variant/20">
        <button
          onClick={() => setActiveTab('meeting')}
          className="w-full flex items-center justify-center gap-2 bg-primary-container/5 hover:bg-primary-container/10 border border-primary-container/20 hover:border-primary-container/40 text-primary-container py-2.5 rounded-xl transition-all cursor-pointer text-sm font-semibold group"
        >
          <span className="material-symbols-outlined text-sm group-hover:scale-110 transition-transform">add</span>
          New Meeting
        </button>
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-1">
        <a
          href="#help"
          className="flex items-center gap-3 text-on-surface-variant hover:bg-surface-container-high rounded-lg px-4 py-2.5 text-sm transition-all duration-200"
        >
          <span className="material-symbols-outlined text-[18px]">help_outline</span>
          Help
        </a>
        <a
          href="#logout"
          className="flex items-center gap-3 text-on-surface-variant hover:bg-surface-container-high rounded-lg px-4 py-2.5 text-sm transition-all duration-200"
        >
          <span className="material-symbols-outlined text-[18px]">logout</span>
          Logout
        </a>
      </div>
    </nav>
  );
}
