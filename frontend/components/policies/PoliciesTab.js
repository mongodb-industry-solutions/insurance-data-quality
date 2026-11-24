"use client";

import { Badge } from "@via-ds/components/badge";
import { Button } from "@via-ds/components/button";
import { Card } from "@via-ds/components/card";
import { Pagination } from "@via-ds/components/pagination";
import { SearchField } from "@via-ds/components/search-field";
import { Select, SelectItem } from "@via-ds/components/select";
import { Cell, HeaderCell, HeaderRow, Row, TanStack, Table, TableBody, TableHead } from "@via-ds/components/table";
import { Body, Description, H2, H4, Label } from "@via-ds/components/typography";
import { Icon } from "@via-ds/icons";
import FilterPills from "@/components/policies/FilterPills";
import PolicyDrawer from "@/components/policies/PolicyDrawer";
import { PAGE_SIZE, usePolicies } from "@/components/policies/usePolicies";
import StatTile from "@/components/shared/StatTile";
import { ALL, AMOUNT_BANDS, SORT_OPTIONS, formatCompact, statusVariant } from "@/lib/policyModel";

const STATUS_DOT = {
  success: "var(--via-color-green-500)",
  error: "var(--via-color-icon-accent-red)",
  warning: "var(--via-color-icon-accent-yellow)",
  status: "var(--via-color-border-secondary)",
};
const getStatusDot = (status) => STATUS_DOT[statusVariant(status)];

const asOptions = (values) => values.map((value) => ({ id: value, label: value }));
const sumCounts = (options) => options.reduce((total, option) => total + option.count, 0);

/** Dropdown for a column with many values. `options` are { id, label }; an "All" entry is added first. */
function ColumnSelect({ label, allLabel, value, options, onChange }) {
  return (
    <div className="min-w-[200px] max-w-[280px] flex-1">
      <Select label={label} selectedKey={value} onSelectionChange={(key) => onChange(String(key))}>
        <SelectItem id={ALL}>{allLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.id} id={option.id}>
            {option.label}
          </SelectItem>
        ))}
      </Select>
    </div>
  );
}

/**
 * Collapsible filter section that sits inside the Policies card: a slim toggle bar that opens to
 * search, status and product pills, issue year and face amount.
 */
