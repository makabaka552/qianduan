import api, { apiCall, apiCall2 } from './base'

export const orderApi = {
    createOrder: (orderData) => apiCall(
        () => api.post('/orders/addorder', orderData),
        '创建订单失败:'
    ),

    getOrders: () => apiCall(
        () => api.get('/orders/listorder'),
        '获取订单列表失败:'
    ),

    getOrderById: (id) => apiCall(
        () => api.get(`/orders/${id}`),
        '获取订单详情失败:'
    ),

    cancelOrder: (id) => apiCall(
        () => api.post(`/orders/${id}/cancel`),
        '取消订单失败:'
    ),

    deleteOrder: (id) => apiCall(
        () => api.delete(`/orders/${id}`),
        '删除订单失败:'
    ),

    // 新增接口 - 更新订单状态
    updateOrderStatus: (orderNo, status) => apiCall(
        () => api.post('/orders/status/update', null, { params: { orderNo, status } }),
        '更新订单状态失败:'
    ),

    // 新增接口 - 支付通知
    paymentNotify: (orderNo, paymentMethod, paymentTime, status) => apiCals2(
        () => api.post('/orders/payment/notify', null, {
            params: { orderNo, paymentMethod, paymentTime, status }
        }),
        '支付通知处理失败:'
    ),

    // 新增接口 - 订单发货
    shipOrder: (orderNo) => apiCall2(
        () => api.post('/orders/ship', null, { params: { orderNo } }),
        '订单发货失败:'
    ),
    // 新增接口 - 完成订单
    completeOrder: (orderNo) => apiCall2(
        () => api.post('/orders/complete', null, { params: { orderNo } }),
        '完成订单失败:'
    )
}