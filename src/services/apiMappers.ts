// Turns API field names and job statuses into what the portal pages read.
import type { BookingListItemResponse, BookingDetailResponse } from '../types/booking';
import type { InvoiceListItemResponse, InvoiceDetailResponse } from '../types/invoice';

const JOB_STATUS_LABELS: Record<string, string> = {
  New: 'Scheduled',
  EnRoute: 'En Route',
  Reached: 'Arrived',
  WorkStarted: 'In Progress',
  WorkInProgress: 'In Progress',
  WorkCompletedPendingSubmission: 'Completed',
  SubmittedForClosure: 'Completed',
};

const statusLabel = (api: any): string =>
  api.status === 'Cancelled' || !api.operationalStatus
    ? api.status
    : JOB_STATUS_LABELS[api.operationalStatus] ?? api.operationalStatus;

export const toBookingListItem = (api: any): BookingListItemResponse => ({
  ...api,
  serviceCategory: api.serviceCategory ?? '',
  scheduledDate: api.slotDate,
  scheduledTime: api.slotLabel,
  currentStatus: statusLabel(api),
  technicianName: api.assignedTechnicianName ?? undefined,
  totalAmount: api.invoiceGrandTotalAmount ?? api.estimatedPrice,
});

export const toBookingDetail = (api: any): BookingDetailResponse => ({
  ...toBookingListItem(api),
  ...api,
  serviceId: api.serviceId ?? 0,
  serviceCategory: api.serviceCategory ?? '',
  scheduledDate: api.slotDate,
  scheduledTime: api.slotLabel,
  currentStatus: statusLabel(api),
  technicianId: api.assignedTechnicianId ?? undefined,
  technicianName: api.assignedTechnicianName ?? undefined,
  customerMobile: api.mobileNumber,
  addressLine1: api.addressSummary,
  cityName: api.cityName ?? '',
  pincode: api.pincode ?? '',
  totalAmount: api.estimatedPrice,
  isCancelled: api.status === 'Cancelled',
  dateCreated: api.bookingDateUtc,
});

export const toInvoiceListItem = (api: any): InvoiceListItemResponse => ({
  ...api,
  invoiceDate: api.invoiceDateUtc,
  subtotal: api.subTotalAmount ?? api.grandTotalAmount,
  taxAmount: api.taxAmount ?? 0,
  totalAmount: api.grandTotalAmount,
  status: api.currentStatus,
});

export const toInvoiceDetail = (api: any): InvoiceDetailResponse => ({
  ...api,
  invoiceDate: api.invoiceDateUtc,
  subtotal: api.subTotalAmount,
  totalAmount: api.grandTotalAmount,
  status: api.currentStatus,
  customerMobile: api.mobileNumber,
  addressLine1: api.addressSummary,
  paidAt: api.lastPaymentDateUtc ?? undefined,
  paymentMethod: api.payments?.[0]?.paymentMethod,
  lines: (api.lines ?? []).map((line: any) => ({
    lineId: line.invoiceLineId,
    description: line.lineDescription,
    quantity: line.quantity,
    unitPrice: line.unitPrice,
    lineTotal: line.lineAmount,
  })),
});
