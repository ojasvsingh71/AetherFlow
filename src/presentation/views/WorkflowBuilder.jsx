import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useStore } from '../state/store';

const NODE_WIDTH = 240;
const NODE_HEIGHT = 120; // approximate rendered height for port midpoints

export default function WorkflowBuilder() {
  const {
    workflowNodes,
    workflowConnections,
    updateWorkflowNode,
    deleteWorkflowNode,
    addWorkflowNode,
    addWorkflowConnection,
    deleteWorkflowConnection,
  } = useStore();

  const containerRef = useRef(null);

  // ── View transform ──
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // ── Canvas panning ──
  const isPanning = useRef(false);
  const panOrigin = useRef({ x: 0, y: 0 });
  const panStart = useRef({ x: 0, y: 0 });

  // ── Node dragging ──
  const draggingId = useRef(null);
  const dragNodeOrigin = useRef({ x: 0, y: 0 }); // node position when drag started
  const dragMouseOrigin = useRef({ x: 0, y: 0 }); // mouse canvas-coord when drag started

  // ── Wire drawing ──
  const [drawing, setDrawing] = useState(null); // { fromId, x1, y1 }
  const [wireEnd, setWireEnd] = useState({ x: 0, y: 0 });

  // ── Library search ──
  const [libQuery, setLibQuery] = useState('');

  // Convert screen coordinates → canvas coordinates
  const toCanvas = useCallback(
    (screenX, screenY) => {
      const rect = containerRef.current.getBoundingClientRect();
      return {
        x: (screenX - rect.left - pan.x) / zoom,
        y: (screenY - rect.top - pan.y) / zoom,
      };
    },
    [pan, zoom]
  );

  // ── Pointer down on canvas background → start pan ──
  const onCanvasPointerDown = (e) => {
    if (e.target.closest('.node-card') || e.target.closest('.port') || e.target.closest('button')) return;
    isPanning.current = true;
    panOrigin.current = { x: pan.x, y: pan.y };
    panStart.current = { x: e.clientX, y: e.clientY };
    containerRef.current.setPointerCapture(e.pointerId);
  };

  // ── Pointer down on node → start drag ──
  const onNodePointerDown = (e, node) => {
    e.stopPropagation();
    if (e.target.closest('.port') || e.target.closest('button')) return;
    draggingId.current = node.id;
    dragNodeOrigin.current = { ...node.position };
    dragMouseOrigin.current = toCanvas(e.clientX, e.clientY);
    containerRef.current.setPointerCapture(e.pointerId);
  };

  // ── Unified pointer move ──
  const onPointerMove = (e) => {
    if (isPanning.current) {
      const dx = e.clientX - panStart.current.x;
      const dy = e.clientY - panStart.current.y;
      setPan({ x: panOrigin.current.x + dx, y: panOrigin.current.y + dy });
      return;
    }

    if (draggingId.current) {
      const cur = toCanvas(e.clientX, e.clientY);
      let nx = dragNodeOrigin.current.x + (cur.x - dragMouseOrigin.current.x);
      let ny = dragNodeOrigin.current.y + (cur.y - dragMouseOrigin.current.y);
      // snap to 8 px grid
      nx = Math.round(nx / 8) * 8;
      ny = Math.round(ny / 8) * 8;
      updateWorkflowNode(draggingId.current, { position: { x: nx, y: ny } });
      return;
    }

    if (drawing) {
      const { x, y } = toCanvas(e.clientX, e.clientY);
      setWireEnd({ x, y });
    }
  };

  const onPointerUp = () => {
    isPanning.current = false;
    draggingId.current = null;
  };

  // Cancel wire on Escape
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setDrawing(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // ── Port clicks ──
  const onOutputPort = (e, node) => {
    e.stopPropagation();
    const x1 = node.position.x + NODE_WIDTH;
    const y1 = node.position.y + NODE_HEIGHT / 2;
    setDrawing({ fromId: node.id, x1, y1 });
    setWireEnd({ x: x1, y: y1 });
  };

  const onInputPort = (e, node) => {
    e.stopPropagation();
    if (!drawing) return;
    if (drawing.fromId !== node.id) {
      addWorkflowConnection(drawing.fromId, node.id);
    }
    setDrawing(null);
  };

  // Bezier helper
  const bezier = (fromNode, toNode) => {
    const x1 = fromNode.position.x + NODE_WIDTH;
    const y1 = fromNode.position.y + NODE_HEIGHT / 2;
    const x2 = toNode.position.x;
    const y2 = toNode.position.y + NODE_HEIGHT / 2;
    const cp = Math.max(80, Math.abs(x2 - x1) / 2);
    return `M ${x1} ${y1} C ${x1 + cp} ${y1}, ${x2 - cp} ${y2}, ${x2} ${y2}`;
  };

  // Zoom controls
  const zoomIn  = () => setZoom((z) => Math.min(2, +(z + 0.1).toFixed(1)));
  const zoomOut = () => setZoom((z) => Math.max(0.3, +(z - 0.1).toFixed(1)));
  const resetView = () => { setZoom(1); setPan({ x: 0, y: 0 }); };

  // Library blocks
  const ALL_BLOCKS = [
    { type: 'trigger', icon: 'schedule',           title: 'Schedule',          desc: 'Run at specific times'         },
    { type: 'trigger', icon: 'webhook',             title: 'Webhook',           desc: 'Catch incoming HTTP'            },
    { type: 'trigger', icon: 'mail',                title: 'Email Trigger',     desc: 'Watch inbox for new messages'   },
    { type: 'action',  icon: 'auto_awesome',        title: 'Summarize',         desc: 'AI text summarization'          },
    { type: 'action',  icon: 'translate',           title: 'Translate',         desc: 'Multi-language AI translation'  },
    { type: 'action',  icon: 'sentiment_satisfied', title: 'Sentiment',         desc: 'Gauge emotional tone'           },
    { type: 'action',  icon: 'edit_note',           title: 'Draft Text',        desc: 'Generate AI written content'    },
    { type: 'output',  icon: 'view_kanban',         title: 'Add to Kanban',     desc: 'Send card to Sprint board'      },
    { type: 'output',  icon: 'notifications',       title: 'Slack Notify',      desc: 'Post message to Slack channel'  },
    { type: 'output',  icon: 'mail_outline',        title: 'Send Email',        desc: 'Dispatch composed email'        },
  ];

  const filtered = ALL_BLOCKS.filter((b) =>
    b.title.toLowerCase().includes(libQuery.toLowerCase()) ||
    b.desc.toLowerCase().includes(libQuery.toLowerCase())
  );
  const triggers = filtered.filter((b) => b.type === 'trigger');
  const actions  = filtered.filter((b) => b.type === 'action');
  const outputs  = filtered.filter((b) => b.type === 'output');

  const addBlock = (item) => {
    // Place near visible centre of canvas
    const cx = Math.round((400 - pan.x) / zoom / 8) * 8;
    const cy = Math.round((200 - pan.y) / zoom / 8) * 8;
    addWorkflowNode({
      type:       item.type,
      name:       item.title,
      details:    item.desc,
      subDetails: item.type === 'trigger' ? 'Trigger' : item.type === 'action' ? 'AI Action' : 'Output',
      position:   { x: Math.max(40, cx), y: Math.max(40, cy) },
    });
  };

  const nodeIcon = (type, name) => {
    if (type === 'trigger') {
      if (name.toLowerCase().includes('mail') || name.toLowerCase().includes('email')) return 'mail';
      if (name.toLowerCase().includes('web'))  return 'webhook';
      return 'schedule';
    }
    if (type === 'output') {
      if (name.toLowerCase().includes('kanban')) return 'view_kanban';
      if (name.toLowerCase().includes('slack'))  return 'notifications';
      return 'mail_outline';
    }
    // action
    if (name.toLowerCase().includes('summar')) return 'auto_awesome';
    if (name.toLowerCase().includes('trans'))  return 'translate';
    if (name.toLowerCase().includes('senti'))  return 'sentiment_satisfied';
    return 'edit_note';
  };

  const LibCategory = ({ label, items, isAi }) => (
    items.length === 0 ? null : (
      <div>
        <h4
          className={`uppercase tracking-wider text-[10px] mb-3 flex items-center gap-1 ${
            isAi ? 'text-primary-container' : 'text-on-surface-variant'
          }`}
        >
          {isAi && <span className="material-symbols-outlined text-[12px]">auto_awesome</span>}
          {label}
        </h4>
        <div className="space-y-2">
          {items.map((item, i) => (
            <div
              key={`${item.type}-${item.title}-${i}`}
              onClick={() => addBlock(item)}
              className={`bg-[#121212] border border-[#2A2A2A] rounded-lg p-3 flex items-start gap-3 cursor-pointer transition-colors relative overflow-hidden group ${
                isAi ? 'hover:border-primary-container' : 'hover:border-outline'
              }`}
            >
              {isAi && (
                <div className="absolute inset-0 bg-primary-container/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              )}
              <div
                className={`p-1.5 rounded mt-0.5 relative z-10 ${
                  isAi
                    ? 'bg-primary-container/10 text-primary-container'
                    : 'bg-surface-container text-outline group-hover:text-primary transition-colors'
                }`}
              >
                <span className="material-symbols-outlined text-sm">{item.icon}</span>
              </div>
              <div className="relative z-10">
                <div className="text-sm font-medium text-on-background">{item.title}</div>
                <div className="text-xs text-on-surface-variant">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  );

  return (
    <main className="flex-1 flex relative select-none overflow-hidden">

      {/* ────────────────── Canvas ────────────────── */}
      <div
        ref={containerRef}
        className="flex-1 relative overflow-hidden h-full cursor-grab active:cursor-grabbing touch-none"
        onPointerDown={onCanvasPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        /* cancel wire if user clicks blank canvas */
        onClick={() => drawing && setDrawing(null)}
      >
        {/* Transformed inner canvas */}
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
            width: 4000,
            height: 3000,
            position: 'absolute',
          }}
          className="dot-matrix"
        >
          {/* ── SVG wires ── */}
          <svg
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none', zIndex: 0 }}
          >
            {/* Established connections */}
            {workflowConnections.map((conn, idx) => {
              const from = workflowNodes.find((n) => n.id === conn.from);
              const to   = workflowNodes.find((n) => n.id === conn.to);
              if (!from || !to) return null;
              const d = bezier(from, to);
              return (
                <g key={`${conn.from}->${conn.to}-${idx}`} style={{ pointerEvents: 'auto', cursor: 'pointer' }}>
                  {/* Wide invisible hit area */}
                  <path
                    d={d}
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.01)"
                    strokeWidth={14}
                    style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      deleteWorkflowConnection(conn.from, conn.to);
                    }}
                    title="Double-click to remove"
                  />
                  <path
                    d={d}
                    fill="none"
                    stroke={conn.active ? '#00d1ff' : '#3c494e'}
                    strokeWidth={2.5}
                    className={conn.active ? 'node-connection-glow' : ''}
                    style={{ pointerEvents: 'none' }}
                  />
                </g>
              );
            })}

            {/* Live preview wire */}
            {drawing && (
              <path
                d={`M ${drawing.x1} ${drawing.y1} C ${drawing.x1 + 100} ${drawing.y1}, ${wireEnd.x - 100} ${wireEnd.y}, ${wireEnd.x} ${wireEnd.y}`}
                fill="none"
                stroke="#00d1ff"
                strokeWidth={2}
                strokeDasharray="6 3"
                opacity={0.8}
              />
            )}
          </svg>

          {/* ── Nodes ── */}
          {workflowNodes.map((node) => {
            const isAction  = node.type === 'action';
            const isTrigger = node.type === 'trigger';
            const topColour = isAction ? '#00d1ff' : isTrigger ? '#859399' : '#dfdcdb';

            return (
              <div
                key={node.id}
                className="node-card absolute bg-[#1E1E1E] rounded-xl p-4 shadow-xl border border-[#2A2A2A] cursor-move"
                style={{
                  left: node.position.x,
                  top:  node.position.y,
                  width: NODE_WIDTH,
                  borderTop: `3px solid ${topColour}`,
                  boxShadow: isAction ? '0 0 18px rgba(0,209,255,0.18)' : undefined,
                  zIndex: 10,
                }}
                onPointerDown={(e) => onNodePointerDown(e, node)}
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div
                      className={`p-1.5 rounded-md ${
                        isAction
                          ? 'bg-primary-container/20 text-primary-container'
                          : 'bg-surface-container-high text-outline'
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">
                        {nodeIcon(node.type, node.name)}
                      </span>
                    </div>
                    <span
                      className={`uppercase tracking-wider text-[10px] font-semibold ${
                        isAction ? 'text-primary-container' : 'text-on-surface-variant'
                      }`}
                    >
                      {node.subDetails}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {isAction && (
                      <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-primary-container opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-primary-container" />
                      </span>
                    )}
                    <button
                      className="text-on-surface-variant hover:text-error transition-colors cursor-pointer p-0.5 rounded"
                      title="Delete node"
                      onClick={(e) => { e.stopPropagation(); deleteWorkflowNode(node.id); }}
                    >
                      <span className="material-symbols-outlined text-sm">close</span>
                    </button>
                  </div>
                </div>

                {/* Body */}
                <div className="text-sm font-medium text-on-surface">{node.name}</div>
                <div className="text-xs text-on-surface-variant mt-1">{node.details}</div>

                {/* Optional model badge */}
                {isAction && (
                  <div className="mt-3 bg-[#121212] border border-[#2A2A2A] rounded-md px-2 py-1">
                    <span className="text-xs text-on-surface-variant font-mono">Model: Gemini Pro</span>
                  </div>
                )}

                {/* Input port (left) */}
                {node.type !== 'trigger' && (
                  <div
                    className={`port absolute -left-[9px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 cursor-crosshair hover:scale-125 transition-transform z-20 ${
                      drawing
                        ? 'border-primary-container bg-primary-container/20 shadow-[0_0_8px_#00d1ff] scale-110'
                        : 'bg-[#1E1E1E] border-[#3c494e]'
                    }`}
                    title="Connect here"
                    onClick={(e) => onInputPort(e, node)}
                  />
                )}

                {/* Output port (right) */}
                {node.type !== 'output' && (
                  <div
                    className={`port absolute -right-[9px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 cursor-crosshair hover:scale-125 transition-transform z-20 ${
                      drawing?.fromId === node.id
                        ? 'border-primary-container bg-primary-container/20 shadow-[0_0_8px_#00d1ff] scale-110'
                        : 'bg-[#1E1E1E] border-[#3c494e]'
                    }`}
                    title="Drag to connect"
                    onClick={(e) => onOutputPort(e, node)}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* ── Zoom HUD ── */}
        <div className="absolute bottom-6 right-6 flex bg-[#1E1E1E] border border-[#2A2A2A] rounded-lg shadow-lg z-20">
          <button onClick={zoomOut} title="Zoom out"
            className="p-2.5 text-on-surface-variant hover:text-primary border-r border-[#2A2A2A] cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">remove</span>
          </button>
          <button onClick={resetView} title="Reset view"
            className="px-4 py-2 text-xs font-mono text-on-surface hover:text-primary cursor-pointer"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button onClick={zoomIn} title="Zoom in"
            className="p-2.5 text-on-surface-variant hover:text-primary border-l border-[#2A2A2A] cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">add</span>
          </button>
        </div>

        {/* Wire-drawing tip */}
        {drawing && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-[#1E1E1E]/80 border border-primary-container/40 text-primary-container text-xs px-4 py-1.5 rounded-full backdrop-blur ai-glow z-30 pointer-events-none">
            Click an input port to connect — press Esc to cancel
          </div>
        )}
      </div>

      {/* ────────────────── AI Blocks Library ────────────────── */}
      <div className="w-80 bg-[#1E1E1E] border-l border-[#2A2A2A] flex flex-col z-30 shadow-[-5px_0_15px_rgba(0,0,0,0.2)]">
        <div className="p-4 border-b border-[#2A2A2A]">
          <h3 className="text-on-surface text-base font-semibold">AI Blocks Library</h3>
          <p className="text-xs text-on-surface-variant mt-0.5">Click a block to add it to the canvas</p>
          <div className="mt-3 relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">search</span>
            <input
              type="text"
              value={libQuery}
              onChange={(e) => setLibQuery(e.target.value)}
              className="w-full bg-[#121212] border border-[#2A2A2A] rounded-lg pl-9 pr-3 py-2 text-sm text-on-surface focus:outline-none focus:border-primary-container transition-all placeholder:text-on-surface-variant/50"
              placeholder="Search blocks…"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <LibCategory label="Triggers"      items={triggers} isAi={false} />
          <LibCategory label="AI Operations" items={actions}  isAi={true}  />
          <LibCategory label="Outputs"       items={outputs}  isAi={false} />
          {filtered.length === 0 && (
            <p className="text-xs text-on-surface-variant text-center py-6">No blocks match "{libQuery}"</p>
          )}
        </div>
      </div>
    </main>
  );
}
