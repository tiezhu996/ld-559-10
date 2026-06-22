import { request, unwrap } from '../utils/request';
import type { MedicalRecord } from '../types/medical';
import { mockMedical } from '../utils/mockData';

export const medicalApi = {
  list: (params?: { petId?: string; type?: string }) => unwrap<MedicalRecord[]>(request.get('/medical', { params }), mockMedical),
  create: (payload: Partial<MedicalRecord>) => request.post('/medical', payload),
  update: (id: string, payload: Partial<MedicalRecord>) => request.patch(`/medical/${id}`, payload),
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return request.post<{ url: string }>('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 30000,
    });
  },
};
