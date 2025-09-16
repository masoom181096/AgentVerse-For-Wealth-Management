import type { GraphData, Node, Filters, FilterOptions } from './types';

/**
 * Collapses graph data to ensure it has exactly 4 levels (0-3)
 */
export function collapseTo4Levels(graphData: GraphData): GraphData {
  // The data should already be structured with levels 0-3
  // This function ensures proper level normalization
  const nodes = graphData.nodes.map(node => ({
    ...node,
    level: Math.min(Math.max(node.level, 0), 3) as 0 | 1 | 2 | 3
  }));

  return {
    ...graphData,
    nodes
  };
}

/**
 * Filters graph data based on selected filters
 */
export function subgraphByFilters(graphData: GraphData, filters: Filters): GraphData {
  if (!graphData?.nodes) return { nodes: [] };

  // If no filters applied, return all data
  const hasFilters = filters.flows.length > 0 || filters.phases.length > 0 || filters.workflows.length > 0;
  if (!hasFilters) {
    return graphData;
  }

  // Create a set of all valid nodes based on filters
  const validNodeIds = new Set<string>();
  
  // Helper function to check if a node matches filters
  const nodeMatchesFilters = (node: Node): boolean => {
    const { data } = node;
    
    // Check flow filter
    if (filters.flows.length > 0 && data.flow && !filters.flows.includes(data.flow)) {
      return false;
    }
    
    // Check phase filter
    if (filters.phases.length > 0 && data.phase && !filters.phases.includes(data.phase)) {
      return false;
    }
    
    // Check workflow filter
    if (filters.workflows.length > 0 && data.workflow && !filters.workflows.includes(data.workflow)) {
      return false;
    }
    
    return true;
  };

  // Find all matching leaf nodes (level 3) first
  const matchingLeafNodes = graphData.nodes.filter(node => 
    node.level === 3 && nodeMatchesFilters(node)
  );

  // Add all matching leaf nodes and their parents
  matchingLeafNodes.forEach(node => {
    validNodeIds.add(node.id);
    
    // Add parent nodes based on the hierarchical structure
    if (node.data.workflow) {
      const workflowId = `workflow::${node.data.flow}::${node.data.phase}::${node.data.workflow}`;
      validNodeIds.add(workflowId);
    }
    
    if (node.data.phase) {
      const phaseId = `phase::${node.data.flow}::${node.data.phase}`;
      validNodeIds.add(phaseId);
    }
    
    if (node.data.flow) {
      const flowId = `flow::${node.data.flow}`;
      validNodeIds.add(flowId);
    }
  });

  // Also add any non-leaf nodes that directly match filters
  graphData.nodes.forEach(node => {
    if (node.level < 3 && nodeMatchesFilters(node)) {
      validNodeIds.add(node.id);
    }
  });

  // Filter the nodes
  const filteredNodes = graphData.nodes.filter(node => validNodeIds.has(node.id));

  return {
    ...graphData,
    nodes: filteredNodes
  };
}

/**
 * Generates cross-filtering options based on current filters and available data
 */
export function getCrossOptions(graphData: GraphData, currentFilters: Filters): FilterOptions {
  if (!graphData?.nodes) {
    return { flows: [], phases: [], workflows: [] };
  }

  const options: FilterOptions = {
    flows: [],
    phases: [],
    workflows: []
  };

  // Get all unique values for each dimension
  const allFlows = new Set<string>();
  const allPhases = new Set<string>();
  const allWorkflows = new Set<string>();

  // Helper function to check if a node should be considered for options
  const shouldConsiderNode = (node: Node): boolean => {
    const { data } = node;
    
    // Apply current filters to see what options should be available
    if (currentFilters.flows.length > 0 && data.flow && !currentFilters.flows.includes(data.flow)) {
      return false;
    }
    
    if (currentFilters.phases.length > 0 && data.phase && !currentFilters.phases.includes(data.phase)) {
      return false;
    }
    
    if (currentFilters.workflows.length > 0 && data.workflow && !currentFilters.workflows.includes(data.workflow)) {
      return false;
    }
    
    return true;
  };

  // Collect all possible values from nodes that pass current filters
  graphData.nodes.forEach(node => {
    if (shouldConsiderNode(node)) {
      if (node.data.flow) allFlows.add(node.data.flow);
      if (node.data.phase) allPhases.add(node.data.phase);
      if (node.data.workflow) allWorkflows.add(node.data.workflow);
    }
  });

  // Convert to sorted arrays
  options.flows = Array.from(allFlows).sort();
  options.phases = Array.from(allPhases).sort();
  options.workflows = Array.from(allWorkflows).sort();

  return options;
}