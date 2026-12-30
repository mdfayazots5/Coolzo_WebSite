import apiClient from './apiClient';
import type {
  CustomerEquipmentResponse,
  CreateCustomerEquipmentRequest,
  UpdateCustomerEquipmentRequest,
} from '../types/equipment';

const toEquipment = (e: CustomerEquipmentResponse & { customerEquipmentId: number }): CustomerEquipmentResponse => ({ ...e, equipmentId: e.customerEquipmentId });

export const EquipmentService = {
  async getMyEquipment(): Promise<CustomerEquipmentResponse[]> {
    return (await apiClient.get('/api/customers/me/equipment')).map(toEquipment);
  },

  async getEquipmentById(equipmentId: number): Promise<CustomerEquipmentResponse> {
    return toEquipment(await apiClient.get(`/api/customers/me/equipment/${equipmentId}`));
  },

  async createEquipment(
    data: CreateCustomerEquipmentRequest,
  ): Promise<CustomerEquipmentResponse> {
    return toEquipment(await apiClient.post('/api/customers/me/equipment', data));
  },

  async updateEquipment(
    equipmentId: number,
    data: UpdateCustomerEquipmentRequest,
  ): Promise<CustomerEquipmentResponse> {
    return toEquipment(await apiClient.put(`/api/customers/me/equipment/${equipmentId}`, data));
  },

  async deleteEquipment(equipmentId: number): Promise<void> {
    await apiClient.delete(`/api/customers/me/equipment/${equipmentId}`);
  },
};
