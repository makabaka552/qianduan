import api, { apiCall } from './base'

export const userApi = {
    // 获取当前用户信息
    getCurrentUser: () => apiCall(
        () => api.get('/user/me'),
        '获取用户信息失败:'
    )
}