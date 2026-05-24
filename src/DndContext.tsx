'use client';

import React, { createContext, useCallback, useContext, useRef, useState, useEffect } from 'react';
import type { DragEndEvent, DragOverEvent, DragStartEvent, DndContextProps } from './types';

interface DndState {
  activeId: string | null;
  activeType: string | null;
  activeData: Record<string, unknown>;
  overId: string | null;
  overType: string | null;
}

interface DndContextValue extends DndState {
  registerDraggable: (id: string, type: string, data: Record<string, unknown>) => void;
  registerDroppable: (id: string, type: string) => void;
  unregisterDraggable: (id: string) => void;
  unregisterDroppable: (id: string) => void;
}

const DndContextInternal = createContext<DndContextValue | null>(null);

export function useDndContext(): DndContextValue {
  const ctx = useContext(DndContextInternal);
  if (!ctx) throw new Error('useDndContext must be used within <DndContext>');
  return ctx;
}

export function DndContext({ children, onDragStart, onDragOver, onDragEnd }: DndContextProps) {
  const [state, setState] = useState<DndState>({
    activeId: null,
    activeType: null,
    activeData: {},
    overId: null,
    overType: null,
  });

  const draggables = useRef<Map<string, { type: string; data: Record<string, unknown> }>>(new Map());
  const droppables = useRef<Map<string, string>>(new Map());
  const stateRef = useRef(state);
  const callbacksRef = useRef({ onDragStart, onDragOver, onDragEnd });
  stateRef.current = state;
  callbacksRef.current = { onDragStart, onDragOver, onDragEnd };

  const registerDraggable = useCallback((id: string, type: string, data: Record<string, unknown>) => {
    draggables.current.set(id, { type, data });
  }, []);

  const unregisterDraggable = useCallback((id: string) => {
    draggables.current.delete(id);
  }, []);

  const registerDroppable = useCallback((id: string, type: string) => {
    droppables.current.set(id, type);
  }, []);

  const unregisterDroppable = useCallback((id: string) => {
    droppables.current.delete(id);
  }, []);

  useEffect(() => {
    const onGlobalDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement;
      const id = target.getAttribute('data-dnd-id');
      if (!id) return;
      const draggable = draggables.current.get(id);
      if (!draggable) return;

      e.dataTransfer!.effectAllowed = 'move';
      e.dataTransfer!.setData('text/plain', id);

      const newState = { activeId: id, activeType: draggable.type, activeData: draggable.data, overId: null, overType: null };
      setState(newState);
      callbacksRef.current.onDragStart?.({ active: { id, type: draggable.type, data: draggable.data } });
    };

    const onGlobalDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.dataTransfer!.dropEffect = 'move';

      const target = e.target as HTMLElement;
      const droppableEl = target.closest('[data-dnd-droppable]') as HTMLElement | null;
      if (!droppableEl) return;

      const overId = droppableEl.getAttribute('data-dnd-droppable');
      const overType = droppables.current.get(overId!) ?? null;
      const s = stateRef.current;

      if (overId && overId !== s.overId) {
        setState(prev => ({ ...prev, overId, overType }));
        if (s.activeId) {
          callbacksRef.current.onDragOver?.({
            active: { id: s.activeId, type: s.activeType!, data: s.activeData },
            over: overId ? { id: overId, type: overType! } : null,
          });
        }
      }
    };

    const onGlobalDrop = (e: DragEvent) => {
      e.preventDefault();
      const s = stateRef.current;
      if (!s.activeId) return;

      const target = e.target as HTMLElement;
      const droppableEl = target.closest('[data-dnd-droppable]') as HTMLElement | null;
      const overId = droppableEl?.getAttribute('data-dnd-droppable') ?? s.overId;
      const overType = overId ? (droppables.current.get(overId) ?? null) : null;

      callbacksRef.current.onDragEnd?.({
        active: { id: s.activeId, type: s.activeType!, data: s.activeData },
        over: overId ? { id: overId, type: overType! } : null,
      });

      setState({ activeId: null, activeType: null, activeData: {}, overId: null, overType: null });
    };

    document.addEventListener('dragstart', onGlobalDragStart);
    document.addEventListener('dragover', onGlobalDragOver);
    document.addEventListener('drop', onGlobalDrop);

    return () => {
      document.removeEventListener('dragstart', onGlobalDragStart);
      document.removeEventListener('dragover', onGlobalDragOver);
      document.removeEventListener('drop', onGlobalDrop);
    };
  }, []);

  const value: DndContextValue = {
    ...state,
    registerDraggable,
    registerDroppable,
    unregisterDraggable,
    unregisterDroppable,
  };

  return (
    <DndContextInternal.Provider value={value}>
      {children}
    </DndContextInternal.Provider>
  );
}
