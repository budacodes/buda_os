"use client";

import {
  DndContext,
  closestCenter,
  type DragEndEvent,
} from "@dnd-kit/core";

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";
import { Edit, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { MdDragIndicator } from "react-icons/md";

/* ================= TYPES ================= */

type Card = {
  id: string;
  text: string;
};

type Column = {
  id: string;
  title: string;
  cards: Card[];
};

/* ================= UTILS ================= */

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

const STORAGE_KEY = "zenban";

/* ================= SORTABLE CARD ================= */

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
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className='bg-zinc-700 p-2 rounded flex items-center gap-2'>
      <div
        {...attributes}
        {...listeners}
        className='cursor-grab text-zinc-400'>
        <MdDragIndicator size={16} />
      </div>

      <input
        value={card.text}
        onChange={(e) => onUpdate(card.id, e.target.value)}
        className='bg-transparent flex-1 outline-none text-sm'
      />

      <button
        onClick={() => onRemove(card.id)}
        className='text-red-400'>
        <X size={16} />
      </button>
    </div>
  );
}

/* ================= COLUMN ================= */

function ColumnView({
  column,
  addCard,
  updateCard,
  removeCard,
  updateColumnTitle,
}: {
  column: Column;
  addCard: (text: string) => void;
  updateCard: (id: string, text: string) => void;
  removeCard: (id: string) => void;
  updateColumnTitle: (title: string) => void;
}) {
  const [input, setInput] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState("");

  return (
    <div className='bg-zinc-800 p-3 rounded w-72 flex flex-col gap-2'>
      <div className='flex items-center gap-2 group'>
        {isEditing ? (
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => {
              if (title.trim()) {
                updateColumnTitle(title);
              }
              setIsEditing(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                if (title.trim()) {
                  updateColumnTitle(title);
                }
                setIsEditing(false);
              }
              if (e.key === "Escape") {
                setTitle(column.title);
                setIsEditing(false);
              }
            }}
            className='bg-transparent font-bold outline-none'
          />
        ) : (
          <span className='font-bold'>{column.title}</span>
        )}

        <Edit
          size={16}
          className='opacity-0 text-white group-hover:opacity-100 cursor-pointer'
          onClick={() => {
            setTitle(column.title);
            setIsEditing(true);
          }}
        />
      </div>

      <div className='flex gap-1'>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='Novo card'
          className='flex-1 px-2 py-1 bg-zinc-700 rounded text-sm'
        />

        <button
          onClick={() => {
            if (!input.trim()) return;
            addCard(input);
            setInput("");
          }}
          className={`px-2 bg-purple-600 rounded ${input.trim() ? "hover:bg-purple-700" : "opacity-50 cursor-not-allowed"}`}>
          <Plus size={16} />
        </button>
      </div>

      <SortableContext
        items={column.cards.map((c) => c.id)}
        strategy={verticalListSortingStrategy}>
        <div className='flex flex-col gap-2'>
          {column.cards.map((card) => (
            <SortableCard
              key={card.id}
              card={card}
              onUpdate={updateCard}
              onRemove={removeCard}
            />
          ))}
        </div>
      </SortableContext>
    </div>
  );
}

/* ================= ADD COLUMN ================= */

function AddColumn({
  onAdd,
}: {
  onAdd: (title: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");

  function handleAdd() {
    if (!value.trim()) return;

    onAdd(value);
    setValue("");
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className='min-w-[200px] text-zinc-400 hover:text-white text-left'>
        + Nova coluna
      </button>
    );
  }

  return (
    <div className='min-w-[250px] bg-zinc-800 p-2 rounded flex flex-col gap-2'>
      <input
        autoFocus
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder='Nome da coluna'
        className='px-2 py-1 bg-zinc-700 rounded outline-none text-sm'
        onKeyDown={(e) => {
          if (e.key === "Enter") handleAdd();
          if (e.key === "Escape") setOpen(false);
        }}
      />

      <div className='flex gap-2'>
        <button
          onClick={handleAdd}
          className='px-2 py-1 bg-purple-600 rounded text-sm'>
          Adicionar
        </button>

        <button
          onClick={() => setOpen(false)}
          className='text-zinc-400 text-sm'>
          Cancelar
        </button>
      </div>
    </div>
  );
}

/* ================= MAIN ================= */

export function ReactApp() {
  const [columns, setColumns] = useState<Column[]>(() => {
    if (typeof window === "undefined") return [];

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  /* ===== persistência ===== */
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(columns),
    );
  }, [columns]);

  /* ===== helpers ===== */

  function findColumnByCardId(cardId: string) {
    return columns.find((col) =>
      col.cards.some((c) => c.id === cardId),
    );
  }

  /* ===== drag ===== */

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const sourceCol = findColumnByCardId(
      active.id as string,
    );
    const targetCol = findColumnByCardId(over.id as string);

    if (!sourceCol || !targetCol) return;

    const sourceCard = sourceCol.cards.find(
      (c) => c.id === active.id,
    );

    if (!sourceCard) return;

    setColumns((prev) =>
      prev.map((col) => {
        if (col.id === sourceCol.id) {
          return {
            ...col,
            cards: col.cards.filter(
              (c) => c.id !== active.id,
            ),
          };
        }

        if (col.id === targetCol.id) {
          const index = col.cards.findIndex(
            (c) => c.id === over.id,
          );

          const newCards = [...col.cards];

          newCards.splice(
            index >= 0 ? index : newCards.length,
            0,
            sourceCard,
          );

          return {
            ...col,
            cards: newCards,
          };
        }

        return col;
      }),
    );
  }

  /* ===== actions ===== */

  function updateColumnTitle(
    columnId: string,
    title: string,
  ) {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId ? { ...col, title } : col,
      ),
    );
  }

  function addColumn(title: string) {
    setColumns((prev) => [
      ...prev,
      {
        id: generateId(),
        title,
        cards: [],
      },
    ]);
  }

  function addCard(columnId: string, text: string) {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? {
              ...col,
              cards: [
                ...col.cards,
                { id: generateId(), text },
              ],
            }
          : col,
      ),
    );
  }

  function updateCard(
    columnId: string,
    id: string,
    text: string,
  ) {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? {
              ...col,
              cards: col.cards.map((c) =>
                c.id === id ? { ...c, text } : c,
              ),
            }
          : col,
      ),
    );
  }

  function removeCard(columnId: string, id: string) {
    setColumns((prev) =>
      prev.map((col) =>
        col.id === columnId
          ? {
              ...col,
              cards: col.cards.filter((c) => c.id !== id),
            }
          : col,
      ),
    );
  }

  /* ===== UI ===== */

  return (
    <div className='text-white h-full flex flex-col gap-3'>
      <h1 className='text-sm font-semibold'>Tarefas</h1>

      <div className='flex gap-4 overflow-x-auto flex-1'>
        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}>
          {columns.map((col) => (
            <ColumnView
              key={col.id}
              column={col}
              addCard={(text) => addCard(col.id, text)}
              updateCard={(id, text) =>
                updateCard(col.id, id, text)
              }
              removeCard={(id) => removeCard(col.id, id)}
              updateColumnTitle={(title) =>
                updateColumnTitle(col.id, title)
              }
            />
          ))}
        </DndContext>

        <AddColumn onAdd={addColumn} />
      </div>
    </div>
  );
}
