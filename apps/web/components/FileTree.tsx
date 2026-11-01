"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, FileCode2, Folder, Loader2 } from "lucide-react";
import { useWorkspaceStore } from "../store/workSpaceStore";

type TreeNode = { name: string; path: string; children?: TreeNode[] };

function buildTree(paths: string[]): TreeNode[] {
  const root: TreeNode = { name: "", path: "", children: [] };
  for (const p of paths) {
    const parts = p.split("/");
    let cur = root;
    parts.forEach((name, i) => {
      const path = parts.slice(0, i + 1).join("/");
      const isFile = i === parts.length - 1;
      let next = cur.children!.find((c) => c.name === name);
      if (!next) {
        next = { name, path, children: isFile ? undefined : [] };
        cur.children!.push(next);
      }
      cur = next;
    });
  }
  const sort = (nodes: TreeNode[]): TreeNode[] =>
    nodes
      .sort((a, b) => Number(!!b.children) - Number(!!a.children) || a.name.localeCompare(b.name))
      .map((n) => (n.children ? { ...n, children: sort(n.children) } : n));
  return sort(root.children!);
}

function TreeItem({ node, depth }: { node: TreeNode; depth: number }) {
  const activePath = useWorkspaceStore((s) => s.activePath);
  const streamingPath = useWorkspaceStore((s) => s.streamingPath);
  const setActive = useWorkspaceStore((s) => s.setActive);
  const [open, setOpen] = useState(true);
  const style = { paddingLeft: 8 + depth * 14 };

  if (node.children) {
    return (
      <div>
        <button
          onClick={() => setOpen(!open)}
          style={style}
          className="flex w-full cursor-pointer items-center gap-1.5 py-1 text-left text-[11px] text-[#9a98a5] hover:text-white"
        >
          {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          <Folder size={14} /> {node.name}
        </button>
        {open && node.children.map((c) => <TreeItem key={c.path} node={c} depth={depth + 1} />)}
      </div>
    );
  }

  return (
    <button
      onClick={() => setActive(node.path)}
      style={style}
      className={`flex w-full cursor-pointer items-center gap-1.5 rounded py-1 pr-2 text-left text-[11px] ${
        activePath === node.path ? "bg-[#211f2b] text-white" : "text-[#777580] hover:text-white"
      }`}
    >
      <FileCode2 size={14} />
      <span className="truncate">{node.name}</span>
      {streamingPath === node.path && (
        <Loader2 size={12} className="ml-auto animate-spin text-[#a99afc]" />
      )}
    </button>
  );
}

export function FileTree() {
  // string selector: only re-renders when the set of paths changes, not per chunk
  const pathKey = useWorkspaceStore((s) => Object.keys(s.files).sort().join("\n"));
  const tree = useMemo(() => buildTree(pathKey.split("\n").filter(Boolean)), [pathKey]);
  return <div className="py-1">{tree.map((n) => <TreeItem key={n.path} node={n} depth={0} />)}</div>;
}