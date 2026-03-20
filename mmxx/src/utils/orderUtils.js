/**
 * 订单状态映射和相关工具函数
 */

// 订单状态映射
export const ORDER_STATUS = {
    'UNPAID': '待支付',
    'PAYMENT_PROCESSING': '支付处理中',
    'PAID': '已支付',
    'PAYMENT_FAILED': '支付失败',
    'PENDING_SHIPMENT': '待发货',
    'SHIPPED': '已发货',
    'COMPLETED': '已完成',
    'CANCELLED': '已取消',
    'REFUNDED': '已退款',
    'PARTIAL_REFUNDED': '部分退款'
}

/**
 * 获取订单状态文本
 * @param {string} status 订单状态码
 * @returns {string} 状态文本
 */
export const getStatusText = (status) => {
    return ORDER_STATUS[status] || status
}

/**
 * 获取订单状态图标
 * @param {string} status 订单状态码
 * @returns {string} 状态图标
 */
export const getStatusIcon = (status) => {
    const iconMap = {
        'UNPAID': '⏳',
        'PAYMENT_PROCESSING': '🔄',
        'PAID': '✅',
        'PAYMENT_FAILED': '❌',
        'PENDING_SHIPMENT': '📦',
        'SHIPPED': '🚚',
        'COMPLETED': '✅',
        'CANCELLED': '❌',
        'REFUNDED': '💸',
        'PARTIAL_REFUNDED': '💸'
    }
    return iconMap[status] || '❓'
}