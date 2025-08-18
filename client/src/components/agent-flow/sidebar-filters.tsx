import React from 'react';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MultiSelect } from '@/components/ui/multi-select';
import { FlowFilters } from '@/lib/agent-flow-utils';

interface SidebarFiltersProps {
  filters: FlowFilters;
  filterOptions: {
    flows: string[];
    phases: string[];
    workflows: string[];
  };
  stats: {
    totalNodes: number;
    agentCount: number;
    groupCount: number;
  };
  onFiltersChange: (filters: Partial<FlowFilters>) => void;
  onClearFilters: () => void;
}

export function SidebarFilters({
  filters,
  filterOptions,
  stats,
  onFiltersChange,
  onClearFilters,
}: SidebarFiltersProps) {
  return (
    <div className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 overflow-y-auto">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Filters</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="text-blue-600 dark:text-blue-400"
            data-testid="clear-filters-button"
          >
            Clear All
          </Button>
        </div>

        {/* Flow Filter */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Flow
          </label>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {filters.flows.map((flow) => (
                <Badge
                  key={flow}
                  variant="secondary"
                  className="bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-900/50 cursor-pointer transition-all"
                  data-testid={`flow-filter-${flow}`}
                >
                  {flow}
                  <div
                    onClick={() => onFiltersChange({ 
                      flows: filters.flows.filter(f => f !== flow) 
                    })}
                    className="ml-1 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200 cursor-pointer"
                    data-testid={`remove-flow-${flow}`}
                  >
                    <X className="h-3 w-3" />
                  </div>
                </Badge>
              ))}
            </div>
            <MultiSelect
              options={filterOptions.flows}
              selected={filters.flows}
              onSelectionChange={(flows) => onFiltersChange({ flows })}
              placeholder="+ Add Flow Filter"
              className="border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
            />
            {filterOptions.flows.length > 0 && (
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {filterOptions.flows.length} option{filterOptions.flows.length !== 1 ? 's' : ''} available
              </div>
            )}
          </div>
        </div>

        {/* Phase Filter */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Phase
          </label>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {filters.phases.map((phase) => (
                <Badge
                  key={phase}
                  variant="secondary"
                  className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 hover:bg-green-200 dark:hover:bg-green-900/50 cursor-pointer transition-all"
                  data-testid={`phase-filter-${phase}`}
                >
                  {phase}
                  <div
                    onClick={() => onFiltersChange({ 
                      phases: filters.phases.filter(p => p !== phase) 
                    })}
                    className="ml-1 text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200 cursor-pointer"
                    data-testid={`remove-phase-${phase}`}
                  >
                    <X className="h-3 w-3" />
                  </div>
                </Badge>
              ))}
            </div>
            <MultiSelect
              options={filterOptions.phases}
              selected={filters.phases}
              onSelectionChange={(phases) => onFiltersChange({ phases })}
              placeholder="+ Add Phase Filter"
              className="border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
            />
            {filterOptions.phases.length > 0 && (
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {filterOptions.phases.length} option{filterOptions.phases.length !== 1 ? 's' : ''} available
                {filters.flows.length > 0 && <span className="text-blue-600 dark:text-blue-400"> (filtered)</span>}
              </div>
            )}
          </div>
        </div>

        {/* Workflow Filter */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Workflow
          </label>
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {filters.workflows.map((workflow) => (
                <Badge
                  key={workflow}
                  variant="secondary"
                  className="bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 hover:bg-amber-200 dark:hover:bg-amber-900/50 cursor-pointer transition-all"
                  data-testid={`workflow-filter-${workflow}`}
                >
                  {workflow}
                  <div
                    onClick={() => onFiltersChange({ 
                      workflows: filters.workflows.filter(w => w !== workflow) 
                    })}
                    className="ml-1 text-amber-600 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-200 cursor-pointer"
                    data-testid={`remove-workflow-${workflow}`}
                  >
                    <X className="h-3 w-3" />
                  </div>
                </Badge>
              ))}
            </div>
            <MultiSelect
              options={filterOptions.workflows}
              selected={filters.workflows}
              onSelectionChange={(workflows) => onFiltersChange({ workflows })}
              placeholder="+ Add Workflow Filter"
              className="border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
            />
            {filterOptions.workflows.length > 0 && (
              <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {filterOptions.workflows.length} option{filterOptions.workflows.length !== 1 ? 's' : ''} available
                {(filters.flows.length > 0 || filters.phases.length > 0) && <span className="text-blue-600 dark:text-blue-400"> (filtered)</span>}
              </div>
            )}
          </div>
        </div>

        {/* Filter Stats */}
        <Card className="p-4 bg-gray-50 dark:bg-gray-700/50">
          <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
            <div className="flex justify-between" data-testid="total-nodes-stat">
              <span>Total Nodes:</span>
              <span className="font-medium">{stats.totalNodes}</span>
            </div>
            <div className="flex justify-between" data-testid="agents-stat">
              <span>Agents:</span>
              <span className="font-medium">{stats.agentCount}</span>
            </div>
            <div className="flex justify-between" data-testid="groups-stat">
              <span>Groups:</span>
              <span className="font-medium">{stats.groupCount}</span>
            </div>
          </div>
        </Card>

        {/* Keyboard Shortcuts */}
        <Card className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20">
          <h3 className="text-sm font-medium text-blue-900 dark:text-blue-200 mb-2">
            Shortcuts
          </h3>
          <div className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
            <div className="flex justify-between">
              <span>Fit View</span>
              <kbd className="px-1 py-0.5 bg-blue-200 dark:bg-blue-800 rounded text-xs">F</kbd>
            </div>
            <div className="flex justify-between">
              <span>Clear Selection</span>
              <kbd className="px-1 py-0.5 bg-blue-200 dark:bg-blue-800 rounded text-xs">Esc</kbd>
            </div>
            <div className="flex justify-between">
              <span>Focus Search</span>
              <kbd className="px-1 py-0.5 bg-blue-200 dark:bg-blue-800 rounded text-xs">⌘K</kbd>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
