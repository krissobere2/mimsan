const PAGE_SIZE = 10;

// Clamps the requested page into range and works out the LIMIT/OFFSET plus
// the "Showing X-Y of N" numbers from a single total row count.
export const getPagination = (requestedPage, totalCount) => {
    const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
    const currentPage = Math.min(Math.max(1, requestedPage || 1), totalPages);
    const offset = (currentPage - 1) * PAGE_SIZE;
    const from = totalCount === 0 ? 0 : offset + 1;
    const to = Math.min(offset + PAGE_SIZE, totalCount);

    return { pageSize: PAGE_SIZE, currentPage, totalPages, offset, from, to, totalCount };
};
