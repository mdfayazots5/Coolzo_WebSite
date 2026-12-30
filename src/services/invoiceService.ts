import apiClient from './apiClient';
import { toInvoiceDetail, toInvoiceListItem } from './apiMappers';
import type { PagedResult } from '../types/common';
import type { InvoiceListItemResponse, InvoiceDetailResponse } from '../types/invoice';

export const InvoiceService = {
  async getCustomerInvoices(
    pageNumber = 1,
    pageSize = 10,
  ): Promise<PagedResult<InvoiceListItemResponse>> {
    const page: any = await apiClient.get('/api/invoices/customer', { params: { pageNumber, pageSize } });
    return { ...page, items: (page.items ?? []).map(toInvoiceListItem) };
  },

  async getInvoiceById(invoiceId: number): Promise<InvoiceDetailResponse> {
    return toInvoiceDetail(await apiClient.get(`/api/invoices/${invoiceId}`));
  },

  async downloadInvoicePdf(invoiceId: number): Promise<Blob> {
    return apiClient.get(`/api/invoices/${invoiceId}/pdf`, { responseType: 'blob' });
  },
};
