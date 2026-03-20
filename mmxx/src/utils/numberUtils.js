/**
 * 数字相关工具函数
 */

/**
 * 格式化金额为人民币格式
 * @param {number} amount 金额数值
 * @returns {string} 格式化后的金额字符串
 */
export const formatCurrency = (amount) => {
    return `¥${Number(amount).toFixed(2)}`
}