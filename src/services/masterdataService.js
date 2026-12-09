import apiClient from './apiClient';

/**
 * Masterdata API Service (Departments, Locations, Categories)
 * Aligned with friend's Postman Collection (/masterdata/*)
 */
export const masterdataService = {
  getDepartments: () => apiClient.get('/masterdata/departments/'),
  createDepartment: (payload) => apiClient.post('/masterdata/departments/', payload),
  updateDepartmentStatus: (departmentId, isActive) =>
    apiClient.patch(`/masterdata/departments/${departmentId}/`, { is_active: isActive }),

  createLocation: (payload) => apiClient.post('/masterdata/locations/', payload),
  createCategory: (payload) => apiClient.post('/masterdata/categories/', payload),
};
