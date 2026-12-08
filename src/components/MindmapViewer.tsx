import React, { useState } from 'react';
import { MindmapNode } from '../types';
import { ChevronRight, ChevronDown, Network, ZoomIn, ZoomOut } from 'lucide-react';

interface MindmapViewerProps {
  data?: MindmapNode;
  rootNode?: MindmapNode;
  title?: string;
}

export const MindmapViewer: React.FC<MindmapViewerProps> = ({ data, rootNode, title }) => {
  const [collapsedNodes, setCollapsedNodes] = useState<Record<string, boolean>>({});
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const effectiveRoot = data ?? rootNode;

  const toggleCollapse = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsedNodes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderNode = (node: MindmapNode | undefined, depth = 0): React.ReactNode => {
    if (!node) return null;
    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    const isCollapsed = Boolean(collapsedNodes[node.id]);

    return (
      <div
        key={node.id}
        className="relative flex flex-col items-start my-1.5 pl-4 border-l border-emerald-500/20"
      >
        <div
          onClick={(e) => hasChildren && toggleCollapse(node.id, e)}
          className={`group flex items-center gap-2 px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
            depth === 0
              ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200 font-semibold shadow-sm shadow-emerald-500/10 text-sm sm:text-base'
              : depth === 1
              ? 'bg-[#0B2824]/90 border-[#00D2B4]/30 text-emerald-300 font-medium text-xs sm:text-sm hover:border-[#00D2B4]/60'
              : 'bg-[#081f1c]/80 border-[#0C2D29] text-[#C6D1CE] text-xs hover:border-emerald-500/30'
          }`}
        >
          {hasChildren ? (
            <button
              type="button"
              className="p-0.5 rounded text-emerald-400 hover:bg-emerald-500/20 transition-colors"
              aria-label={isCollapsed ? 'Expand node' : 'Collapse node'}
            >
              {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
            </button>
          ) : (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/60" />
          )}

          <span className="select-none tracking-tight">{node.label}</span>

          {node.description && (
            <span className="hidden sm:inline-block text-[10px] text-[#C6D1CE]/60 font-mono pl-1 border-l border-white/10">
              {node.description}
            </span>
          )}

          {hasChildren && isCollapsed && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
              +{node.children?.length}
            </span>
          )}
        </div>

        {hasChildren && !isCollapsed && (
          <div className="flex flex-col w-full mt-1">
            {node.children?.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full rounded-xl border border-[#0C2D29] bg-[#071917] overflow-hidden">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#0B2824]/80 border-b border-[#0C2D29]">
        <div className="flex items-center gap-2 min-w-0">
          <Network size={16} className="text-[#00D2B4] shrink-0" />
          <span className="text-xs font-semibold text-emerald-300 font-mono uppercase tracking-wider truncate">
            {title || 'Interactive Concept Mindmap'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.max(0.8, +(z - 0.1).toFixed(1)))}
            className="p-1 rounded bg-[#071917] text-[#C6D1CE] hover:text-white border border-[#0C2D29]"
            title="Zoom Out"
          >
            <ZoomOut size={13} />
          </button>
          <span className="text-[11px] font-mono text-[#C6D1CE]/70 min-w-[3rem] text-center">
            {Math.round(zoomLevel * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.min(1.4, +(z + 0.1).toFixed(1)))}
            className="p-1 rounded bg-[#071917] text-[#C6D1CE] hover:text-white border border-[#0C2D29]"
            title="Zoom In"
          >
            <ZoomIn size={13} />
          </button>
        </div>
      </div>

      {/* Mindmap Tree Display Area */}
      <div
        className="p-4 sm:p-6 overflow-x-auto overflow-y-auto max-h-[420px] transition-transform origin-top-left"
        style={{ transform: `scale(${zoomLevel})` }}
      >
        {effectiveRoot ? (
          renderNode(effectiveRoot, 0)
        ) : (
          <div className="text-xs font-mono text-[#C6D1CE]/60 py-4 text-center">
            No mindmap nodes available.
          </div>
        )}
      </div>

      <div className="px-4 py-2 bg-[#051311] border-t border-[#0C2D29] text-[11px] font-mono text-[#C6D1CE]/65">
        Click any branch node to expand or collapse subtopics.
      </div>
    </div>
  );
};
