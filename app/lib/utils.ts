/**
 * @link https://github.com/vercel/next-learn/blob/main/dashboard/final-example/app/lib/utils.ts#L38
 */
export const generatePagination = (currentPage: number, totalPages: number): Array<number | null> => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => { return i + 1; });
  }

  if (currentPage <= 4) {
    return [
      1,
      2,
      3,
      4,
      5,
      null,
      totalPages,
    ];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      null,
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    null,
    currentPage - 1,
    currentPage,
    currentPage + 1,
    null,
    totalPages,
  ];
};