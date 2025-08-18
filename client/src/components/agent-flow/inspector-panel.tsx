import React from 'react';
import { X, Focus, Download, Tag, Lightbulb, FileText, UserCog, Database, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AgentNode } from '@shared/schema';
import { exportToJson } from '@/lib/export-utils';
import { useToast } from '@/hooks/use-toast';

interface InspectorPanelProps {
  selectedNode: AgentNode | null;
  onClearSelection: () => void;
  onFocusNode: (nodeId: string) => void;
}

export function InspectorPanel({ 
  selectedNode, 
  onClearSelection,
  onFocusNode 
}: InspectorPanelProps) {
  const { toast } = useToast();

  if (!selectedNode) {
    return (
      <div className="w-96 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 overflow-y-auto">
        <div className="p-6">
          <div className="text-center py-12" data-testid="inspector-empty-state">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-mouse-pointer text-gray-400 text-xl"></i>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Selection</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Click on a node in the graph to view its details
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleExportNodeData = () => {
    try {
      exportToJson([selectedNode], `${selectedNode.label.replace(/\s+/g, '-').toLowerCase()}-data.json`);
      toast({
        title: "Success",
        description: "Node data exported successfully!",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export node data",
        variant: "destructive",
      });
    }
  };

  const getNodePath = () => {
    const parts = [];
    if (selectedNode.data.flow) parts.push(selectedNode.data.flow);
    if (selectedNode.data.phase) parts.push(selectedNode.data.phase);
    if (selectedNode.data.workflow) parts.push(selectedNode.data.workflow);
    return parts.join(' > ');
  };

  return (
    <div className="w-96 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col h-full">
      {/* Fixed Header */}
      <div className="flex-shrink-0 p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {selectedNode.type === 'agent' ? 'Agent Details' : 'Group Details'}
          </h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClearSelection}
            data-testid="close-inspector-button"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-6">

        {/* Node Header */}
        <div className="mb-6 p-4 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl text-white">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
              <i className={`fas ${selectedNode.type === 'agent' ? 'fa-robot' : 'fa-layer-group'} text-lg`} />
            </div>
            <div>
              <h3 className="font-semibold text-lg" data-testid="node-title">
                {selectedNode.label}
              </h3>
              <p className="text-purple-100 text-sm" data-testid="node-path">
                {getNodePath()}
              </p>
            </div>
          </div>
        </div>

        {/* Category */}
        {selectedNode.data.category && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center">
              <Tag className="h-4 w-4 mr-2 text-purple-500" />
              Category
            </h4>
            <Badge variant="secondary" className="bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200">
              {selectedNode.data.category}
            </Badge>
          </div>
        )}

        {/* Class */}
        {selectedNode.data.class && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center">
              <Tag className="h-4 w-4 mr-2 text-blue-500" />
              Class
            </h4>
            <Badge variant="outline">
              {selectedNode.data.class}
            </Badge>
          </div>
        )}

        {/* Reasoning */}
        {selectedNode.data.reasoning && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <Lightbulb className="h-4 w-4 mr-2 text-amber-500" />
              Reasoning
            </h4>
            <Card className="p-4 bg-gray-50 dark:bg-gray-700/50">
              <p className="text-sm text-gray-700 dark:text-gray-300" data-testid="node-reasoning">
                {selectedNode.data.reasoning}
              </p>
            </Card>
          </div>
        )}

        {/* Description */}
        {selectedNode.data.description && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <FileText className="h-4 w-4 mr-2 text-blue-500" />
              Description
            </h4>
            <Card className="p-4 bg-gray-50 dark:bg-gray-700/50">
              <p className="text-sm text-gray-700 dark:text-gray-300" data-testid="node-description">
                {selectedNode.data.description}
              </p>
            </Card>
          </div>
        )}

        {/* Role */}
        {selectedNode.data.role && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <UserCog className="h-4 w-4 mr-2 text-green-500" />
              Role
            </h4>
            <Card className="p-4 bg-gray-50 dark:bg-gray-700/50">
              <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line" data-testid="node-role">
                {selectedNode.data.role}
              </div>
            </Card>
          </div>
        )}

        {/* Underlying Data */}
        {selectedNode.data.underlying_data && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <Database className="h-4 w-4 mr-2 text-indigo-500" />
              Underlying Data
            </h4>
            <Card className="p-4 bg-gray-50 dark:bg-gray-700/50">
              <div className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-line" data-testid="node-underlying-data">
                {selectedNode.data.underlying_data}
              </div>
            </Card>
          </div>
        )}

        {/* Impact */}
        {selectedNode.data.impact && (
          <div className="mb-6">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <TrendingUp className="h-4 w-4 mr-2 text-red-500" />
              Impact
            </h4>
            <Card className="p-4 bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 border border-red-200 dark:border-red-800">
              <p className="text-sm text-red-800 dark:text-red-200" data-testid="node-impact">
                {selectedNode.data.impact}
              </p>
            </Card>
          </div>
        )}

        {/* Actions */}
        <div className="space-y-3">
          <Button
            onClick={() => onFocusNode(selectedNode.id)}
            className="w-full flex items-center justify-center space-x-2"
            data-testid="focus-node-button"
          >
            <Focus className="h-4 w-4" />
            <span>Focus on Node</span>
          </Button>
          <Button
            variant="outline"
            onClick={handleExportNodeData}
            className="w-full flex items-center justify-center space-x-2"
            data-testid="export-node-button"
          >
            <Download className="h-4 w-4" />
            <span>Export Node Data</span>
          </Button>
        </div>
        </div>
      </div>
    </div>
  );
}
