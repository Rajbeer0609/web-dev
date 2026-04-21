export type User = {
  id: string;
  email: string;
  name: string;
  createdAt: number;
};

export type Note = {
  id: string;
  userId: string;
  title: string;
  content: string;
  tags: string[];
  linkedIds: string[];
  color?: NoteColor;
  pinned?: boolean;
  createdAt: number;
  updatedAt: number;
};

export type NoteColor = "cyan" | "violet" | "magenta" | "amber" | "lime";

export type GraphNode = {
  id: string;
  label: string;
  tags: string[];
  color?: NoteColor;
  x: number;
  y: number;
};

export type GraphEdge = {
  source: string;
  target: string;
  weight: number;
};

export type Insight = {
  id: string;
  kind: "trending" | "similar" | "forgotten" | "streak" | "tag-burst";
  title: string;
  body: string;
  refs?: string[];
  tone: "cyan" | "violet" | "magenta" | "amber";
};
