import api from './base'

/**
 * 创建支付宝支付订单
 * @param {Object} params 
 * @returns {Promise}
 */
export function createAlipayOrder(params) {
    return api.get('/payment/alipay/create', { params })
}

/**
 * 查询支付状态
 * @param {string} orderNo 订单编号
 * @returns {Promise}
 */
export function getPaymentStatus(orderNo) {
    return api.get('/payment/status', { params: { orderNo } })
}

/**
 * 取消支付
 * @param {string} orderNo 订单编号
 * @returns {Promise}
 */
export function cancelPayment(orderNo) {
    return api.post('/payment/cancel', { orderNo })
}

/**
 * 申请退款
 * @param {Object} data 退款信息
 * @returns {Promise}
 */
export function refundPayment(data) {
    return api.post('/payment/refund', data)
}

/**
 * 获取用户的支付记录
 * @param {number} userId 用户ID
 * @returns {Promise}
 */
export function getUserPaymentRecords(userId) {
    return api.get('/payment/user/records', { params: { userId } })
}

/**
 * 获取订单的退款记录
 * @param {string} orderNo 订单编号
 * @returns {Promise}
 */
export function getOrderRefundRecords(orderNo) {
    return api.get('/refund/order', { params: { orderNo } })
} 