import api, { apiCall, apiCall2 } from './base'

export const userApi = {
    // 获取用户列表
    getUserList: (params) => apiCall(
        () => api.get('/user/admin/list', { params }),
        '获取用户列表失败:'
    ),
    // 创建用户
    createUser: (userData) => apiCall(
        () => api.post('/user/admin/create', userData),
        '创建用户失败:'
    ),

    // 更新用户
    updateUser: (userId, userData) => apiCall(
        () => api.put(`/user/admin/${userId}/update`, userData),
        '更新用户失败:'
    ),

    // 删除用户
    deleteUser: (userId) => apiCall(
        () => api.delete(`/user/admin/${userId}/delete`),
        '删除用户失败:'
    ),

    // 重置用户密码
    resetUserPassword: (userId) => apiCall(
        () => api.post(`/user/admin/${userId}/reset-password`),
        '重置用户密码失败:'
    ),
        // 获取当前用户信息
    getCurrentUser: () => apiCall(
        () => api.get('/user/me'),
        '获取用户信息失败:'
    )
} 