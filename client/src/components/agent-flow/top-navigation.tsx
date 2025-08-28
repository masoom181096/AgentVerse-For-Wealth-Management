import React, { useState } from 'react';
import { Search, Filter, Upload, Download, Moon, Sun, ProjectorIcon } from 'lucide-react';
import tensaiLogo from '@assets/1656527467732-removebg-preview_1756376944239.png';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useTheme } from '@/hooks/use-theme';
import { exportToPng, exportToJson, importFromFile } from '@/lib/export-utils';
import { useToast } from '@/hooks/use-toast';
import { AgentNode } from '@shared/schema';

interface TopNavigationProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onToggleFilters: () => void;
  filteredNodes: AgentNode[];
  onImportData: (nodes: AgentNode[]) => void;
}

export function TopNavigation({ 
  searchTerm, 
  onSearchChange, 
  onToggleFilters,
  filteredNodes,
  onImportData 
}: TopNavigationProps) {
  const { theme, toggleTheme } = useTheme();
  const { toast } = useToast();
  const [importMenuOpen, setImportMenuOpen] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const handleFileImport = async (file: File) => {
    try {
      const nodes = await importFromFile(file);
      onImportData(nodes);
      toast({
        title: "Success",
        description: `Imported ${nodes.length} nodes successfully!`,
      });
    } catch (error) {
      toast({
        title: "Import Failed",
        description: error instanceof Error ? error.message : "Failed to import file",
        variant: "destructive",
      });
    }
    setImportMenuOpen(false);
  };

  const handleExportPng = async () => {
    try {
      await exportToPng('graph-container', 'agent-flow.png');
      toast({
        title: "Success",
        description: "Graph exported as PNG successfully!",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export PNG image",
        variant: "destructive",
      });
    }
    setExportMenuOpen(false);
  };

  const handleExportJson = () => {
    try {
      exportToJson(filteredNodes, 'filtered-agent-data.json');
      toast({
        title: "Success",
        description: "Data exported as JSON successfully!",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Failed to export JSON data",
        variant: "destructive",
      });
    }
    setExportMenuOpen(false);
  };

  // Handle keyboard shortcut for search
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('search-input')?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 flex items-center justify-center">
              <img 
                src={tensaiLogo} 
                alt="Tensai Logo" 
                className="w-12 h-12 object-contain"
              />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900 dark:text-white">AgentVerse for Wealth Advisory</h1>
            </div>
          </div>

          {/* Search Bar */}
          <div className="flex-1 max-w-2xl mx-8">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </div>
              <Input
                id="search-input"
                type="text"
                placeholder="Search agents, roles, descriptions... (Cmd+K)"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-700"
                data-testid="search-input"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleFilters}
              data-testid="toggle-filters-button"
            >
              <Filter className="h-4 w-4" />
            </Button>
            
            <DropdownMenu open={importMenuOpen} onOpenChange={setImportMenuOpen}>
              <DropdownMenuTrigger asChild>
                <Button className="flex items-center space-x-2" data-testid="import-button">
                  <Upload className="h-4 w-4" />
                  <span>Import</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => document.getElementById('json-file-input')?.click()}>
                  <i className="fas fa-file-code text-blue-500 mr-2" />
                  JSON File
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => document.getElementById('excel-file-input')?.click()}>
                  <i className="fas fa-file-excel text-green-500 mr-2" />
                  Excel File
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu open={exportMenuOpen} onOpenChange={setExportMenuOpen}>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center space-x-2" data-testid="export-button">
                  <Download className="h-4 w-4" />
                  <span>Export</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleExportPng}>
                  <i className="fas fa-image text-purple-500 mr-2" />
                  PNG Image
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportJson}>
                  <i className="fas fa-file-code text-blue-500 mr-2" />
                  Filtered JSON
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              data-testid="theme-toggle-button"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
      {/* Hidden file inputs */}
      <input
        id="json-file-input"
        type="file"
        accept=".json"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileImport(file);
        }}
      />
      <input
        id="excel-file-input"
        type="file"
        accept=".xlsx,.xls"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileImport(file);
        }}
      />
    </nav>
  );
}
