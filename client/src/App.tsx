import { Switch, Route } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import AgentFlowPage from "@/pages/agent-flow";
import NotFound from "@/pages/not-found";
import { useAppStore } from "@/store/useAppStore";

async function fetchJSON(url: string) {
  const res = await fetch(url + (url.includes('?') ? '' : `?t=${Date.now()}`), { cache: "no-store" });
  const ct = res.headers.get("content-type") || "";
  if (!res.ok || !ct.includes("application/json")) throw new Error("Not JSON");
  return res.json();
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={AgentFlowPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function DataLoader() {
  useEffect(() => {
    const setGraph = useAppStore.getState().setGraph;
    const applyFilters = useAppStore.getState().applyFilters;

    (async () => {
      try {
        const g = await fetchJSON("/data/agents_graph.json");
        setGraph(g);        // HARD REPLACE dataset
        applyFilters();     // recompute subgraph + cross-options
      } catch {
        try {
          const g = await fetchJSON("/data/sample.json");
          setGraph(g);
          applyFilters();
        } catch {
          // Fallback to attached assets if public/data fails
          try {
            const g = await fetchJSON("/attached_assets/agents_graph_1755522437659.json");
            setGraph(g);
            applyFilters();
          } catch (error) {
            console.error("Failed to load any agent data:", error);
          }
        }
      }
    })();
  }, []);

  return null;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <DataLoader />
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
