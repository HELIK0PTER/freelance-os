'use client'

import { ReactNode, useState, useCallback, useRef } from 'react'
import { createPortal } from 'react-dom'
import { MaterialIcon } from '@/components/ui/MaterialIcon'
import {
  DragDropContext,
  Droppable,
  Draggable,
  type DropResult,
  type DraggableProvided,
  type DraggableStateSnapshot,
} from '@hello-pangea/dnd'

/* ─── Types ───────────────────────────────────── */

export interface DndColumnDef {
  id: string
  title: string
  /** Optional per-column background colour (e.g. prospection pipeline) */
  accent?: string
}

export interface DndItem {
  id: string
  status: string
}

export interface SortOption<T> {
  label: string
  key: keyof T
  order: string[]
}

interface DndKanbanBoardProps<T extends DndItem> {
  columns: DndColumnDef[]
  items: T[]
  layout?: 'grid' | 'scroll'
  gridColumns?: number
  /** Called after a successful drop — should call the server action */
  onStatusChange: (itemId: string, newStatus: string) => Promise<void>
  /** Render function for each card */
  renderCard: (item: T) => ReactNode
  /** Optional render for extra content inside a column (e.g. ConversionPanel) */
  renderColumnExtra?: (columnId: string, items: T[]) => ReactNode
  /** Optional sort toggle — sorts cards within each column by a field */
  sortOptions?: SortOption<T>
  /** Called after a same-column reorder — should persist positions to the server */
  onReorder?: (orderedIds: string[]) => Promise<void>
  emptyMessage?: string
}

/* ─── Portal wrapper for dragged items ────────── */

function PortalAwareDraggable({
  provided,
  snapshot,
  children,
}: {
  provided: DraggableProvided
  snapshot: DraggableStateSnapshot
  children: ReactNode
}) {
  const child = (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      style={{
        ...provided.draggableProps.style,
        ...(snapshot.isDragging ? { zIndex: 9999 } : {}),
      }}
    >
      <div
        style={
          snapshot.isDragging
            ? {
                transition: 'none',
                transform: 'none',
                boxShadow: '0 12px 40px rgba(31,38,135,0.18)',
              }
            : undefined
        }
      >
        {children}
      </div>
    </div>
  )

  // When dragging, portal the element to document.body to escape
  // parents with backdrop-filter/transform that break position:fixed
  if (snapshot.isDragging) {
    return createPortal(child, document.body)
  }

  return child
}

/* ─── Component ───────────────────────────────── */

