import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Node } from '@/graph/types';
import { getLayoutedElements } from '@/lib/layout-utils';

// Transform nodes from graph data format to React Flow format
function transformToReactFlow(nodes: Node[]) {
  const flowNodes = nodes.map(node => ({
    id: node.id,
    type: node.type === 'agent' ? 'agent' : 'group',
    position: { x: 0, y: 0 },
    data: {
      ...node.data,
      label: node.label,
      level: node.level,
    },
  }));

  // Create edges based on hierarchy
  const edges: { id: string; source: string; target: string }[] = [];
  nodes.forEach(node => {
    if (node.level > 0) {
      // Find parent based on hierarchy
      let parentId = '';
      if (node.level === 1) {
        // Phase -> Flow
        parentId = `flow::${node.data.flow}`;
      } else if (node.level === 2) {
        // Workflow -> Phase
        parentId = `phase::${node.data.flow}::${node.data.phase}`;
      } else if (node.level === 3) {
        // Agent -> Workflow
        parentId = `workflow::${node.data.flow}::${node.data.phase}::${node.data.workflow}`;
      }
      
      if (parentId && nodes.some(n => n.id === parentId)) {
        edges.push({
          id: `${parentId}-${node.id}`,
          source: parentId,
          target: node.id,
        });
      }
    }
  });

  return { nodes: flowNodes, edges };
}

export function useAgentFlow() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  
  const {
    graphData,
    filteredGraphData,
    filters,
    options,
    selectedNodeId,
    setFilters,
    clearAllFilters,
    setSelectedNodeId
  } = useAppStore();

  // Transform to React Flow format and apply layout
  const { nodes: reactFlowNodes, edges: reactFlowEdges } = useMemo(() => {
    if (!filteredGraphData?.nodes) return { nodes: [], edges: [] };
    
    const transformed = transformToReactFlow(filteredGraphData.nodes);
    return getLayoutedElements(transformed.nodes, transformed.edges);
  }, [filteredGraphData]);

  // Generate unique key for forcing complete graph recreation
  const graphKey = useMemo(() => {
    return `${filters.flows.join(',')}-${filters.phases.join(',')}-${filters.workflows.join(',')}-${Date.now()}`;
  }, [filters]);

  // Selected node data
  const selectedNode = useMemo(() => {
    if (!selectedNodeId || !graphData?.nodes) return null;
    return graphData.nodes.find(node => node.id === selectedNodeId) || null;
  }, [graphData, selectedNodeId]);

  // Handle URL hash changes for deep linking
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#node=')) {
        const nodeId = hash.substring(6);
        setSelectedNodeId(nodeId);
      } else {
        setSelectedNodeId(undefined);
      }
    };

    handleHashChange(); // Handle initial hash
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [setSelectedNodeId]);

  const selectNode = useCallback((nodeId: string | null) => {
    setSelectedNodeId(nodeId || undefined);
    // Update URL hash without triggering navigation events
    if (nodeId) {
      history.replaceState(null, '', `#node=${nodeId}`);
    } else {
      history.replaceState(null, '', window.location.pathname);
    }
  }, [setSelectedNodeId]);

  const stats = useMemo(() => {
    const nodes = filteredGraphData?.nodes || [];
    const agentCount = nodes.filter(node => node.type === 'agent').length;
    const groupCount = nodes.filter(node => node.type === 'group').length;
    
    return {
      totalNodes: nodes.length,
      agentCount,
      groupCount,
    };
  }, [filteredGraphData]);

  return {
    // Data
    nodes: filteredGraphData?.nodes || [],
    reactFlowNodes,
    reactFlowEdges,
    selectedNode,
    stats,
    filterOptions: options,
    graphKey,
    
    // State
    filters,
    selectedNodeId,
    sidebarOpen,
    isLoading: !graphData,
    error: null,
    
    // Actions
    updateFilters: setFilters,
    clearFilters: clearAllFilters,
    selectNode,
    setSidebarOpen,
  };
}