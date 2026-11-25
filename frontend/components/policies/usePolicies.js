"use client";

import { useEffect, useMemo, useState } from "react";
import { TanStack, useTable } from "@via-ds/components/table";
import { POLICY_COLUMNS } from "@/components/policies/policyColumns";
import { useMigrationData } from "@/lib/MigrationDataContext";
import { ALL, SORT_OPTIONS, applyFilters, toPolicyRow } from "@/lib/policyModel";

export const PAGE_SIZE = 15;

const distinct = (rows, key) => [...new Set(rows.map((row) => row[key]).filter(Boolean))].sort();
const sum = (rows, key) => rows.reduce((total, row) => total + (row[key] ?? 0), 0);

/**
 * State for the Policies tab: search, per-column filters (product, status, issue year, face amount),
 * sorting, pagination, headline totals and the selected policy.
 * Search and filters narrow the rows first, the table sorts them, then one page of PAGE_SIZE is shown.
 */
export function usePolicies() {
  const { live, isLoading } = useMigrationData();
  const [search, setSearch] = useState("");
  const [product, setProduct] = useState(ALL);
  const [status, setStatus] = useState(ALL);
  const [year, setYear] = useState(ALL);
  const [amount, setAmount] = useState(ALL);
  const [sorting, setSorting] = useState([{ id: "policyId", desc: false }]);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const rows = useMemo(() => live.map(toPolicyRow), [live]);
  const products = useMemo(() => distinct(rows, "productType"), [rows]);
  const statuses = useMemo(() => distinct(rows, "status"), [rows]);
  const years = useMemo(() => distinct(rows, "issueYear"), [rows]);

  const filters = useMemo(
    () => ({ search, product, status, year, amount }),
    [search, product, status, year, amount]
  );
  const filtered = useMemo(() => applyFilters(rows, filters), [rows, filters]);

  // Options for the pill filters, each with the count it would give under the other active filters.
  const productOptions = useMemo(() => {
    const scope = applyFilters(rows, filters, "product");
    return products.map((id) => ({ id, label: id, count: scope.filter((r) => r.productType === id).length }));
  }, [rows, filters, products]);
  const statusOptions = useMemo(() => {
    const scope = applyFilters(rows, filters, "status");
    return statuses.map((id) => ({ id, label: id, count: scope.filter((r) => r.status === id).length }));
  }, [rows, filters, statuses]);

  const table = useTable({
    data: filtered,
    columns: POLICY_COLUMNS,
    state: { sorting },
    onSortingChange: setSorting,
    getSortedRowModel: TanStack.getSortedRowModel(),
  });

  // Back to the first page whenever the filtered set changes.
  useEffect(() => {
    setPage(1);
  }, [search, product, status, year, amount]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const sortedRows = table.getRowModel().rows;
  const pageRows = sortedRows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const totals = useMemo(
    () => ({ faceAmount: sum(filtered, "faceAmount"), annualPremium: sum(filtered, "annualPremium") }),
    [filtered]
  );

  const selectedPolicy = useMemo(() => live.find((doc) => doc._id === selectedId) ?? null, [live, selectedId]);
  const activeFilterCount = [search.trim() !== "", product !== ALL, status !== ALL, year !== ALL, amount !== ALL].filter(
    Boolean
  ).length;
  const hasFilters = activeFilterCount > 0;
  const sortBy = sorting[0]?.id ?? SORT_OPTIONS[0].id;
  const isSortDescending = sorting[0]?.desc ?? false;
  const allNotValidated = rows.length > 0 && rows.every((row) => row.dataQuality === "not_validated");

  const handleClearFilters = () => {
    setSearch("");
    setProduct(ALL);
    setStatus(ALL);
    setYear(ALL);
    setAmount(ALL);
  };
  const handleToggleFilters = () => setIsFiltersOpen((isOpen) => !isOpen);
  const handleSortByChange =(id) => setSorting([{ id, desc: isSortDescending }]);
  const handleToggleSortDirection = () => setSorting([{ id: sortBy, desc: !isSortDescending }]);
  const handleSelectPolicy = (row) => setSelectedId(row.id);
  const handleDrawerOpenChange = (isOpen) => {
    if (!isOpen) setSelectedId(null);
  };

  return {
    isLoading,
    table,
    pageRows,
    currentPage,
    totalCount: rows.length,
    visibleCount: filtered.length,
    totals,
    productOptions,
    statusOptions,
    years,
    activeFilterCount,
    isFiltersOpen,
    sortBy,
    isSortDescending,
    search,
    product,
    status,
    year,
    amount,
    hasFilters,
    allNotValidated,
    selectedPolicy,
    setSearch,
    setProduct,
    setStatus,
    setYear,
    setAmount,
    setPage,
    handleClearFilters,
    handleToggleFilters,
    handleSortByChange,
    handleToggleSortDirection,
    handleSelectPolicy,
    handleDrawerOpenChange,
  };
}
