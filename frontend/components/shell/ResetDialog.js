"use client";

import { Button } from "@via-ds/components/button";
import { Dialog, DialogRoot } from "@via-ds/components/dialog";
import { Content, Footer, Header } from "@via-ds/components/structure";
import { Body, Text } from "@via-ds/components/typography";
import { Icon } from "@via-ds/icons";

/**
 * "Reset demo" button with its confirmation dialog. Destructive, so it always asks first.
 * The button is the dialog trigger (first Button child of DialogRoot).
 */
export default function ResetDialog({
  isOpen,
  onOpenChange,
  onConfirm,
  isResetting,
  liveCount,
  quarantineCount,
}) {
  return (
    <DialogRoot isOpen={isOpen} onOpenChange={onOpenChange}>
      <Button className="reset-button">
        <Icon glyph="Refresh" />
        Reset demo
      </Button>
      <Dialog size="small">
        <Header>
          <Text slot="title">Reset the demo?</Text>
        </Header>
        <Content>
          <Body>
            This deletes all {liveCount} live policies and all {quarantineCount} quarantined rows,
            including any edits made to them, and clears the schema version history and the audit trail. The collections,
            their schema validation and indexes are kept, so you can load the spreadsheet again. The
            rules in place now become version 1.
          </Body>
        </Content>
        <Footer className="flex justify-end gap-2">
          <Button slot="cancel" isDisabled={isResetting}>
            Cancel
          </Button>
          <Button variant="danger" onPress={onConfirm} isDisabled={isResetting}>
            {isResetting ? "Resetting..." : "Reset demo"}
          </Button>
        </Footer>
      </Dialog>
    </DialogRoot>
  );
}
