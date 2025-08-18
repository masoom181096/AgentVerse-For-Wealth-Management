import dagre from '@dagrejs/dagre';
import { Node, Edge } from 'reactflow';

const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));



export function getLayoutedElements(
  nodes: Node[],
  edges: Edge[],
  direction = 'TB'
) {
  const nodeWidth = 200;
  const nodeHeight = 80;

  // Create a completely fresh graph instance for each layout calculation
  const freshGraph = new dagre.graphlib.Graph();
  freshGraph.setDefaultEdgeLabel(() => ({}));

  // Adjust spacing based on hierarchy levels present
  const levels = new Set(nodes.map(node => node.data?.level || 0));
  const levelCount = levels.size;
  
  // Dynamic spacing optimized for filtered views
  const baseRankSep = levelCount === 1 ? 150 : levelCount === 2 ? 130 : levelCount === 3 ? 110 : 100;
  const baseNodeSep = levelCount === 1 ? 80 : levelCount === 2 ? 70 : levelCount === 3 ? 60 : 50;

  freshGraph.setGraph({ 
    rankdir: direction,
    nodesep: baseNodeSep,
    ranksep: baseRankSep,
    marginx: 80,
    marginy: 80,
    align: 'UL',
    acyclicer: 'greedy',
    ranker: 'network-simplex',
  });

  nodes.forEach((node) => {
    freshGraph.setNode(node.id, { 
      width: nodeWidth, 
      height: nodeHeight,
    });
  });

  edges.forEach((edge) => {
    freshGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(freshGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = freshGraph.node(node.id);
    
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });

  // Enhanced hierarchical centering algorithm
  if (layoutedNodes.length > 0) {
    // Group nodes by level for hierarchical adjustments
    const nodesByLevel = new Map<number, typeof layoutedNodes>();
    layoutedNodes.forEach(node => {
      const level = node.data?.level || 0;
      if (!nodesByLevel.has(level)) {
        nodesByLevel.set(level, []);
      }
      nodesByLevel.get(level)!.push(node);
    });

    // Apply hierarchical centering for parent-child relationships
    for (let level = 0; level < 3; level++) {
      const currentLevelNodes = nodesByLevel.get(level) || [];
      const childLevelNodes = nodesByLevel.get(level + 1) || [];

      currentLevelNodes.forEach(parentNode => {
        // Find all children of this parent
        const children = childLevelNodes.filter(child => {
          const data = child.data;
          if (!data) return false;
          
          let expectedParentId = '';
          if (level === 0) {
            // Parent is flow level
            expectedParentId = `flow::${data.flow}`;
          } else if (level === 1) {
            // Parent is phase level
            expectedParentId = `phase::${data.flow}::${data.phase}`;
          } else if (level === 2) {
            // Parent is workflow level
            expectedParentId = `workflow::${data.flow}::${data.phase}::${data.workflow}`;
          }
          
          return expectedParentId === parentNode.id;
        });

        if (children.length > 0) {
          // Calculate the center X position of all children
          const childrenCenterX = children.reduce((sum, child) => sum + child.position.x, 0) / children.length;
          
          // Center the parent above its children
          parentNode.position.x = childrenCenterX;
        }
      });
    }

    // Final centering around origin
    const bounds = layoutedNodes.reduce(
      (acc, node) => ({
        minX: Math.min(acc.minX, node.position.x),
        maxX: Math.max(acc.maxX, node.position.x + nodeWidth),
        minY: Math.min(acc.minY, node.position.y),
        maxY: Math.max(acc.maxY, node.position.y + nodeHeight),
      }),
      {
        minX: Infinity,
        maxX: -Infinity,
        minY: Infinity,
        maxY: -Infinity,
      }
    );

    const centerX = (bounds.minX + bounds.maxX) / 2;
    const centerY = (bounds.minY + bounds.maxY) / 2;

    layoutedNodes.forEach((node) => {
      node.position.x -= centerX;
      node.position.y -= centerY;
    });
  }

  return { nodes: layoutedNodes, edges };
}
