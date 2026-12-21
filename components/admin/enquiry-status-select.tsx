"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Select from "react-select";
import { updateEnquiryStatus } from "@/app/admin/actions";
import { enquiryStatuses, type EnquiryStatus } from "@/lib/enquiries";

type StatusOption = {
  label: string;
  value: EnquiryStatus;
};

const statusOptions: StatusOption[] = enquiryStatuses.map((status) => ({
  label: status.charAt(0).toUpperCase() + status.slice(1),
  value: status,
}));

type EnquiryStatusSelectProps = {
  enquiryId: string;
  initialStatus: EnquiryStatus;
};

export function EnquiryStatusSelect({ enquiryId, initialStatus }: EnquiryStatusSelectProps) {
  const router = useRouter();
  const [selectedStatus, setSelectedStatus] = useState(initialStatus);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const selectedOption = statusOptions.find((option) => option.value === selectedStatus) ?? null;

  function handleChange(option: StatusOption | null) {
    if (!option || option.value === selectedStatus) {
      return;
    }

    const previousStatus = selectedStatus;
    setSelectedStatus(option.value);
    setError("");

    startTransition(async () => {
      const result = await updateEnquiryStatus(enquiryId, option.value);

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
      <Select<StatusOption, false>
        inputId={`status-${enquiryId}`}
        instanceId={`status-${enquiryId}`}
        aria-label="Enquiry status"
        options={statusOptions}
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
