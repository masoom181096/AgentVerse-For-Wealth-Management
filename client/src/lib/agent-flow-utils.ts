import { AgentNode } from "@shared/schema";
import { Node, Edge, MarkerType } from "reactflow";

export interface FlowFilters {
  flows: string[];
  phases: string[];
  workflows: string[];
  searchTerm: string;
}

export function transformToReactFlow(nodes: AgentNode[]): { nodes: Node[], edges: Edge[] } {
  const reactFlowNodes: Node[] = [];
  const reactFlowEdges: Edge[] = [];

  // Sort nodes by level to ensure proper hierarchical rendering
  const sortedNodes = [...nodes].sort((a, b) => {
    if (a.level !== b.level) return a.level - b.level;
    // Within same level, sort alphabetically for consistency
    return a.label.localeCompare(b.label);
  });

  // Transform nodes with enhanced styling for filtered view
  sortedNodes.forEach((node, index) => {
    const reactFlowNode: Node = {
      id: node.id,
      type: node.type === 'agent' ? 'agent' : 'group',
      position: { x: 0, y: 0 }, // Will be set by layout algorithm
      data: {
        ...node.data,
        label: node.label,
        level: node.level,
        // Add visual indicators for hierarchy levels
        isFlow: node.level === 0,
        isPhase: node.level === 1,
        isWorkflow: node.level === 2,
        isAgent: node.level === 3,
      },
    };

    reactFlowNodes.push(reactFlowNode);
  });

  // Create edges with enhanced hierarchy visualization
  sortedNodes.forEach((node) => {
    if (node.level > 0) {
      // Find parent node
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

      if (parentId && sortedNodes.some(n => n.id === parentId)) {
        // Use different edge styles for different hierarchy levels
        const edgeStyle = {
          stroke: node.level === 1 ? '#3b82f6' : node.level === 2 ? '#10b981' : node.level === 3 ? '#f59e0b' : '#64748b',
          strokeWidth: node.level === 1 ? 3 : node.level === 2 ? 2.5 : 2,
        };

        reactFlowEdges.push({
          id: `${parentId}-${node.id}`,
          source: parentId,
          target: node.id,
          type: 'smoothstep',
          animated: false,
          style: edgeStyle,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: edgeStyle.stroke,
          },
        });
      }
    }
  });

  return { nodes: reactFlowNodes, edges: reactFlowEdges };
}

export function filterNodes(nodes: AgentNode[], filters: FlowFilters): AgentNode[] {
  // First, filter the agent nodes based on criteria
  const filteredAgents = nodes.filter((node) => {
    // Only apply filters to agent nodes (level 3)
    if (node.level !== 3) return false;

    // Flow filter
    if (filters.flows.length > 0 && !filters.flows.includes(node.data.flow || '')) {
      return false;
    }

    // Phase filter
    if (filters.phases.length > 0 && !filters.phases.includes(node.data.phase || '')) {
      return false;
    }

    // Workflow filter
    if (filters.workflows.length > 0 && !filters.workflows.includes(node.data.workflow || '')) {
      return false;
    }

    // Search filter
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      const searchableText = [
        node.label,
        node.data.description,
        node.data.role,
        node.data.reasoning,
        node.data.category,
        node.data.underlying_data,
        node.data.impact,
      ].join(' ').toLowerCase();

      if (!searchableText.includes(searchLower)) {
        return false;
      }
    }

    return true;
  });

  // Collect unique flows, phases, and workflows from filtered agents
  const requiredFlows = new Set<string>();
  const requiredPhases = new Set<string>();
  const requiredWorkflows = new Set<string>();

  filteredAgents.forEach(agent => {
    if (agent.data.flow) requiredFlows.add(agent.data.flow);
    if (agent.data.flow && agent.data.phase) {
      requiredPhases.add(`${agent.data.flow}::${agent.data.phase}`);
    }
    if (agent.data.flow && agent.data.phase && agent.data.workflow) {
      requiredWorkflows.add(`${agent.data.flow}::${agent.data.phase}::${agent.data.workflow}`);
    }
  });

  // Always include the necessary hierarchy nodes to maintain structure
  const hierarchyNodes = nodes.filter(node => {
    if (node.level === 0) { // Flow nodes
      return requiredFlows.has(node.data.flow || '');
    }
    if (node.level === 1) { // Phase nodes
      return requiredPhases.has(`${node.data.flow}::${node.data.phase}`);
    }
    if (node.level === 2) { // Workflow nodes
      return requiredWorkflows.has(`${node.data.flow}::${node.data.phase}::${node.data.workflow}`);
    }
    return false;
  });

  // Combine hierarchy nodes with filtered agents
  return [...hierarchyNodes, ...filteredAgents];
}

export function getUniqueValues(nodes: AgentNode[], field: keyof AgentNode['data']): string[] {
  const values = nodes
    .map(node => node.data[field])
    .filter((value): value is string => Boolean(value));
  
  return Array.from(new Set(values)).sort();
}

export function getFilteredOptions(nodes: AgentNode[], currentFilters: FlowFilters) {
  // First apply existing filters to get the current subset
  let filteredNodes = nodes;

  // Apply flow filter
  if (currentFilters.flows.length > 0) {
    filteredNodes = filteredNodes.filter(node => 
      currentFilters.flows.includes(node.data.flow || '')
    );
  }

  // Apply phase filter
  if (currentFilters.phases.length > 0) {
    filteredNodes = filteredNodes.filter(node => 
      currentFilters.phases.includes(node.data.phase || '')
    );
  }

  // Apply workflow filter
  if (currentFilters.workflows.length > 0) {
    filteredNodes = filteredNodes.filter(node => 
      currentFilters.workflows.includes(node.data.workflow || '')
    );
  }

  // Get available options based on current filter state
  return {
    flows: getUniqueValues(nodes, 'flow'),
    phases: getUniqueValues(
      currentFilters.flows.length > 0 
        ? nodes.filter(node => currentFilters.flows.includes(node.data.flow || ''))
        : nodes, 
      'phase'
    ),
    workflows: getUniqueValues(
      filteredNodes.length < nodes.length 
        ? filteredNodes 
        : nodes, 
      'workflow'
    ),
  };
}

export function getLevelColor(level: number): string {
  const colors = [
    'from-blue-500 to-blue-600',    // Level 0: Flow
    'from-green-500 to-green-600',  // Level 1: Phase
    'from-amber-500 to-amber-600',  // Level 2: Workflow
    'from-purple-500 to-purple-600' // Level 3: Agent
  ];
  return colors[level] || colors[3];
}

export function getLevelIcon(level: number, type: string): string {
  if (type === 'agent') return 'fa-robot';
  
  const icons = [
    'fa-stream',      // Level 0: Flow
    'fa-layer-group', // Level 1: Phase
    'fa-cogs',        // Level 2: Workflow
    'fa-robot'        // Level 3: Agent
  ];
  return icons[level] || icons[3];
}
