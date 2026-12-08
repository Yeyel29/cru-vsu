"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { MemberProfileDrawer } from "./MemberProfileDrawer";
import type { DiscipleshipGraphData, GraphNode } from "@/types/database";

const LazyDiscipleshipGraphCanvas = dynamic(
  () =>
    import("./DiscipleshipGraphCanvas").then(
      (mod) => mod.DiscipleshipGraphCanvas
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[540px] w-full items-center justify-center rounded-[24px] border border-neutral-900/[0.08] bg-[#FAFAFA] font-mono text-xs text-cru-muted dark:border-white/10 dark:bg-[#0F1115] dark:text-cru-ink-muted">
        Initializing discipleship network...
      </div>
    ),
  }
);

interface DiscipleshipExplorerProps {
  data: DiscipleshipGraphData;
  compact?: boolean;
  fullScreenHref?: string;
}

/**
 * Interactive wrapper combining the Obsidian-style force graph canvas
 * with the slide-out Member Profile Drawer.
 * Defers hydrating the force-graph canvas in compact mode until scrolled near the viewport.
 */
export function DiscipleshipExplorer({
  data,
  compact = false,
  fullScreenHref,
}: DiscipleshipExplorerProps) {
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [shouldLoadCanvas, setShouldLoadCanvas] = useState(!compact);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (shouldLoadCanvas) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShouldLoadCanvas(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoadCanvas(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldLoadCanvas]);

  return (
    <div ref={containerRef} className="relative">
      {shouldLoadCanvas ? (
        <LazyDiscipleshipGraphCanvas
          data={data}
          selectedNode={selectedNode}
          onSelectNode={(node) => setSelectedNode(node)}
          compact={compact}
          fullScreenHref={fullScreenHref}
        />
      ) : (
        <div className="flex h-[540px] w-full items-center justify-center rounded-[24px] border border-neutral-900/[0.08] bg-[#FAFAFA] font-mono text-xs text-cru-muted dark:border-white/10 dark:bg-[#0F1115] dark:text-cru-ink-muted">
          Discipleship network loads as you scroll...
        </div>
      )}

      <MemberProfileDrawer
        node={selectedNode}
        allNodes={data.nodes}
        onClose={() => setSelectedNode(null)}
        onSelectNode={(node) => setSelectedNode(node)}
      />
    </div>
  );
}
