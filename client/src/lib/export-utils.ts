import { toPng } from 'html-to-image';
import { AgentNode } from '@shared/schema';

export async function exportToPng(elementId: string, filename = 'agent-flow.png') {
  try {
    const element = document.getElementById(elementId);
    if (!element) throw new Error('Element not found');

    const dataUrl = await toPng(element, {
      quality: 1.0,
      backgroundColor: '#ffffff',
      pixelRatio: 2,
    });

    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    link.click();
  } catch (error) {
    console.error('Error exporting PNG:', error);
    throw error;
  }
}

export function exportToJson(data: AgentNode[], filename = 'agent-flow-data.json') {
  try {
    const jsonString = JSON.stringify({ nodes: data }, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.download = filename;
    link.href = url;
    link.click();

    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error exporting JSON:', error);
    throw error;
  }
}

export async function importFromFile(file: File): Promise<AgentNode[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string;
        
        if (file.type === 'application/json' || file.name.endsWith('.json')) {
          const data = JSON.parse(content);
          if (data.nodes && Array.isArray(data.nodes)) {
            resolve(data.nodes);
          } else {
            reject(new Error('Invalid JSON format. Expected { nodes: [...] }'));
          }
        } else if (file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || file.name.endsWith('.xlsx')) {
          // For Excel files, we'd need to implement XLSX parsing
          // This is a placeholder for Excel import functionality
          reject(new Error('Excel import not yet implemented'));
        } else {
          reject(new Error('Unsupported file format'));
        }
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}
