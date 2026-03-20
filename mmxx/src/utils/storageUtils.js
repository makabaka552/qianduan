/**
 * 本地存储相关工具函数
 */

/**
 * 保存订单支付信息到本地存储
 * @param {string} orderNo 订单编号
 * @param {number} amount 订单金额
 * @param {object} paymentMethod 支付方式对象
 * @returns {object} 保存的订单支付信息
 */
export const saveOrderPaymentInfo = (orderNo, amount, paymentMethod) => {
    localStorage.setItem('orderAmount', amount)
    localStorage.setItem('selectedPayment', JSON.stringify(paymentMethod))
    return { orderNo, amount, paymentMethod }
}

/**
 * 获取订单支付信息从本地存储
 * @returns {object} 订单支付信息
 */
export const getOrderPaymentInfo = () => {
    const paymentMethodStr = localStorage.getItem('selectedPayment')
    return {
        totalAmount: parseFloat(localStorage.getItem('orderAmount') || '0'),
        paymentMethod: paymentMethodStr ? JSON.parse(paymentMethodStr) : null
    }
}

/**
 * 检查用户认证状态
 * @returns {boolean} 是否已认证
 */
export const checkAuth = () => {
    const token = localStorage.getItem('token')
    return !!token
}

/**
 * 清除订单支付相关信息
 */
export const clearOrderPaymentInfo = () => {
    localStorage.removeItem('orderAmount')
    localStorage.removeItem('selectedPayment')
}