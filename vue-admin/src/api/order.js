import api, { apiCall, apiCall2 } from './base'

export const orderApi = {
    // 获取订单列表
    getOrderList: (params) => apiCall(
        () => api.get('/orders/admin/list', { params }),
        '获取订单列表失败:'
    ),
/*
    // 更新订单状态
    updateOrderStatus: (orderNo, status) => apiCall2(
        () => api.post('/orders/admin/status/update', null, { params: { orderNo, status } }),
        '更新订单状态失败:'
    ),

    // 添加订单备注
    addOrderRemark: (orderId, remark) => apiCall(
        () => api.post(`/orders/admin/${orderId}/remark`, { remark }),
        '添加订单备注失败:'
    ),
        // 导出订单
    exportOrders: (params) => apiCall(
        () => api.get('/orders/admin/export', { params, responseType: 'blob' }),
        '导出订单失败:'
    ),
*/
    // 获取订单统计数据
    getOrderStats: () => apiCall(
        () => api.get('/orders/admin/stats'),  
        '获取订单统计数据失败:'
    ),

    // 取消订单
    cancelOrder: (orderId, reason) => apiCall(
        () => api.post(`/orders/admin/${orderId}/cancel`, { reason }),
        '取消订单失败:'
    ),

    // 订单发货
    shipOrder: (orderNo) => apiCall2(
        () => api.post('/orders/admin/ship', null, { params: { orderNo } }),
        '订单发货失败:'
    ),

    // 完成订单
    completeOrder: (orderNo) => apiCall2(
        () => api.post('/orders/admin/complete', null, { params: { orderNo } }),
        '完成订单失败:'
    )
} 