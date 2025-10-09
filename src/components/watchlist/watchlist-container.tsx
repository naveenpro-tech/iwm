"use client"

import { useState, useEffect } from "react"
import { WatchlistHeader } from "./watchlist-header"
import { WatchlistGrid } from "./watchlist-grid"
import { WatchlistList } from "./watchlist-list"
import { WatchlistEmptyState } from "./watchlist-empty-state"
import { WatchlistSkeleton } from "./watchlist-skeleton"
import { WatchlistToolbar } from "./watchlist-toolbar"
import { WatchlistStatistics } from "./watchlist-statistics"
import { BatchActionsBar } from "./batch-actions-bar"
import { useWatchlist } from "@/lib/hooks/useData"
import type { WatchlistItem, WatchStatus, SortOption, GroupByOption } from "./types"

export function WatchlistContainer() {
  const [activeStatus, setActiveStatus] = useState<WatchStatus | "all">("all")
  const [sortBy, setSortBy] = useState<SortOption>("dateAdded")
  const [groupBy, setGroupBy] = useState<GroupByOption | null>(null)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [isBatchMode, setIsBatchMode] = useState(false)

  // TODO: Get actual user ID from auth context
  const userId = "00000000-0000-0000-0000-000000000001"

  const { data: watchlistData, loading: isLoading, error, refetch } = useWatchlist(userId, {
    priority: activeStatus !== "all" ? activeStatus : undefined,
    sortBy: sortBy === "dateAdded" ? "added_date" : sortBy === "title" ? "title" : "release_date",
  })

  const items = watchlistData || []
  const [filteredItems, setFilteredItems] = useState<WatchlistItem[]>([])

  useEffect(() => {
    if (items.length > 0) {
      setFilteredItems(items as any)
    }
  }, [items])

  const handleStatusChange = (status: WatchStatus | "all") => {
    setActiveStatus(status)
  }

  const handleSortChange = (option: SortOption) => {
    setSortBy(option)
  }

  // Refetch when filters change
  useEffect(() => {
    refetch()
  }, [activeStatus, sortBy])

  const handleGroupByChange = (option: GroupByOption | null) => {
    setGroupBy(option)
  }

  const handleViewModeChange = (mode: "grid" | "list") => {
    setViewMode(mode)
  }

  const handleUpdateStatus = (itemId: string, newStatus: WatchStatus) => {
    setItems((prev) => prev.map((item) => (item.id === itemId ? { ...item, status: newStatus } : item)))
  }

  const handleUpdatePriority = (itemId: string, newPriority: "high" | "medium" | "low") => {
    setItems((prev) => prev.map((item) => (item.id === itemId ? { ...item, priority: newPriority } : item)))
  }

  const handleUpdateProgress = (itemId: string, newProgress: number) => {
    setItems((prev) => prev.map((item) => (item.id === itemId ? { ...item, progress: newProgress } : item)))
  }

  const handleRemoveItem = (itemId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== itemId))
    setSelectedItems((prev) => prev.filter((id) => id !== itemId))
  }

  const toggleItemSelection = (itemId: string) => {
    setSelectedItems((prev) => (prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]))
  }

  const toggleBatchMode = () => {
    setIsBatchMode((prev) => !prev)
    if (isBatchMode) {
      setSelectedItems([])
    }
  }

  const selectAllItems = () => {
    if (selectedItems.length === filteredItems.length) {
      setSelectedItems([])
    } else {
      setSelectedItems(filteredItems.map((item) => item.id))
    }
  }

  const handleBatchUpdateStatus = (newStatus: WatchStatus) => {
    setItems((prev) => prev.map((item) => (selectedItems.includes(item.id) ? { ...item, status: newStatus } : item)))
    setSelectedItems([])
    setIsBatchMode(false)
  }

  const handleBatchUpdatePriority = (newPriority: "high" | "medium" | "low") => {
    setItems((prev) =>
      prev.map((item) => (selectedItems.includes(item.id) ? { ...item, priority: newPriority } : item)),
    )
    setSelectedItems([])
    setIsBatchMode(false)
  }

  const handleBatchRemove = () => {
    setItems((prev) => prev.filter((item) => !selectedItems.includes(item.id)))
    setSelectedItems([])
    setIsBatchMode(false)
  }

  if (isLoading) {
    return <WatchlistSkeleton />
  }

  return (
    <div className="min-h-screen bg-[#1A1A1A] text-[#E0E0E0] pb-20">
      <WatchlistHeader activeStatus={activeStatus} onStatusChange={handleStatusChange} />

      {items.length === 0 ? (
        <WatchlistEmptyState activeStatus={activeStatus} />
      ) : filteredItems.length === 0 ? (
        <WatchlistEmptyState activeStatus={activeStatus} isFiltered />
      ) : (
        <div className="container mx-auto px-4 py-6">
          <WatchlistStatistics items={items} />

          <WatchlistToolbar
            totalItems={filteredItems.length}
            viewMode={viewMode}
            sortBy={sortBy}
            groupBy={groupBy}
            isBatchMode={isBatchMode}
            onViewModeChange={handleViewModeChange}
            onSortChange={handleSortChange}
            onGroupByChange={handleGroupByChange}
            onToggleBatchMode={toggleBatchMode}
            onSelectAll={selectAllItems}
            selectedCount={selectedItems.length}
          />

          {viewMode === "grid" ? (
            <WatchlistGrid
              items={filteredItems}
              groupBy={groupBy}
              isBatchMode={isBatchMode}
              selectedItems={selectedItems}
              onUpdateStatus={handleUpdateStatus}
              onUpdatePriority={handleUpdatePriority}
              onUpdateProgress={handleUpdateProgress}
              onRemoveItem={handleRemoveItem}
              onToggleSelection={toggleItemSelection}
            />
          ) : (
            <WatchlistList
              items={filteredItems}
              groupBy={groupBy}
              isBatchMode={isBatchMode}
              selectedItems={selectedItems}
              onUpdateStatus={handleUpdateStatus}
              onUpdatePriority={handleUpdatePriority}
              onUpdateProgress={handleUpdateProgress}
              onRemoveItem={handleRemoveItem}
              onToggleSelection={toggleItemSelection}
            />
          )}

          {isBatchMode && selectedItems.length > 0 && (
            <BatchActionsBar
              selectedCount={selectedItems.length}
              onUpdateStatus={handleBatchUpdateStatus}
              onUpdatePriority={handleBatchUpdatePriority}
              onRemove={handleBatchRemove}
              onCancel={() => {
                setSelectedItems([])
                setIsBatchMode(false)
              }}
            />
          )}
        </div>
      )}
    </div>
  )
}
