'use client';

import React, { useEffect, useState } from 'react';
import { useDndContext } from './DndContext';

interface DroppableProps {
  id: string;
  type: string;
  accepts?: string[];
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  as?: React.ElementType;
}

export function Droppable({ id, type, accepts, children, className, style, as: Component = 'div' }: DroppableProps) {
  const ctx = useDndContext();
  const [isOver, setIsOver] = useState(false);

  useEffect(() => {
    ctx.registerDroppable(id, type);
    return () => { ctx.unregisterDroppable(id); };
  }, [id, type, ctx]);

  // Track over state from context
  useEffect(() => {
    setIsOver(ctx.overId === id);
  }, [ctx.overId, id]);

  const isAccepting = !accepts || !ctx.activeType || accepts.includes(ctx.activeType);

  return (
    <Component
      data-dnd-droppable={id}
      data-dnd-type={type}
      className={className}
      style={{
        ...style,
        ...(isOver && isAccepting ? { outline: '2px dashed #3b82f6', outlineOffset: '-2px', background: 'rgba(59,130,246,0.05)' } : {}),
      }}
    >
      {children}
    </Component>
  );
}
