'use client';

import React, { useEffect } from 'react';
import { useDndContext } from './DndContext';

interface DraggableProps {
  id: string;
  type: string;
  data?: Record<string, unknown>;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  disabled?: boolean;
  as?: React.ElementType;
}

export function Draggable({ id, type, data = {}, children, className, style, disabled, as: Component = 'div' }: DraggableProps) {
  const ctx = useDndContext();

  useEffect(() => {
    if (!disabled) {
      ctx.registerDraggable(id, type, data);
    }
    return () => { ctx.unregisterDraggable(id); };
  }, [id, type, JSON.stringify(data), disabled, ctx]);

  if (disabled) {
    return <Component className={className} style={style}>{children}</Component>;
  }

  return (
    <Component
      data-dnd-id={id}
      draggable
      className={className}
      style={{ cursor: 'grab', ...style }}
    >
      {children}
    </Component>
  );
}
