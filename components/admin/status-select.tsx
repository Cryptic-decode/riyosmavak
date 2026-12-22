"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import Select from "react-select";

type StatusUpdateResult = {
  success: boolean;
  message?: string;
};

type StatusSelectProps<Status extends string> = {
  id: string;
  idPrefix: string;
  ariaLabel: string;
  initialStatus: Status;
  statuses: readonly Status[];
  updateStatus: (id: string, status: Status) => Promise<StatusUpdateResult>;
};

type StatusOption<Status extends string> = {
  label: string;
  value: Status;
};

export function StatusSelect<Status extends string>({
  id,
  idPrefix,
  ariaLabel,
  initialStatus,
  statuses,
  updateStatus,
}: StatusSelectProps<Status>) {
  const router = useRouter();
  const [selectedStatus, setSelectedStatus] = useState(initialStatus);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const options: StatusOption<Status>[] = statuses.map((status) => ({
    label: status.charAt(0).toUpperCase() + status.slice(1),
    value: status,
  }));
  const selectedOption = options.find((option) => option.value === selectedStatus) ?? null;

  function handleChange(option: StatusOption<Status> | null) {
    if (!option || option.value === selectedStatus) {
      return;
    }

    const previousStatus = selectedStatus;
    setSelectedStatus(option.value);
    setError("");

    startTransition(async () => {
      const result = await updateStatus(id, option.value);

      if (!result.success) {
        setSelectedStatus(previousStatus);
        setError(result.message ?? "The status could not be updated.");
        return;
      }

      router.refresh();
    });
  }

  return (
    <div className="enquiry-status-control">
      <Select<StatusOption<Status>, false>
        inputId={`${idPrefix}-${id}`}
        instanceId={`${idPrefix}-${id}`}
        aria-label={ariaLabel}
        options={options}
        value={selectedOption}
        onChange={handleChange}
        classNamePrefix="admin-select"
        isDisabled={isPending}
        isSearchable={false}
        unstyled
      />
      <span className="enquiry-status-control__message" role="status" aria-live="polite">
        {isPending ? "Saving…" : error}
      </span>
    </div>
  );
}
