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

  // Adjust spacing based on hierarchy levels present
  const levels = new Set(nodes.map(node => node.data?.level || 0));
  const levelCount = levels.size;
  
  // Dynamic spacing based on complexity
  const baseRankSep = levelCount > 2 ? 100 : 120;
  const baseNodeSep = levelCount > 3 ? 50 : 60;

  dagreGraph.setGraph({ 
    rankdir: direction,
    nodesep: baseNodeSep,
    ranksep: baseRankSep,
    marginx: 60,
    marginy: 60,
    align: 'UL',
    acyclicer: 'greedy',
    ranker: 'tight-tree', // Better tree layout for hierarchies
  });

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { 
      width: nodeWidth, 
      height: nodeHeight,
    });
  });

  edges.forEach((edge) => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const nodeWithPosition = dagreGraph.node(node.id);
    
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
    };
  });

  // Calculate bounds to center the diagram
  if (layoutedNodes.length > 0) {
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

    // Center the layout around (0,0)
    const centerX = (bounds.minX + bounds.maxX) / 2;
    const centerY = (bounds.minY + bounds.maxY) / 2;

    layoutedNodes.forEach((node) => {
      node.position.x -= centerX;
      node.position.y -= centerY;
    });
  }

  return { nodes: layoutedNodes, edges };
}
