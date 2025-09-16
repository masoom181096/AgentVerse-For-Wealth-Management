export interface NodeData {
  flow?: string;
  phase?: string;
  workflow?: string;
  category?: string;
  reasoning?: string;
  description?: string;
  role?: string;
  underlying_data?: string;
  impact?: string;
}

export interface Node {
  id: string;
  label: string;
  type: 'group' | 'agent';
  level: 0 | 1 | 2 | 3;
  data: NodeData;
}

export interface Edge {
  id: string;
  source: string;
  target: string;
  type?: string;
}

export interface GraphData {
  nodes: Node[];
  edges?: Edge[];
}

export interface Filters {
  flows: string[];
  phases: string[];
  workflows: string[];
  searchTerm: string;
}

export interface FilterOptions {
  flows: string[];
  phases: string[];
  workflows: string[];
}