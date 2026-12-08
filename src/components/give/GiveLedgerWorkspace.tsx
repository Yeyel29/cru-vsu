"use client";

import { useMemo, useState } from "react";
import type { GivingChannel, RecipientOption } from "@/types/database";
import { DonationFormPanel } from "./DonationFormPanel";
import { GivingChannelsPanel } from "./GivingChannelsPanel";

interface GiveLedgerWorkspaceProps {
  channels: GivingChannel[];
  recipients: RecipientOption[];
  initialRecipientId: string | null;
}

export function GiveLedgerWorkspace({
  channels,
  recipients,
  initialRecipientId,
}: GiveLedgerWorkspaceProps) {
  const initialRecipient = useMemo(
    () =>
      initialRecipientId
        ? recipients.find((r) => r.id === initialRecipientId) ?? null
        : null,
    [initialRecipientId, recipients]
  );

  const [selectedChannelId, setSelectedChannelId] = useState<string>(
    channels[0]?.id ?? ""
  );
  const [channelUsedName, setChannelUsedName] = useState<string>(
    channels[0]?.provider_name ?? ""
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeChannel = useMemo(
    () => channels.find((c) => c.id === selectedChannelId) ?? channels[0] ?? null,
    [channels, selectedChannelId]
  );

  const handleSelectChannel = (channel: GivingChannel) => {
    setSelectedChannelId(channel.id);
    setChannelUsedName(channel.provider_name);
  };

  return (
    <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[5fr_7fr] lg:gap-10">
      <GivingChannelsPanel
        channels={channels}
        activeChannel={activeChannel}
        onSelectChannel={handleSelectChannel}
        onError={setErrorMessage}
      />

      <DonationFormPanel
        channels={channels}
        activeChannel={activeChannel}
        channelUsedName={channelUsedName}
        onChannelUsedNameChange={setChannelUsedName}
        onSelectChannel={handleSelectChannel}
        recipients={recipients}
        initialRecipient={initialRecipient}
        errorMessage={errorMessage}
        setErrorMessage={setErrorMessage}
      />
    </div>
  );
}
