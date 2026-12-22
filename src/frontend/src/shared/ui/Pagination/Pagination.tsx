import "./Pagination.sass";

interface PaginationProps {
  currentPage: number;
  total: number;
  limit: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

export const Pagination = ({
  currentPage,
  total,
  limit,
  onPageChange,
  isLoading = false,
}: PaginationProps) => {
  const totalPages = Math.ceil(total / limit);

  if (totalPages <= 1) {
    return null;
  }

  const getVisiblePages = () => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    if (currentPage <= 3) {
      return [1, 2, 3, 4, "dots", totalPages] as const;
    }

    if (currentPage >= totalPages - 2) {
      return [
        1,
        "dots",
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages,
      ] as const;
    }

    return [
      1,
      "dots",
      currentPage - 1,
      currentPage,
      currentPage + 1,
      "dots",
      totalPages,
    ] as const;
  };

  const startItem = (currentPage - 1) * limit + 1;
  const endItem = Math.min(currentPage * limit, total);

  return (
    <div className="Pagination">
      <div className="Pagination__Info">
        Показано{" "}
        <span>
          {startItem}–{endItem}
        </span>{" "}
        из <span>{total}</span>
      </div>

      <nav className="Pagination__Navigation" aria-label="Страницы">
        <button
          type="button"
          className="Pagination__Page Pagination__Page--Arrow"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1 || isLoading}
          aria-label="Предыдущая страница"
        >
          &#8249;
        </button>

        {getVisiblePages().map((page, index) =>
          page === "dots" ? (
            <span key={`dots-${index}`} className="Pagination__Dots">
              ...
            </span>
          ) : (
            <button
              key={page}
              type="button"
              className={`Pagination__Page ${
                currentPage === page ? "Pagination__Page--Active" : ""
              }`}
              onClick={() => onPageChange(page)}
              disabled={isLoading}
              aria-current={currentPage === page ? "page" : undefined}
            >
              {page}
            </button>
          ),
        )}

        <button
          type="button"
          className="Pagination__Page Pagination__Page--Arrow"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages || isLoading}
          aria-label="Следующая страница"
        >
          &#8250;
        </button>
      </nav>
    </div>
  );
};
