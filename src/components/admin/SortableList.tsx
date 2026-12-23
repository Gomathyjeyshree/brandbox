"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Loader2 } from "lucide-react";

/** A vertical list whose order is saved as soon as an item is dropped. */
export function SortableList<T extends { id: string }>({
  items: initial,
  onReorder,
  render,
  disabled,
}: {
  items: T[];
  onReorder: (ids: string[]) => Promise<void>;
  render: (item: T) => React.ReactNode;
  disabled?: boolean;
}) {
  const [items, setItems] = useState(initial);
  const [sig, setSig] = useState(initial.map((i) => i.id + JSON.stringify(i)).join());
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));

  // Pick up fresh server data (after a toggle, delete or add) without losing a local drag.
  const nextSig = initial.map((i) => i.id + JSON.stringify(i)).join();
  if (nextSig !== sig) {
    setSig(nextSig);
    setItems(initial);
  }

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const next = arrayMove(items, items.findIndex((i) => i.id === active.id), items.findIndex((i) => i.id === over.id));
    setItems(next);
    setError(null);
    start(async () => {
      try {
        await onReorder(next.map((i) => i.id));
        router.refresh();
      } catch {
        setError("Could not save the new order. Please try again.");
        setItems(items);
      }
    });
  }

  return (
    <div>
      <div className="mb-2 flex h-5 items-center gap-2 text-xs text-mute" aria-live="polite">
        {pending ? <><Loader2 className="size-3.5 animate-spin" aria-hidden /> Saving order…</> : error ? <span className="text-red-600">{error}</span> : !disabled && "Drag the handle to change the order shown on the website."}
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          <ul className="grid gap-2">
            {items.map((it) => (
              <Row key={it.id} id={it.id} disabled={disabled}>
                {render(it)}
              </Row>
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </div>
  );
}

function Row({ id, children, disabled }: { id: string; children: React.ReactNode; disabled?: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });
  return (
    <li ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }} className={`flex items-center gap-3 rounded-2xl border bg-white p-3 ${isDragging ? "relative z-10 border-teal shadow-xl" : "border-line"}`}>
      {!disabled && (
        <button type="button" {...attributes} {...listeners} aria-label="Drag to reorder" className="cursor-grab rounded-lg p-1.5 text-mute hover:bg-paper active:cursor-grabbing">
          <GripVertical className="size-5" />
        </button>
      )}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">{children}</div>
    </li>
  );
}
