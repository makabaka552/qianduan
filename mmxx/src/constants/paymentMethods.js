/**
 * 支付方式相关常量
 */

// 支付方式列表
export const PAYMENT_METHODS = [
    { id: 'alipay', name: '支付宝', icon: '💰' },
    { id: 'wechat', name: '微信支付', icon: '💳' },
    { id: 'card', name: '银行卡', icon: '🏦' }
]

// 支付方式图标映射
export const PAYMENT_ICONS = {
    'alipay': '💰 支付宝',
    'wechat': '💳 微信支付',
    'bank': '🏦 银行卡'
}

/**
 * 获取支付方式图标
 * @param {string} methodId 支付方式ID
 * @returns {string} 支付方式图标
 */
export const getPaymentIcon = (methodId) => {
    return PAYMENT_ICONS[methodId] || '💵 未知支付方式'
}