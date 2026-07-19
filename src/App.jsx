import React from 'react';
import { useStore } from './presentation/state/store';
import Sidebar from './presentation/components/Sidebar';
import Topbar from './presentation/components/Topbar';
import MeetingSummarizer from './presentation/views/MeetingSummarizer';
import KanbanDashboard from './presentation/views/KanbanDashboard';
import WorkflowBuilder from './presentation/views/WorkflowBuilder';
import AIAssistantDrawer from './presentation/views/AIAssistantDrawer';

function App() {
  const { activeTab, drawerOpen } = useStore();

  const renderView = () => {
    switch (activeTab) {
      case 'meeting':    return <MeetingSummarizer />;
      case 'dashboard':  return <KanbanDashboard />;
      case 'workflows':  return <WorkflowBuilder />;
      default:           return <MeetingSummarizer />;
    }
  };

  return (
    <div className="bg-background text-on-background font-sans h-screen w-screen flex overflow-hidden antialiased">
      {/* ── Left Sidebar ── */}
      <Sidebar />

      {/* ── Main content ── */}
      <div
        style={{ transition: 'padding-right 0.3s' }}
        className={`flex-1 flex flex-col min-w-0 overflow-hidden bg-background relative ${
          drawerOpen ? 'md:pr-[450px]' : ''
        }`}
      >
        <Topbar />
        {renderView()}
      </div>

      {/* ── AI Assistant drawer ── */}
      <AIAssistantDrawer />
    </div>
  );
}

export default App;
