"use client";

import { Badge } from "@via-ds/components/badge";
import { Drawer, DrawerCloseButton, DrawerRoot } from "@via-ds/components/drawer";
import { Content, Header } from "@via-ds/components/structure";
import { Body, Description, H3, Text } from "@via-ds/components/typography";
import { DATA_QUALITY_STATUS, formatAmount, orDash } from "@/lib/policyModel";

function Section({ title, fields }) {
  return (
    <section className="flex flex-col gap-3">
      <H3>{title}</H3>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
        {fields.map(([label, value]) => (
          <div key={label} className="flex min-w-0 flex-col gap-1">
            <dt>
              <Description>{label}</Description>
            </dt>
            <dd className="break-words">
              <Body>{value}</Body>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function sectionsFor(policy) {
  const insured = policy.insured ?? {};
  const terms = policy.policy ?? {};
  const underwriting = policy.underwriting ?? {};
  const smoker = underwriting.smokerStatus ?? {};
  const migration = policy.migration ?? {};
  const death = policy.death;

  const insuredFields = [
    ["Insured ID", orDash(insured.insuredId)],
    ["Gender", orDash(insured.gender)],
    ["Date of birth", orDash(insured.dateOfBirth)],
  ];
  if (death) {
    insuredFields.push(["Date of death", orDash(death.date)], ["Cause of death code", orDash(death.causeCode)]);
  }

  return [
    { title: "Insured", fields: insuredFields },
    {
      title: "Policy",
      fields: [
        ["Legacy policy number", orDash(policy.legacyPolicyNo)],
        ["Product type", orDash(terms.productType)],
        ["Status", orDash(terms.status)],
        ["Issue date", orDash(terms.issueDate)],
        ["Issue age", orDash(terms.issueAge)],
        ["Face amount", formatAmount(terms.faceAmount)],
        ["Annual premium", formatAmount(terms.annualPremium)],
        ["Underwriting class", orDash(underwriting.class)],
        ["Medical exam", orDash(underwriting.examType)],
        ["Smoker status (migrated)", orDash(smoker.migrated)],
        ["Smoker status (legacy)", orDash(smoker.legacy)],
      ],
    },
    {
      title: "Migration",
      fields: [
        ["Batch date", orDash(migration.batchDate)],
        ["Source system", orDash(migration.sourceSystem)],
        ["Script version", orDash(migration.scriptVersion)],
        ["Schema version", orDash(policy.schemaVersion)],
      ],
    },
  ];
}

/**
 * Read-only side panel with the full detail of one live policy, in three sections:
 * Insured, Policy and Migration. Open when `policy` is set.
 */
export default function PolicyDrawer({ policy, onOpenChange }) {
  const chip = DATA_QUALITY_STATUS[policy?.dataQuality?.status] ?? DATA_QUALITY_STATUS.not_validated;

  return (
    <DrawerRoot isOpen={policy !== null} onOpenChange={onOpenChange}>
      {policy && (
        <Drawer className="policy-drawer" aria-label={`Policy ${policy.policyId}`}>
          <Header>
            <Text slot="title">Policy {policy.policyId}</Text>
            <DrawerCloseButton />
          </Header>
          <Content>
            <div className="flex flex-col gap-8">
              <div className="flex items-center gap-2">
                <Badge variant={chip.variant}>{chip.label}</Badge>
                <Description>Read only. Fixes happen in Quarantine.</Description>
              </div>
              {sectionsFor(policy).map((section) => (
                <Section key={section.title} {...section} />
              ))}
            </div>
          </Content>
        </Drawer>
      )}
    </DrawerRoot>
  );
}
