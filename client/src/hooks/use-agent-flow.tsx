import { useState, useEffect, useMemo, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AgentNode, AgentGraph } from '@shared/schema';
import { FlowFilters, filterNodes, getUniqueValues, getFilteredOptions, transformToReactFlow } from '@/lib/agent-flow-utils';
import { getLayoutedElements } from '@/lib/layout-utils';
import { useToast } from '@/hooks/use-toast';

export function useAgentFlow() {
  const { toast } = useToast();
  const [filters, setFilters] = useState<FlowFilters>({
    flows: [],
    phases: [],
    workflows: [],
    searchTerm: '',
  });
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Fetch agent data
  const { data: agentData, isLoading, error } = useQuery<AgentGraph>({
    queryKey: ['/api/agents'],
    retry: false,
  });

  // Use sample data as fallback
  const [fallbackData, setFallbackData] = useState<AgentNode[]>([]);
  
  useEffect(() => {
    if (error) {
      // Load agents graph data as fallback
      fetch('/attached_assets/agents_graph_1755522437659.json')
        .then(response => response.json())
        .then((data) => {
          if (data?.nodes) {
            setFallbackData(data.nodes);
            toast({
              title: "Using Fallback Data",
              description: "Unable to load from API, showing agents graph data.",
            });
          }
        })
        .catch(() => {
          toast({
            title: "Error",
            description: "Failed to load agent data.",
            variant: "destructive",
          });
        });
    }
  }, [error, toast]);

  const nodes = useMemo(() => {
    return agentData?.nodes || fallbackData;
  }, [agentData, fallbackData]);

  // Filter nodes based on current filters
  const filteredNodes = useMemo(() => {
    return filterNodes(nodes, filters);
  }, [nodes, filters]);

  // Generate unique key for forcing complete graph recreation
  const graphKey = useMemo(() => {
    return `${filters.flows.join(',')}-${filters.phases.join(',')}-${filters.workflows.join(',')}-${filters.searchTerm}`;
  }, [filters]);

  // Transform to React Flow format and apply layout - recalculate on every filter change
  const { nodes: reactFlowNodes, edges: reactFlowEdges } = useMemo(() => {
    const transformed = transformToReactFlow(filteredNodes);
    // Force fresh layout calculation by including filter state in dependency
    return getLayoutedElements(transformed.nodes, transformed.edges);
  }, [filteredNodes, filters]);

  // Get cross-filtered options based on current filter state
  const filterOptions = useMemo(() => {
    return getFilteredOptions(nodes, filters);
  }, [nodes, filters]);

  // Selected node data
  const selectedNode = useMemo(() => {
    return selectedNodeId ? nodes.find(node => node.id === selectedNodeId) : null;
  }, [nodes, selectedNodeId]);

  // Handle URL hash changes for deep linking
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#node=')) {
        const nodeId = hash.substring(6);
        setSelectedNodeId(nodeId);
      } else {
        setSelectedNodeId(null);
      }
    };

    handleHashChange(); // Handle initial hash
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const updateFilters = (newFilters: Partial<FlowFilters>) => {
    setFilters(prev => {
      const updated = { ...prev, ...newFilters };
      
      // Cross-filter validation: clear dependent filters when parent changes
      if (newFilters.flows !== undefined) {
        // If flows changed, validate phases and workflows
        const availableOptions = getFilteredOptions(nodes, { ...updated, phases: [], workflows: [] });
        
        updated.phases = updated.phases.filter(phase => 
          availableOptions.phases.includes(phase)
        );
        updated.workflows = updated.workflows.filter(workflow => 
          availableOptions.workflows.includes(workflow)
        );
      }
      
      if (newFilters.phases !== undefined) {
        // If phases changed, validate workflows
        const availableOptions = getFilteredOptions(nodes, { ...updated, workflows: [] });
        
        updated.workflows = updated.workflows.filter(workflow => 
          availableOptions.workflows.includes(workflow)
        );
      }
      
      return updated;
    });
  };

  const clearFilters = () => {
    setFilters({
      flows: [],
      phases: [],
      workflows: [],
      searchTerm: '',
    });
  };

  const selectNode = useCallback((nodeId: string | null) => {
    setSelectedNodeId(nodeId);
    // Update URL hash without triggering navigation events
    if (nodeId) {
      history.replaceState(null, '', `#node=${nodeId}`);
    } else {
      history.replaceState(null, '', window.location.pathname);
    }
  }, []);

  const stats = useMemo(() => {
    const agentCount = filteredNodes.filter(node => node.type === 'agent').length;
    const groupCount = filteredNodes.filter(node => node.type === 'group').length;
    
    return {
      totalNodes: filteredNodes.length,
      agentCount,
      groupCount,
    };
  }, [filteredNodes]);

  return {
    // Data
    nodes: filteredNodes,
    reactFlowNodes,
    reactFlowEdges,
    selectedNode,
    stats,
    filterOptions,
    graphKey,
    
    // State
    filters,
    selectedNodeId,
    sidebarOpen,
    isLoading,
    error,
    
    // Actions
    updateFilters,
    clearFilters,
    selectNode,
    setSidebarOpen,
  };
}
