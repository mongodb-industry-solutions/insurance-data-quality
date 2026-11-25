import { Badge } from "@via-ds/components/badge";
import { DATA_QUALITY_STATUS, formatAmount, orDash, statusVariant } from "@/lib/policyModel";

function DataQualityChip({ status }) {
  const chip = DATA_QUALITY_STATUS[status] ?? DATA_QUALITY_STATUS.not_validated;
  return <Badge variant={chip.variant}>{chip.label}</Badge>;
}

// Defined once, outside any component: the table needs stable column definitions.
export const POLICY_COLUMNS = [
  { accessorKey: "policyId", header: "Policy ID", cell: ({ getValue }) => <strong>{getValue()}</strong> },
  { accessorKey: "productType", header: "Product", cell: ({ getValue }) => orDash(getValue()) },
  { accessorKey: "insuredId", header: "Insured", cell: ({ getValue }) => orDash(getValue()) },
  { accessorKey: "issueDate", header: "Issue date", cell: ({ getValue }) => orDash(getValue()) },
  {
    accessorKey: "faceAmount",
    header: "Face amount",
    align: "right",
    cell: ({ getValue }) => formatAmount(getValue()),
  },
  {
    accessorKey: "annualPremium",
    header: "Annual premium",
    align: "right",
    cell: ({ getValue }) => formatAmount(getValue()),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ getValue }) =>
      getValue() ? <Badge variant={statusVariant(getValue())}>{getValue()}</Badge> : orDash(getValue()),
  },
  {
    accessorKey: "dataQuality",
    header: "Data quality",
    enableSorting: false,
    cell: ({ getValue }) => <DataQualityChip status={getValue()} />,
  },
];
