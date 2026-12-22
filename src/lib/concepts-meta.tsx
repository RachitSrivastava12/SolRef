// Client-safe concept metadata helpers (icons, levels). Importing this module
// does NOT pull reference content into a bundle; concepts.tsx does.
import {
  ArrowRight, Zap, Box, Layers, GitBranch, Shield, Activity, Clock,
  Database, Network, Cpu, Globe, Lock, Server, Code2, Flame, BarChart3,
  HardDrive, RefreshCw, Wifi, Eye, BookOpen, Terminal, Hash,
} from "lucide-react";
import type { ReactNode } from "react";

const ICONS: Record<string, ReactNode> = {
  ArrowRight: <ArrowRight className="w-5 h-5" />, Zap: <Zap className="w-5 h-5" />,
  Box: <Box className="w-5 h-5" />, Layers: <Layers className="w-5 h-5" />,
  GitBranch: <GitBranch className="w-5 h-5" />, Shield: <Shield className="w-5 h-5" />,
  Activity: <Activity className="w-5 h-5" />, Clock: <Clock className="w-5 h-5" />,
  Database: <Database className="w-5 h-5" />, Network: <Network className="w-5 h-5" />,
  Cpu: <Cpu className="w-5 h-5" />, Globe: <Globe className="w-5 h-5" />,
  Lock: <Lock className="w-5 h-5" />, Server: <Server className="w-5 h-5" />,
  Code2: <Code2 className="w-5 h-5" />, Flame: <Flame className="w-5 h-5" />,
  BarChart3: <BarChart3 className="w-5 h-5" />, HardDrive: <HardDrive className="w-5 h-5" />,
  RefreshCw: <RefreshCw className="w-5 h-5" />, Wifi: <Wifi className="w-5 h-5" />,
  Eye: <Eye className="w-5 h-5" />, BookOpen: <BookOpen className="w-5 h-5" />,
  Terminal: <Terminal className="w-5 h-5" />, Hash: <Hash className="w-5 h-5" />,
};

export function iconFor(name: string): ReactNode {
  return ICONS[name] ?? <Box className="w-5 h-5" />;
}

export type Level = "beginner" | "intermediate" | "advanced";

export const levelMeta: Record<Level, { label: string; color: string }> = {
  beginner: { label: "Beginner", color: "var(--sol-green)" },
  intermediate: { label: "Intermediate", color: "var(--text-mid)" },
  advanced: { label: "Advanced", color: "var(--text)" },
};
export const levelOrder: Level[] = ["beginner", "intermediate", "advanced"];