function FilterPanel({ policies }) {
  return (
    <div className="rounded-xl" style={{ backgroundColor: "var(--via-color-background-secondary)" }}>
      <div className="flex items-center justify-between gap-3 px-4 py-2">
        <button
          type="button"
          onClick={policies.handleToggleFilters}
          aria-expanded={policies.isFiltersOpen}
          aria-controls="policy-filters"
          className="flex cursor-pointer items-center gap-2 py-1"
        >
          <Icon glyph={policies.isFiltersOpen ? "CaretDown" : "CaretRight"} size="small" />
          <H4>Filters</H4>
          {policies.activeFilterCount > 0 && <Badge variant="info">{policies.activeFilterCount} active</Badge>}
        </button>
        {policies.hasFilters && <Button onPress={policies.handleClearFilters}>Clear all</Button>}
      </div>

      {policies.isFiltersOpen && (
        <div id="policy-filters" className="flex flex-col gap-5 px-4 pb-5 pt-1">
          <SearchField
            label="Search"
            placeholder="Policy ID, legacy number or insured ID"
            value={policies.search}
            onChange={policies.setSearch}
            onClear={() => policies.setSearch("")}
          />
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <FilterPills
              label="Status"
              allLabel="All"
              value={policies.status}
              options={policies.statusOptions}
              totalCount={sumCounts(policies.statusOptions)}
              onChange={policies.setStatus}
              getDotColor={getStatusDot}
            />
            <FilterPills
              label="Product"
              allLabel="All"
              value={policies.product}
              options={policies.productOptions}
              totalCount={sumCounts(policies.productOptions)}
              onChange={policies.setProduct}
            />
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <ColumnSelect
              label="Issue year"
              allLabel="All years"
              value={policies.year}
              options={asOptions(policies.years)}
              onChange={policies.setYear}
            />
            <ColumnSelect
              label="Face amount"
              allLabel="Any amount"
              value={policies.amount}
              options={AMOUNT_BANDS}
              onChange={policies.setAmount}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Policies tab: the clean, live data. Headline totals, then one card with the title, ordering,
 * a collapsible filter section, a sortable table of PAGE_SIZE policies per page, and a read-only
 * detail drawer on row select. `onNavigate` switches the app tab by id.
 */
export default function PoliciesTab({ onNavigate }) {
  const policies = usePolicies();
  const { table } = policies;
  const scope = policies.hasFilters ? "Matching the filters" : "All live policies";

  if (!policies.isLoading && policies.totalCount === 0) {
    return (
      <Card className="flex flex-col items-start gap-3 p-8">
        <Label>Live policies</Label>
        <H2>No live policies yet</H2>
        <Body>Policies appear here once the migration has run and rows have passed the checks.</Body>
        <Button variant="primary" onPress={() => onNavigate("ingestion")}>
          Go to Ingestion
        </Button>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <section aria-label="Totals" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatTile label="Policies" value={policies.visibleCount} note={scope} />
        <StatTile label="Total face amount" value={formatCompact(policies.totals.faceAmount)} note={scope} />
        <StatTile label="Total annual premium" value={formatCompact(policies.totals.annualPremium)} note={scope} />
      </section>

      <Card className="flex flex-col gap-4 p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <H2>Policies</H2>
            <Description>
              {policies.allNotValidated
                ? "Data-quality rules are designed but not built yet, so no policy is validated. "
                : ""}
              Select a row for details.
            </Description>
          </div>
          <div className="flex items-end gap-2">
            <div className="min-w-[200px]">
              <Select
                label="Order by"
                selectedKey={policies.sortBy}
                onSelectionChange={(key) => policies.handleSortByChange(String(key))}
              >
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.id} id={option.id}>
                    {option.label}
                  </SelectItem>
                ))}
              </Select>
            </div>
            <Button onPress={policies.handleToggleSortDirection}>
              <Icon glyph={policies.isSortDescending ? "ArrowDown" : "ArrowUp"} />
              {policies.isSortDescending ? "Descending" : "Ascending"}
            </Button>
          </div>
        </div>

        <FilterPanel policies={policies} />

        {policies.visibleCount === 0 ? (
          <div
            className="rounded-lg p-6"
            style={{ border: "1px dashed var(--via-color-border-secondary)" }}
          >
            <Body>No policy matches these filters.</Body>
          </div>
        ) : (
          <>
            <Table table={table}>
              <TableHead>
                {table.getHeaderGroups().map((group) => (
                  <HeaderRow key={group.id}>
                    {group.headers.map((header) => (
                      <HeaderCell key={header.id} header={header}>
                        {TanStack.flexRender(header.column.columnDef.header, header.getContext())}
                      </HeaderCell>
                    ))}
                  </HeaderRow>
                ))}
              </TableHead>
              <TableBody>
                {policies.pageRows.map((row) => (
                  <Row key={row.id} row={row} onPress={() => policies.handleSelectPolicy(row.original)}>
                    {row.getVisibleCells().map((cell) => (
                      <Cell key={cell.id} cell={cell}>
                        {TanStack.flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </Cell>
                    ))}
                  </Row>
                ))}
              </TableBody>
            </Table>
            <Pagination
              page={policies.currentPage}
              onPageChange={policies.setPage}
              pageSize={PAGE_SIZE}
              pageSizeOptions={[PAGE_SIZE]}
              totalItems={policies.visibleCount}
              showGoToPage={false}
            />
          </>
        )}
      </Card>

      <PolicyDrawer policy={policies.selectedPolicy} onOpenChange={policies.handleDrawerOpenChange} />
    </div>
  );
}
