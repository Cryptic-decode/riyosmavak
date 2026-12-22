import { updateEnquiryStatus } from "@/app/admin/actions";
import { StatusSelect } from "@/components/admin/status-select";
import { enquiryStatuses, type EnquiryStatus } from "@/lib/enquiries";

type EnquiryStatusSelectProps = {
  enquiryId: string;
  initialStatus: EnquiryStatus;
};

export function EnquiryStatusSelect({ enquiryId, initialStatus }: EnquiryStatusSelectProps) {
  return (
    <StatusSelect
      id={enquiryId}
      idPrefix="enquiry-status"
      ariaLabel="Enquiry status"
      initialStatus={initialStatus}
      statuses={enquiryStatuses}
      updateStatus={updateEnquiryStatus}
    />
  );
}
