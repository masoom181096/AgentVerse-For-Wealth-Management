import { create } from "zustand";
import type { GraphData, Filters, FilterOptions } from "@/graph/types";
import { subgraphByFilters, getCrossOptions, collapseTo4Levels } from "@/graph/transform";

interface AppStore {
  graphData: GraphData | null;
  filteredGraphData: GraphData | null;
  filters: Filters;
  options: FilterOptions;
  selectedNodeId?: string;
  setGraph: (g: GraphData) => void;
  applyFilters: () => void;
  setFilters: (f: Partial<Filters>) => void;
  clearAllFilters: () => void;
  setSelectedNodeId: (id: string | undefined) => void;
}

export const useAppStore = create<AppStore>((set, get) => ({
  graphData: null,
  filteredGraphData: null,
  filters: { flows: [], phases: [], workflows: [], searchTerm: '' },
  options: { flows: [], phases: [], workflows: [] },
  selectedNodeId: undefined,

  setGraph: (g) => {
    // HARD REPLACE dataset and clear UI state
    const base = collapseTo4Levels(g);
    const options = getCrossOptions(base, { flows: [], phases: [], workflows: [], searchTerm: '' });
    set({
      graphData: base,
      filteredGraphData: base,
      filters: { flows: [], phases: [], workflows: [], searchTerm: '' },
      options,
      selectedNodeId: undefined,
    });
  },

  applyFilters: () => {
    const { graphData, filters } = get();
    if (!graphData) return;
    const sub = subgraphByFilters(graphData, filters);
    const options = getCrossOptions(graphData, filters);
    set({ filteredGraphData: sub, options });
  },

  setFilters: (f) => {
    set((s) => ({ filters: { ...s.filters, ...f }, selectedNodeId: undefined }));
    get().applyFilters();
  },

  clearAllFilters: () => {
    set({ filters: { flows: [], phases: [], workflows: [], searchTerm: '' }, selectedNodeId: undefined });
    get().applyFilters();
  },

  setSelectedNodeId: (id) => {
    set({ selectedNodeId: id });
  },
}));