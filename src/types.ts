export interface DragStartEvent {
  active: { id: string; type: string; data: Record<string, unknown> };
}

export interface DragOverEvent {
  active: { id: string; type: string; data: Record<string, unknown> };
  over: { id: string; type: string } | null;
}

export interface DragEndEvent {
  active: { id: string; type: string; data: Record<string, unknown> };
  over: { id: string; type: string } | null;
}

export interface DndContextProps {
  children: React.ReactNode;
  onDragStart?: (event: DragStartEvent) => void;
  onDragOver?: (event: DragOverEvent) => void;
  onDragEnd?: (event: DragEndEvent) => void;
}
