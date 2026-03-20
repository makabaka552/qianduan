import api, { apiCall } from './base'

export const addressApi = {
    getAddresses: () => apiCall(
        () => api.get('/address'),
        '获取地址列表失败:'
    ),

    getAddressById: (id) => apiCall(
        () => api.get(`/address/${id}`),
        '获取地址详情失败:'
    ),

    createAddress: (addressData) => apiCall(
        () => api.post('/address/create', addressData),
        '创建地址失败:'
    ),

    updateAddress: (id, addressData) => apiCall(
        () => api.put(`/address/update/${id}`, addressData),
        '更新地址失败:'
    ),

    deleteAddress: (id) => apiCall(
        () => api.delete(`/address/delete/${id}`),
        '删除地址失败:'
    ),

    setDefaultAddress: (id) => apiCall(
        () => api.put(`/address/${id}`),
        '设置默认地址失败:'
    ),

    getDefaultAddress: () => apiCall(
        () => api.get('/address/default'),
        '获取默认地址失败:'
    )
}