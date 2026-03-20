/**
 * 日期相关工具函数
 */

/**
 * 格式化日期为本地字符串
 * @param {string} dateString 日期字符串
 * @returns {string} 格式化后的日期字符串
 */
export const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    })
}

/**
 * 计算倒计时时间格式
 * @param {number} seconds 剩余秒数
 * @returns {string} 格式化后的时间字符串 (MM:SS)
 */
export const formatTimeLeft = (seconds) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
}