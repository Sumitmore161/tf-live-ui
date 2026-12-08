"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null

  const pages = Array.from({ length: totalPages }, (_, i) => i)

  // Show first page, last page, current page, and adjacent pages
  const getVisiblePages = () => {
    const visible = new Set<number>()
    const maxVisible = 5

    // Always show first and last
    visible.add(0)
    visible.add(totalPages - 1)

    // Show current page and adjacent
    for (let i = Math.max(0, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      visible.add(i)
    }

    // If we have space, add more adjacent pages
    const visibleArray = Array.from(visible).sort((a, b) => a - b)
    if (visibleArray.length < maxVisible) {
      // Add more pages around current
      let left = currentPage - 2
      let right = currentPage + 2
      while (visibleArray.length < maxVisible && (left >= 0 || right < totalPages)) {
        if (left >= 0) {
          visible.add(left)
          left--
        }
        if (visibleArray.length >= maxVisible) break
        if (right < totalPages) {
          visible.add(right)
          right++
        }
      }
    }

    return Array.from(visible).sort((a, b) => a - b)
  }

  const visiblePages = getVisiblePages()

  return (
    <nav className="flex items-center justify-center gap-2 mt-8" aria-label="Pagination">
      {/* Previous button */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 0}
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      {/* Page numbers */}
      <div className="flex items-center gap-1">
        {visiblePages.map((page, index) => {
          const prevPage = visiblePages[index - 1]
          const showEllipsis = prevPage !== undefined && page - prevPage > 1

          return (
            <span key={page} className="flex items-center gap-1">
              {showEllipsis && (
                <span className="px-2 text-muted-foreground">...</span>
              )}
              <Button
                variant={page === currentPage ? "default" : "outline"}
                size="sm"
                className="h-9 w-9 px-0"
                onClick={() => onPageChange(page)}
                aria-label={`Page ${page + 1}`}
                aria-current={page === currentPage ? "page" : undefined}
              >
                {page + 1}
              </Button>
            </span>
          )
        })}
      </div>

      {/* Next button */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages - 1}
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>

      {/* Page info */}
      <span className="text-sm text-muted-foreground ml-4 hidden sm:block">
        Page {currentPage + 1} of {totalPages}
      </span>
    </nav>
  )
}