import React from 'react';
import { Handle, Position, NodeProps } from 'reactflow';
import { AgentNode } from '@shared/schema';
import { getLevelColor, getLevelIcon } from '@/lib/agent-flow-utils';

interface CustomNodeData {
  label: string;
  level: number;
  flow?: string;
  phase?: string;
  workflow?: string;
  class?: string;
  category?: string;
  reasoning?: string;
  description?: string;
  role?: string;
  underlying_data?: string;
  impact?: string;
}

export function GroupNode({ data, selected }: NodeProps<CustomNodeData>) {
  const colorClass = getLevelColor(data.level);
  const iconClass = getLevelIcon(data.level, 'group');

  return (
    <div
      className={`
        px-4 py-3 rounded-xl shadow-lg text-white min-w-48 cursor-pointer
        transition-all duration-300 hover:scale-105 hover:shadow-xl
        bg-gradient-to-r ${colorClass}
        ${selected ? 'ring-2 ring-white/50' : ''}
      `}
      data-testid={`group-node-${data.label}`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="w-2 h-2 !bg-white/50 !border-white"
      />
      
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
          <i className={`fas ${iconClass} text-sm`} />
        </div>
        <div>
          <div className="font-semibold text-sm">{data.label}</div>
          <div className="text-xs text-white/80">
            Level {data.level}: {data.level === 0 ? 'Flow' : data.level === 1 ? 'Phase' : 'Workflow'}
          </div>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className="w-2 h-2 !bg-white/50 !border-white"
      />
    </div>
  );
}

export function CustomAgentNode({ data, selected }: NodeProps<CustomNodeData>) {
  return (
    <div
      className={`
        px-3 py-3 rounded-lg shadow-lg text-white w-40 cursor-pointer
        transition-all duration-300 hover:scale-105 hover:shadow-xl
        bg-gradient-to-r from-purple-500 to-purple-600
        ${selected ? 'ring-2 ring-white/50' : ''}
      `}
      data-testid={`agent-node-${data.label}`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="w-2 h-2 !bg-white/50 !border-white"
      />
      
      <div className="flex items-center space-x-2">
        <div className="w-5 h-5 bg-white/20 rounded flex items-center justify-center">
          <i className="fas fa-robot text-xs" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-xs truncate" title={data.label}>
            {data.label}
          </div>
          <div className="text-xs text-white/80">Agent</div>
        </div>
      </div>
    </div>
  );
}

export const nodeTypes = {
  group: GroupNode,
  agent: CustomAgentNode,
};
