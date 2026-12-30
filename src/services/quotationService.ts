import apiClient from './apiClient';

export interface QuotationLine {
  quotationLineId: number;
  lineDescription: string;
  quantity: number;
  lineAmount: number;
}

export interface Quotation {
  quotationId: number;
  quotationNumber: string;
  currentStatus: string; // PendingCustomerApproval | Approved | Rejected | Invoiced
  taxAmount: number;
  discountAmount: number;
  grandTotalAmount: number;
  lines: QuotationLine[];
}

export const QuotationService = {
  async getById(quotationId: number): Promise<Quotation> {
    return apiClient.get(`/api/quotations/${quotationId}`);
  },

  async decide(quotationId: number, decision: 'approve' | 'reject'): Promise<Quotation> {
    return apiClient.post(`/api/quotations/${quotationId}/${decision}`, {
      remarks: `Customer chose to ${decision} in the portal.`,
    });
  },
};
