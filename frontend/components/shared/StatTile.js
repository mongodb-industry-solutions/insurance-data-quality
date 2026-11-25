"use client";

import { Card } from "@via-ds/components/card";
import { Description, Label } from "@via-ds/components/typography";

/**
 * Card with a small label and a big number. `note` adds an optional line underneath.
 */
export default function StatTile({ label, value, note }) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <Label>{label}</Label>
      <p className="text-4xl font-semibold leading-none tabular-nums">{value}</p>
      {note && <Description>{note}</Description>}
    </Card>
  );
}
