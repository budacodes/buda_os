"use client";

import {
  DndContext,
  closestCenter,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useEffect, useState } from "react";

import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

type Card = {
  id: string;
  text: string;
};

function generateId(): string {
  return Math.random().toString(36).substring(2, 9);
}

function SortableCard({
  card,
  onUpdate,
  onRemove,
}: {
  card: Card;
  onUpdate: (id: string, text: string) => void;
  onRemove: (id: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className='bg-zinc-700 p-2 rounded flex items-center gap-2'>
      {/* HANDLE */}
      <div
        {...attributes}
        {...listeners}
        className='cursor-grab active:cursor-grabbing text-zinc-400 px-1'>
        ☰
      </div>

      {/* INPUT */}
      <input
        value={card.text}
        onChange={(e) => onUpdate(card.id, e.target.value)}
        className='bg-transparent flex-1 outline-none text-sm'
      />

      {/* REMOVE */}
      <button
        onClick={() => onRemove(card.id)}
        className='text-red-400 hover:text-red-300'>
        ✕
      </button>
    </div>
  );
}

export function ReactApp() {
  const [cards, setCards] = useState<Card[]>(() => {
    if (typeof window === "undefined") return [];

    try {
      const saved = localStorage.getItem("react-lab");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [input, setInput] = useState<string>("");
  const [activeId, setActiveId] = useState<string | null>(
    null,
  );

  // 💾 persistência
  useEffect(() => {
    try {
      localStorage.setItem(
        "react-lab",
        JSON.stringify(cards),
      );
    } catch {}
  }, [cards]);

  // 🟣 drag start
  function handleDragStart(event: DragStartEvent) {
    setActiveId(event.active.id as string);
  }

  // 🟣 drag end
  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    setActiveId(null);

    if (!over || active.id === over.id) return;

    setCards((items) => {
      const oldIndex = items.findIndex(
        (i) => i.id === active.id,
      );
      const newIndex = items.findIndex(
        (i) => i.id === over.id,
      );

      return arrayMove(items, oldIndex, newIndex);
    });
  }

  // ➕ add
  function addCard() {
    if (!input.trim()) return;

    setCards((prev) => [
      { id: generateId(), text: input },
      ...prev,
    ]);

    setInput("");
  }

  // ❌ remove
  function removeCard(id: string) {
    setCards((prev) => prev.filter((c) => c.id !== id));
  }

  // ✏️ update
  function updateCard(id: string, text: string) {
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, text } : c)),
    );
  }

  return (
    <div className='text-white flex flex-col gap-3 h-full overflow-hidden'>
      {/* HEADER */}
      <div className='flex justify-between items-center'>
        <h1 className='text-sm font-semibold'>
          React State Lab
        </h1>

        <span className='text-xs text-zinc-400'>
          {cards.length}{" "}
          {cards.length > 1 ? "items" : "item"}
        </span>
      </div>

      {/* INPUT */}
      <div className='flex gap-2'>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='Digite algo...'
          className='flex-1 px-2 py-1 bg-zinc-700 rounded outline-none'
        />

        <button
          onClick={addCard}
          className='px-3 py-1 bg-purple-600 rounded hover:bg-purple-500 transition'>
          Add
        </button>
      </div>

      {/* LISTA */}
      <div className='flex-1 overflow-auto pr-1'>
        <DndContext
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}>
          <SortableContext
            items={cards.map((c) => c.id)}
            strategy={verticalListSortingStrategy}>
            <div className='flex flex-col gap-2'>
              {cards.map((card) => (
                <SortableCard
                  key={card.id}
                  card={card}
                  onUpdate={updateCard}
                  onRemove={removeCard}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
