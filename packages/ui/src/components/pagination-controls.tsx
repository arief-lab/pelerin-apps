import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo } from "react";

import { Button } from "./button";

interface PaginationControlsProps {
  currentPage: number;
  onPageChange: (page: number) => void;
  totalPages: number;
}

function PaginationControls({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationControlsProps) {
  const pageNumbers = useMemo(() => {
    const delta = 2;
    const start = Math.max(1, currentPage - delta);
    const end = Math.min(totalPages, currentPage + delta);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [currentPage, totalPages]);

  const lastVisiblePage = pageNumbers.at(-1) ?? totalPages;

  return (
    <div className="flex items-center justify-center gap-1">
      <Button
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        size="sm"
        variant="outline"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      {(pageNumbers.at(0) ?? 0) > 1 && (
        <>
          <Button
            className="min-w-[2rem]"
            onClick={() => onPageChange(1)}
            size="sm"
            variant="outline"
          >
            1
          </Button>
          {(pageNumbers.at(0) ?? 0) > 2 && (
            <span className="px-1 text-muted-foreground">…</span>
          )}
        </>
      )}

      {pageNumbers.map((p) => (
        <Button
          className="min-w-[2rem]"
          key={p}
          onClick={() => onPageChange(p)}
          size="sm"
          variant={p === currentPage ? "default" : "outline"}
        >
          {p}
        </Button>
      ))}

      {lastVisiblePage < totalPages && (
        <>
          {lastVisiblePage < totalPages - 1 && (
            <span className="px-1 text-muted-foreground">…</span>
          )}
          <Button
            className="min-w-[2rem]"
            onClick={() => onPageChange(totalPages)}
            size="sm"
            variant="outline"
          >
            {totalPages}
          </Button>
        </>
      )}

      <Button
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        size="sm"
        variant="outline"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}

export type { PaginationControlsProps };
export { PaginationControls };
