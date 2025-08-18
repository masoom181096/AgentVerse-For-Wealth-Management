import React, { useCallback, useRef, useEffect } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  ReactFlowProvider,
  NodeChange,
  EdgeChange,
  Connection,
} from 'reactflow';
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { nodeTypes } from './custom-nodes';
import { AgentNode } from '@shared/schema';
import 'reactflow/dist/style.css';

interface GraphCanvasProps {
  nodes: Node[];
  edges: Edge[];
  selectedNodeId: string | null;
  onNodeSelect: (nodeId: string | null) => void;
  isLoading: boolean;
  filterChangeKey?: any; // Key to trigger recentering when filters change
}

function GraphCanvasInner({
  nodes,
  edges,
  selectedNodeId,
  onNodeSelect,
  isLoading,
}: GraphCanvasProps) {
  const reactFlowInstance = useReactFlow();
  const containerRef = useRef<HTMLDivElement>(null);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      // Handle node selection changes - always select when clicked
      changes.forEach((change) => {
        if (change.type === 'select' && change.selected !== undefined) {
          // Only select, never deselect through node changes
          if (change.selected) {
            onNodeSelect(change.id);
          }
        }
      });
    },
    [onNodeSelect]
  );

  const onEdgesChange = useCallback((changes: EdgeChange[]) => {
    // Handle edge changes if needed
  }, []);

  const onConnect = useCallback(
    (params: Connection) => {
      // Handle connection creation if needed
    },
    []
  );

  const onNodeClick = useCallback(
    (event: React.MouseEvent, node: Node) => {
      event.preventDefault();
      event.stopPropagation();
      // Always select the clicked node immediately, allowing immediate switching between agents
      console.log('Node clicked:', node.id);
      onNodeSelect(node.id);
    },
    [onNodeSelect]
  );

  const onPaneClick = useCallback(() => {
    onNodeSelect(null);
  }, [onNodeSelect]);

  const handleFitView = useCallback(() => {
    reactFlowInstance.fitView({ padding: 0.1, duration: 500, minZoom: 0.1, maxZoom: 1.5 });
  }, [reactFlowInstance]);

  const handleZoomIn = useCallback(() => {
    reactFlowInstance.zoomIn({ duration: 200 });
  }, [reactFlowInstance]);

  const handleZoomOut = useCallback(() => {
    reactFlowInstance.zoomOut({ duration: 200 });
  }, [reactFlowInstance]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        handleFitView();
      } else if (e.key === 'Escape') {
        onNodeSelect(null);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleFitView, onNodeSelect]);

  // Auto-recenter and set readable zoom when nodes change (filtering)
  useEffect(() => {
    if (nodes.length > 0 && reactFlowInstance) {
      // Use a timeout to ensure nodes are rendered before fitting
      const timer = setTimeout(() => {
        reactFlowInstance.fitView({ 
          padding: 0.15, 
          duration: 600,
          minZoom: 0.1,
          maxZoom: 1.0 
        });
        
        // Set readable zoom level (65%) for optimal text readability
        setTimeout(() => {
          reactFlowInstance.zoomTo(0.65, { duration: 400 });
        }, 200);
      }, 200);
      
      return () => clearTimeout(timer);
    }
  }, [nodes, reactFlowInstance]);

  // Update node selection state
  const nodesWithSelection = nodes.map(node => ({
    ...node,
    selected: node.id === selectedNodeId,
  }));

  return (
    <div
      ref={containerRef}
      className="flex-1 relative bg-gray-50 dark:bg-gray-900"
      style={{
        background: `
          radial-gradient(circle at 25px 25px, rgba(99, 102, 241, 0.1) 2px, transparent 2px),
          radial-gradient(circle at 75px 75px, rgba(99, 102, 241, 0.1) 2px, transparent 2px)
        `,
        backgroundSize: '100px 100px',
      }}
    >
      <div id="graph-container" className="w-full h-full" data-testid="graph-container">
        <ReactFlow
          nodes={nodesWithSelection}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          onPaneClick={onPaneClick}
          nodeTypes={nodeTypes}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={true}
          selectNodesOnDrag={false}
          defaultViewport={{ x: 0, y: 0, zoom: 0.75 }}
          minZoom={0.05}
          maxZoom={2}
          attributionPosition="bottom-left"
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={'dots' as any}
            gap={20}
            size={1}
            color="#e5e7eb"
            className="dark:!bg-gray-900"
          />
          <Controls
            position="top-left"
            showFitView={false}
            showZoom={false}
            showInteractive={false}
            className="hidden"
          />
          <MiniMap
            position="top-right"
            className="!bg-white dark:!bg-gray-800 !border-gray-300 dark:!border-gray-600"
            maskColor="rgba(0, 0, 0, 0.1)"
            nodeColor={(node) => {
              if (node.type === 'agent') return '#8b5cf6';
              switch (node.data?.level) {
                case 0: return '#3b82f6';
                case 1: return '#10b981';
                case 2: return '#f59e0b';
                default: return '#8b5cf6';
              }
            }}
          />
        </ReactFlow>
      </div>

      {/* Custom Controls */}
      <div className="absolute top-4 left-4 z-10 flex flex-col space-y-2">
        <Button
          variant="outline"
          size="icon"
          onClick={handleFitView}
          className="w-10 h-10 bg-white dark:bg-gray-800 shadow-md hover:shadow-lg"
          data-testid="fit-view-button"
        >
          <Maximize2 className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={handleZoomIn}
          className="w-10 h-10 bg-white dark:bg-gray-800 shadow-md hover:shadow-lg"
          data-testid="zoom-in-button"
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          onClick={handleZoomOut}
          className="w-10 h-10 bg-white dark:bg-gray-800 shadow-md hover:shadow-lg"
          data-testid="zoom-out-button"
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-gray-50/80 dark:bg-gray-900/80 backdrop-blur-sm z-20 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Updating layout...</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function GraphCanvas(props: GraphCanvasProps) {
  return (
    <ReactFlowProvider>
      <GraphCanvasInner {...props} />
    </ReactFlowProvider>
  );
}
