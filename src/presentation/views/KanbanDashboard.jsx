import React, { useState, useEffect } from 'react';
import { useStore } from '../state/store';

export default function KanbanDashboard() {
  const { 
    tasks, 
    searchQuery, 
    updateTask, 
    deleteTask,
    addTask,
    isAiPrioritizing, 
    incrementProgress,
    categoryFilter,
    setCategoryFilter,
    priorityFilter,
    setPriorityFilter
  } = useStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Modal form state
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState('UI/UX');
  const [newPriority, setNewPriority] = useState('medium');
  const [newStatus, setNewStatus] = useState('to-do');

  // Trigger simulated LLM training progress intervals
  useEffect(() => {
    const timer = setInterval(() => {
      incrementProgress();
    }, 6000); // update progress values every 6s

    return () => clearInterval(timer);
  }, [incrementProgress]);

  // Extract unique categories for filter options
  const allCategories = ['all', ...new Set(tasks.map(t => t.category))];

  // Filter tasks based on Search, Category, and Priority
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesCategory = 
      categoryFilter === 'all' || 
      task.category.toLowerCase() === categoryFilter.toLowerCase();
      
    const matchesPriority = 
      priorityFilter === 'all' || 
      task.priority.toLowerCase() === priorityFilter.toLowerCase();

    return matchesSearch && matchesCategory && matchesPriority;
  });

  const todoTasks = filteredTasks.filter(t => t.status === 'to-do');
  const inProgressTasks = filteredTasks.filter(t => t.status === 'in-progress');
  const doneTasks = filteredTasks.filter(t => t.status === 'done');

  // Drag and Drop handlers
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, status) => {
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      updateTask(taskId, { status });
    }
  };

  // Submit new task creation
  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addTask({
      title: newTitle,
      description: newDesc,
      category: newCategory,
      priority: newPriority,
      status: newStatus,
      progress: newStatus === 'in-progress' ? 10 : 0
    });

    // Reset fields
    setNewTitle('');
    setNewDesc('');
    setIsModalOpen(false);
  };

  return (
    <main className="flex-1 overflow-hidden p-container-padding flex flex-col relative z-0">
      
      {/* Board Header & Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6 shrink-0">
        <div>
          <h2 className="text-xl font-semibold text-on-surface">Sprint Alpha-7</h2>
          <p className="text-sm text-on-surface-variant mt-1">
            {isAiPrioritizing ? 'AI optimization in progress...' : 'AI optimization pipeline in progress.'}
          </p>
        </div>

        {/* Board Filters & Quick Add */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Category Dropdown */}
          <div className="flex items-center gap-1.5 bg-[#1E1E1E] border border-[#2A2A2A] rounded-lg px-3 py-1.5 text-xs text-on-surface">
            <span className="text-on-surface-variant font-medium">Category:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-transparent border-0 outline-none text-primary focus:ring-0 p-0 cursor-pointer font-semibold capitalize"
            >
              {allCategories.map(cat => (
                <option key={cat} value={cat} className="bg-[#121414] text-on-surface">{cat}</option>
              ))}
            </select>
          </div>

          {/* Priority Dropdown */}
          <div className="flex items-center gap-1.5 bg-[#1E1E1E] border border-[#2A2A2A] rounded-lg px-3 py-1.5 text-xs text-on-surface">
            <span className="text-on-surface-variant font-medium">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-transparent border-0 outline-none text-primary focus:ring-0 p-0 cursor-pointer font-semibold capitalize"
            >
              <option value="all" className="bg-[#121414] text-on-surface">All</option>
              <option value="high" className="bg-[#121414] text-[#ffb4ab]">High</option>
              <option value="medium" className="bg-[#121414] text-on-surface">Medium</option>
              <option value="low" className="bg-[#121414] text-on-surface-variant">Low</option>
            </select>
          </div>

          {/* Plus Add Task Button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-[#1E1E1E] border border-[#2A2A2A] text-on-surface hover:text-primary hover:border-primary/40 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-md"
          >
            <span className="material-symbols-outlined text-sm font-bold">add</span>
            Add Task
          </button>
        </div>
      </div>

      {/* Kanban Columns Container */}
      <div className="flex-1 flex gap-card-gap overflow-x-auto pb-4 snap-x select-none">
        
        {/* Column: To Do */}
        <div 
          className="flex flex-col w-[320px] shrink-0 snap-start"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, 'to-do')}
        >
          <div className="flex items-center justify-between mb-4 px-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-outline"></div>
              <h3 className="font-sans text-label-sm text-on-surface uppercase tracking-wider">To Do</h3>
              <span className="bg-surface-container-high text-on-surface-variant text-[10px] px-2 py-0.5 rounded-full">
                {todoTasks.length}
              </span>
            </div>
            <button className="text-on-surface-variant hover:text-on-surface cursor-pointer">
              <span className="material-symbols-outlined text-sm">more_horiz</span>
            </button>
          </div>

          <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-2 pb-10">
            {todoTasks.map((task) => {
              const isAiSuggest = task.isAiSuggested;
              return (
                <div
                  key={task.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task.id)}
                  className={`bg-[#1E1E1E] rounded-2xl p-[20px] border border-[#2A2A2A] ${
                    isAiSuggest
                      ? 'border-t-2 border-t-primary-container hover:border-primary/50 relative overflow-hidden shadow-[0_4px_20px_-10px_rgba(0,209,255,0.15)]'
                      : 'border-t-2 border-t-outline hover:border-outline-variant'
                  } hover:translate-y-[-2px] transition-all cursor-grab group`}
                >
                  {isAiSuggest && (
                    <div className="absolute top-0 right-0 w-16 h-16 bg-primary-container/10 blur-[20px] rounded-bl-full pointer-events-none"></div>
                  )}

                  <div className="flex justify-between items-start mb-3 relative z-10">
                    <div className="flex gap-2">
                      <span className={`text-[10px] px-2 py-1 rounded-full font-sans flex items-center gap-1 ${
                        isAiSuggest 
                          ? 'bg-[#2A2A2A] text-primary-container ai-glow font-semibold' 
                          : 'bg-[#2A2A2A] text-on-surface-variant'
                      }`}>
                        {isAiSuggest && <span className="material-symbols-outlined text-[12px]">auto_awesome</span>}
                        {task.category}
                      </span>
                    </div>
                    
                    {/* Hover delete controls */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-error transition-all p-0.5 rounded cursor-pointer"
                        title="Delete Task"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                      
                      {isAiSuggest ? (
                        <span className="material-symbols-outlined text-error text-sm font-semibold">priority_high</span>
                      ) : (
                        <span className={`material-symbols-outlined text-sm ${task.priority === 'high' ? 'text-error font-semibold' : 'text-outline'}`}>
                          {task.priority === 'high' ? 'priority_high' : 'low_priority'}
                        </span>
                      )}
                    </div>
                  </div>

                  <h4 className="text-sm font-medium text-on-surface mb-2 leading-relaxed relative z-10">
                    {task.title}
                  </h4>
                  <p className="text-xs text-on-surface-variant mb-4 line-clamp-2 relative z-10">
                    {task.description}
                  </p>

                  <div className="flex items-center justify-between mt-auto relative z-10">
                    {isAiSuggest ? (
                      <div className="w-6 h-6 rounded-full bg-primary-container/20 flex items-center justify-center">
                        <span className="material-symbols-outlined text-[12px] text-primary-container">smart_toy</span>
                      </div>
                    ) : (
                      task.assigneeAvatar ? (
                        <img
                          className="w-6 h-6 rounded-full opacity-50 group-hover:opacity-100 transition-opacity"
                          alt="Assignee"
                          src={task.assigneeAvatar}
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-[#3c494e] flex items-center justify-center text-[10px] text-on-surface">AF</div>
                      )
                    )}

                    <div className="flex items-center gap-3 text-xs text-on-surface-variant ml-auto">
                      {task.commentsCount > 0 && (
                        <div className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">chat_bubble</span>
                          {task.commentsCount}
                        </div>
                      )}
                      {task.attachmentsCount > 0 && (
                        <div className="flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px]">attachment</span>
                          {task.attachmentsCount}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {todoTasks.length === 0 && (
              <div className="text-center py-8 text-xs text-on-surface-variant border border-dashed border-[#2A2A2A] rounded-xl">
                No items in To Do
              </div>
            )}
          </div>
        </div>

        {/* Column: In Progress */}
        <div 
          className="flex flex-col w-[320px] shrink-0 snap-start"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, 'in-progress')}
        >
          <div className="flex items-center justify-between mb-4 px-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary-container ai-glow"></div>
              <h3 className="font-sans text-label-sm text-on-surface uppercase tracking-wider">In Progress</h3>
              <span className="bg-surface-container-high text-on-surface-variant text-[10px] px-2 py-0.5 rounded-full">
                {inProgressTasks.length}
              </span>
            </div>
            <button className="text-on-surface-variant hover:text-on-surface cursor-pointer">
              <span className="material-symbols-outlined text-sm">more_horiz</span>
            </button>
          </div>

          <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-2 pb-10">
            {inProgressTasks.map((task) => (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => handleDragStart(e, task.id)}
                className="bg-[#1E1E1E] rounded-2xl p-[20px] border border-primary/30 border-t-2 border-t-primary-container hover:border-primary hover:translate-y-[-2px] transition-all cursor-grab group shadow-[0_4px_20px_-10px_rgba(0,209,255,0.15)] relative"
              >
                {/* Active Processing Indicator */}
                <div className="absolute -left-[1px] top-4 bottom-4 w-[2px] bg-primary-container rounded-r-full shadow-[0_0_8px_#00d1ff]"></div>
                
                <div className="flex justify-between items-start mb-3 pl-2">
                  <div className="flex gap-2">
                    <span className="bg-[#2A2A2A] text-on-surface-variant text-[10px] px-2 py-1 rounded-full font-sans flex items-center gap-1">
                      {task.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-error transition-all p-0.5 rounded cursor-pointer"
                      title="Delete Task"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                    <div className="flex items-center gap-1 text-primary text-xs font-mono">
                      <span className="material-symbols-outlined text-[14px] animate-spin">sync</span>
                      Training
                    </div>
                  </div>
                </div>

                <h4 className="text-sm font-medium text-on-surface mb-2 leading-relaxed pl-2">
                  {task.title}
                </h4>

                {/* Progress Bar */}
                <div className="w-[calc(100%-8px)] bg-[#121212] rounded-full h-1.5 mb-4 mt-2 overflow-hidden ml-2 border border-[#2A2A2A] flex justify-between">
                  <div 
                    className="bg-primary-container h-1.5 rounded-full shadow-[0_0_5px_#00d1ff] transition-all duration-500" 
                    style={{ width: `${task.progress}%` }}
                  ></div>
                </div>
                <div className="text-[10px] text-right text-primary-container font-mono pr-1 mb-2">
                  {task.progress}% Complete
                </div>

                <div className="flex items-center justify-between mt-auto pl-2">
                  {task.assigneeAvatar ? (
                    <img
                      className="w-6 h-6 rounded-full opacity-80"
                      alt="Assignee"
                      src={task.assigneeAvatar}
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-[#3c494e] flex items-center justify-center text-[10px] text-on-surface">AF</div>
                  )}
                  <div className="flex items-center gap-3 text-xs text-on-surface-variant">
                    <div className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">checklist</span>
                      {task.commentsCount > 0 ? `${task.commentsCount}/5` : '0/5'}
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {inProgressTasks.length === 0 && (
              <div className="text-center py-8 text-xs text-on-surface-variant border border-dashed border-[#2A2A2A] rounded-xl">
                No items In Progress
              </div>
            )}
          </div>
        </div>

        {/* Column: Done */}
        <div 
          className="flex flex-col w-[320px] shrink-0 snap-start"
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, 'done')}
        >
          <div className="flex items-center justify-between mb-4 px-1 opacity-60">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-tertiary-fixed-dim"></div>
              <h3 className="font-sans text-label-sm text-on-surface uppercase tracking-wider">Done</h3>
              <span className="bg-surface-container-high text-on-surface-variant text-[10px] px-2 py-0.5 rounded-full">
                {doneTasks.length}
              </span>
            </div>
            <button className="text-on-surface-variant hover:text-on-surface cursor-pointer">
              <span className="material-symbols-outlined text-sm">more_horiz</span>
            </button>
          </div>

          <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-2 pb-10 opacity-70">
            {doneTasks.map((task) => (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => handleDragStart(e, task.id)}
                className="bg-[#1E1E1E] rounded-2xl p-[20px] border border-[#2A2A2A] border-t-2 border-t-tertiary-fixed-dim transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex gap-2">
                    <span className="bg-[#2A2A2A] text-on-surface-variant text-[10px] px-2 py-1 rounded-full font-sans flex items-center gap-1 line-through">
                      {task.category}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-on-surface-variant opacity-0 group-hover:opacity-100 hover:text-error transition-all p-0.5 rounded cursor-pointer"
                      title="Delete Task"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </button>
                    <span className="material-symbols-outlined text-secondary text-sm">check_circle</span>
                  </div>
                </div>
                <h4 className="text-sm font-medium text-on-surface-variant mb-2 leading-relaxed line-through">
                  {task.title}
                </h4>
              </div>
            ))}

            {doneTasks.length === 0 && (
              <div className="text-center py-8 text-xs text-on-surface-variant border border-dashed border-[#2A2A2A] rounded-xl">
                No completed tasks
              </div>
            )}
          </div>
        </div>

        {/* Add Column Button triggers Modal */}
        <div className="flex flex-col w-[320px] shrink-0 snap-start pt-[34px]">
          <button 
            onClick={() => {
              setNewStatus('to-do');
              setIsModalOpen(true);
            }}
            className="w-full h-[120px] rounded-2xl border-2 border-dashed border-[#2A2A2A] flex flex-col items-center justify-center text-on-surface-variant hover:text-primary hover:border-primary/50 hover:bg-[#1E1E1E]/50 transition-all group cursor-pointer"
          >
            <span className="material-symbols-outlined mb-2 group-hover:scale-110 transition-transform">add</span>
            <span className="text-sm font-medium">Add Section</span>
          </button>
        </div>

      </div>

      {/* Fully Functional Task Creator Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/75 z-50 p-4">
          <div className="w-full max-w-md bg-[#252525] border border-[#2A2A2A] rounded-2xl p-6 shadow-2xl glass-overlay">
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-outline-variant/20">
              <h3 className="text-base font-semibold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">add_task</span>
                Create New Sprint Task
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-4">
              {/* Title input */}
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant uppercase mb-1.5">Task Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-[#121212] border border-[#2A2A2A] rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary-container"
                  placeholder="e.g. Deploy container configuration"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant uppercase mb-1.5">Description</label>
                <textarea
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  rows="2"
                  className="w-full bg-[#121212] border border-[#2A2A2A] rounded-lg px-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary-container resize-none"
                  placeholder="Summarize details of the pipeline task..."
                />
              </div>

              {/* Category, Priority, and Column selection */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant uppercase mb-1.5">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-[#121212] border border-[#2A2A2A] rounded-lg p-2 text-xs text-on-surface focus:outline-none focus:border-primary-container"
                  >
                    <option value="Backend">Backend</option>
                    <option value="UI/UX">UI/UX</option>
                    <option value="Data Prep">Data Prep</option>
                    <option value="Optimization">Optimization</option>
                    <option value="Marketing">Marketing</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant uppercase mb-1.5">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="w-full bg-[#121212] border border-[#2A2A2A] rounded-lg p-2 text-xs text-on-surface focus:outline-none focus:border-primary-container"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-on-surface-variant uppercase mb-1.5">Column</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full bg-[#121212] border border-[#2A2A2A] rounded-lg p-2 text-xs text-on-surface focus:outline-none focus:border-primary-container"
                  >
                    <option value="to-do">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-2 pt-3 border-t border-outline-variant/20 mt-5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="bg-transparent border border-[#2A2A2A] hover:bg-surface-container-high px-4 py-2 rounded-lg text-xs font-semibold text-on-surface-variant cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-primary-container text-[#121414] hover:bg-primary-container/80 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-all ai-glow"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </main>
  );
}
