"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  FileCode2,
  FileJson,
  FileText,
  Folder,
  FolderOpen,
  Loader2,
} from "lucide-react";
import { useWorkspaceStore } from "../../store/workSpaceStore";

type TreeNode = { name: string; path: string; children?: TreeNode[] };

const normalizePath = (path: string) =>
  path
    .replaceAll("\\", "/")
    .replace(/^\/+/, "")
    .replace(/^\.\/+/, "")
    .split("/")
    .filter(Boolean)
    .join("/");

function buildTree(paths: string[]): TreeNode[] {
  const root: TreeNode = { name: "", path: "", children: [] };
  for (const p of paths) {
    const normalizedPath = normalizePath(p);
    if (!normalizedPath) continue;
    const parts = normalizedPath.split("/");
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
      .sort(
        (a, b) =>
          Number(!!b.children) - Number(!!a.children) ||
          a.name.localeCompare(b.name),
      )
      .map((n) => (n.children ? { ...n, children: sort(n.children) } : n));
  return sort(root.children!);
}

function TreeItem({ node }: { node: TreeNode }) {
  const activePath = useWorkspaceStore((s) => s.activePath);
  const streamingPath = useWorkspaceStore((s) => s.streamingPath);
  const setActive = useWorkspaceStore((s) => s.setActive);
  const [open, setOpen] = useState(true);
  if (node.children) {
    return (
      <div>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="group flex w-full cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-1.5 text-left text-[11px] text-[#aaa6b5] transition hover:bg-[#1b1c25] hover:text-white"
        >
          {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
          {open ? (
            <FolderOpen size={14} className="text-[#d4a95f]" />
          ) : (
            <Folder size={14} className="text-[#d4a95f]" />
          )}
          <span className="truncate font-medium">{node.name}</span>
          <span className="ml-auto text-[9px] text-[#5f5d69]">
            {node.children.length}{" "}
            {node.children.length === 1 ? "item" : "items"}
          </span>
        </button>
        {open && (
          <div className="ml-3.25 border-l border-[#292b35] pl-1">
            {node.children.map((c) => (
              <TreeItem key={c.path} node={c} />
            ))}
          </div>
        )}
      </div>
    );
  }

  const FileIcon = node.name.endsWith(".json")
    ? FileJson
    : node.name.includes(".")
      ? FileCode2
      : FileText;

  return (
    <button
      type="button"
      onClick={() => setActive(node.path)}
      className={`flex w-full cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-1.5 text-left text-[11px] transition ${
        activePath === node.path
          ? "bg-[#2a2640] text-white"
          : "text-[#85818f] hover:bg-[#1b1c25] hover:text-[#e8e5ef]"
      }`}
    >
      <FileIcon
        size={14}
        className={
          activePath === node.path ? "text-[#a99afc]" : "text-[#777580]"
        }
      />
      <span className="truncate">{node.name}</span>
      {streamingPath === node.path && (
        <Loader2 size={12} className="ml-auto animate-spin text-[#a99afc]" />
      )}
    </button>
  );
}

export function FileTree() {
  // string selector: only re-renders when the set of paths changes, not per chunk
  const pathKey = useWorkspaceStore((s) =>
    Object.keys(s.files).sort().join("\n"),
  );
  const tree = useMemo(
    () => buildTree(pathKey.split("\n").filter(Boolean)),
    [pathKey],
  );
  if (tree.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-[#292b35] px-3 py-5 text-center text-[10px] leading-relaxed text-[#656370]">
        Files will appear here while your project is being built.
      </div>
    );
  }

  return (
    <div className="py-1">
      <div className="mb-2 flex items-center justify-between px-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#656370]">
        <span>Project</span>
        <span className="font-normal normal-case tracking-normal text-[#4f4d58]">
          {tree.length} {tree.length === 1 ? "entry" : "entries"}
        </span>
      </div>
      <div className="space-y-0.5">
        {tree.map((node) => (
          <TreeItem key={node.path} node={node} />
        ))}{" "}
      </div>
    </div>
  );
}