export function DndKanbanBoard<T extends DndItem>({
  columns,
  items: initialItems,
  layout = 'scroll',
  gridColumns = 4,
  onStatusChange,
  onReorder,
  renderCard,
  renderColumnExtra,
  sortOptions,
  emptyMessage = 'Vide',
}: DndKanbanBoardProps<T>) {
  const [items, setItems] = useState<T[]>(initialItems)
  const [sortActive, setSortActive] = useState(false)
  const byStatusRef = useRef<Record<string, T[]>>({})

  const grouped = useCallback(() => {
    const map: Record<string, T[]> = {}
    for (const col of columns) map[col.id] = []
    for (const item of items) {
      const key = item.status ?? columns[0].id
      if (map[key]) map[key].push(item)
      else if (columns[0]) map[columns[0].id].push(item)
    }
    if (sortActive && sortOptions) {
      for (const colId of Object.keys(map)) {
        map[colId].sort((a, b) => {
          const aVal = String((a as Record<string, unknown>)[sortOptions.key as string] ?? '')
          const bVal = String((b as Record<string, unknown>)[sortOptions.key as string] ?? '')
          const aIdx = sortOptions.order.indexOf(aVal)
          const bIdx = sortOptions.order.indexOf(bVal)
          return (aIdx === -1 ? Infinity : aIdx) - (bIdx === -1 ? Infinity : bIdx)
        })
      }
    }
    return map
  }, [items, columns, sortActive, sortOptions])

  const byStatus = grouped()
  byStatusRef.current = byStatus

  const handleDragEnd = useCallback(
    async (result: DropResult) => {
      const { source, destination, draggableId } = result
      if (!destination) return
      if (
        source.droppableId === destination.droppableId &&
        source.index === destination.index
      )
        return

      // ── Intra-colonne : réordonnancement ───────────────────────────────────
      if (source.droppableId === destination.droppableId) {
        const oldColItems = [...byStatusRef.current[source.droppableId]]
        const newColItems = [...oldColItems]
        const [moved] = newColItems.splice(source.index, 1)
        newColItems.splice(destination.index, 0, moved)

        // Optimistic update
        setItems((prev) => [
          ...prev.filter((item) => item.status !== source.droppableId),
          ...newColItems,
        ])

        if (onReorder) {
          try {
            await onReorder(newColItems.map((item) => item.id))
          } catch {
            // Revert
            setItems((prev) => [
              ...prev.filter((item) => item.status !== source.droppableId),
              ...oldColItems,
            ])
          }
        }
        return
      }

      // ── Inter-colonne : changement de statut + position ───────────────────
      const newStatus = destination.droppableId

      // Calcul des nouveaux ordres avant la mise à jour optimiste
      const movedItem = byStatusRef.current[source.droppableId][source.index]
      const destColAfter = [...byStatusRef.current[destination.droppableId]]
      destColAfter.splice(destination.index, 0, { ...movedItem, status: newStatus })
      const newDestOrder = destColAfter.map((i) => i.id)

      const newSrcOrder = byStatusRef.current[source.droppableId]
        .filter((i) => i.id !== draggableId)
        .map((i) => i.id)

      // Optimistic update — insère à la bonne position visuelle
      setItems((prev) => {
        const withoutMoved = prev.filter((i) => i.id !== draggableId)
        const updatedItem = { ...prev.find((i) => i.id === draggableId)!, status: newStatus }
        const destItems = withoutMoved.filter((i) => i.status === newStatus)

        if (destination.index >= destItems.length) {
          return [...withoutMoved, updatedItem]
        }

        const insertBefore = destItems[destination.index]
        const insertIdx = withoutMoved.findIndex((i) => i.id === insertBefore.id)
        return [
          ...withoutMoved.slice(0, insertIdx),
          updatedItem,
          ...withoutMoved.slice(insertIdx),
        ]
      })

      try {
        await onStatusChange(draggableId, newStatus)
        if (onReorder) {
          const calls = [onReorder(newDestOrder)]
          if (newSrcOrder.length > 0) calls.push(onReorder(newSrcOrder))
          await Promise.all(calls)
        }
      } catch {
        setItems((prev) =>
          prev.map((item) =>
            item.id === draggableId
              ? { ...item, status: source.droppableId }
              : item
          )
        )
      }
    },
    [onStatusChange, onReorder]
  )

  const gridClass =
    gridColumns === 2
      ? 'grid grid-cols-1 md:grid-cols-2 gap-4'
      : gridColumns === 3
        ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'
        : 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4'

  const containerClass =
    layout === 'grid' ? `${gridClass} p-2` : 'flex gap-4 overflow-x-auto p-2'

  return (
    <>
      {sortOptions && (
        <div className="flex justify-end mb-3">
          <button
            onClick={() => setSortActive((prev) => !prev)}
            className={`btn-glass flex items-center gap-1.5 text-xs px-3 py-1.5 transition-all duration-200 ${
              sortActive
                ? 'bg-[rgba(99,179,237,0.15)] border-[rgba(99,179,237,0.3)] text-[rgba(99,179,237,0.9)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <MaterialIcon name="sort" size={14} />
            {sortOptions.label}
          </button>
        </div>
      )}
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className={containerClass}>
        {columns.map((col) => (
          <Droppable key={col.id} droppableId={col.id}>
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`rounded-2xl p-4 min-w-[260px] flex-shrink-0 transition-colors duration-200 ${
                  !col.accent ? 'bg-transparent border border-[var(--glass-border)]' : ''
                } ${snapshot.isDraggingOver ? 'ring-2 ring-[rgba(99,179,237,0.4)]' : ''}`}
                style={
                  col.accent
                    ? {
                        background: col.accent,
                        border: '1px solid var(--glass-border)',
                      }
                    : undefined
                }
              >
                {/* Column header */}
                <div className="flex items-center justify-between mb-3">
                  <h3 className="heading-section text-[13px]">{col.title}</h3>
                  <span className="badge-glass bg-[var(--glass-bg)] border border-[var(--glass-border)] text-[var(--text-tertiary)] text-[10px]">
                    {byStatus[col.id]?.length ?? 0}
                  </span>
                </div>

                {/* Cards */}
                <div className="space-y-2 min-h-[40px]">
                  {byStatus[col.id]?.map((item, index) => (
                    <Draggable
                      key={item.id}
                      draggableId={item.id}
                      index={index}
                    >
                      {(dragProvided, dragSnapshot) => (
                        <PortalAwareDraggable
                          provided={dragProvided}
                          snapshot={dragSnapshot}
                        >
                          {renderCard(item)}
                        </PortalAwareDraggable>
                      )}
                    </Draggable>
                  ))}

                  {provided.placeholder}

                  {(!byStatus[col.id] || byStatus[col.id].length === 0) && (
                    <p className="text-[var(--text-tertiary)] text-xs text-center py-6">
                      {emptyMessage}
                    </p>
                  )}
                </div>

                {/* Optional extra content per column */}
                {renderColumnExtra?.(col.id, byStatus[col.id] ?? [])}
              </div>
            )}
          </Droppable>
        ))}
      </div>
    </DragDropContext>
    </>
  )
}
