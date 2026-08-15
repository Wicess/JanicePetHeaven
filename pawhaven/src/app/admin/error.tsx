"use client";

import * as React from "react";
import { DatastoreUnavailable } from "@/components/admin/datastore-unavailable";

/**
 * Admin error boundary — catches anything thrown while rendering an admin
 * *page*.
 *
 * It does NOT catch errors thrown by `admin/layout.tsx`, because this boundary
 * is rendered inside that layout. The layout's own guard failure is handled
 * there; see the comment on `AdminDatastoreError`.
 */
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("[admin] route error", error);
  }, [error]);

  return <DatastoreUnavailable reset={reset} digest={error?.digest} />;
}
