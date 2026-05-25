"use client";
import { useState } from "react";
import type { AdminVaultLink } from "@/lib/projects";
import VaultLinkPanel from "@/components/admin/VaultLinkPanel";

type Props = {
  projectId:        number;
  initialVaultLink: AdminVaultLink | null;
};

export default function ProjectVaultSection({ projectId, initialVaultLink }: Props) {
  const [vaultLink, setVaultLink] = useState<AdminVaultLink | null>(initialVaultLink);

  return (
    <VaultLinkPanel
      projectId={projectId}
      vaultLink={vaultLink}
      onLinkChange={setVaultLink}
    />
  );
}
