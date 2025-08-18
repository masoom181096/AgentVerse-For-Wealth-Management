import React, { useState } from 'react';
import { TopNavigation } from '@/components/agent-flow/top-navigation';
import { SidebarFilters } from '@/components/agent-flow/sidebar-filters';
import { GraphCanvas } from '@/components/agent-flow/graph-canvas';
import { InspectorPanel } from '@/components/agent-flow/inspector-panel';
import { useAgentFlow } from '@/hooks/use-agent-flow';
import { AgentNode } from '@shared/schema';
import { Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AgentFlowPage() {
  const {
    // Data
    nodes,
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
  } = useAgentFlow();

  const [importedData, setImportedData] = useState<AgentNode[]>([]);

  const handleImportData = (newNodes: AgentNode[]) => {
    setImportedData(newNodes);
    // In a real app, this would update the main data source
    // For now, we'll just show a success message
  };

  const handleFocusNode = (nodeId: string) => {
    // This would trigger the graph to focus on the specific node
    // Implementation depends on React Flow instance methods
    console.log('Focus on node:', nodeId);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Loading agent data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <TopNavigation
        searchTerm={filters.searchTerm}
        onSearchChange={(term) => updateFilters({ searchTerm: term })}
        onToggleFilters={() => setSidebarOpen(!sidebarOpen)}
        filteredNodes={nodes}
        onImportData={handleImportData}
      />
      
      <div className="flex h-screen pt-16">
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ x: -320, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -320, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="w-80 flex-shrink-0"
            >
              <SidebarFilters
                filters={filters}
                filterOptions={filterOptions}
                stats={stats}
                onFiltersChange={updateFilters}
                onClearFilters={clearFilters}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <GraphCanvas
          key={graphKey}
          nodes={reactFlowNodes}
          edges={reactFlowEdges}
          selectedNodeId={selectedNodeId}
          onNodeSelect={selectNode}
          isLoading={false}
        />

        <AnimatePresence>
          {selectedNode && (
            <motion.div
              initial={{ x: 384, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 384, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="w-96 flex-shrink-0"
            >
              <InspectorPanel
                selectedNode={selectedNode}
                onClearSelection={() => selectNode(null)}
                onFocusNode={handleFocusNode}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
