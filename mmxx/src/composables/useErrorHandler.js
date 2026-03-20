/**
 * 通用错误处理函数
 * 用于处理API请求中的各种错误情况
 */
export function useErrorHandler() {
    /**
     * 处理API错误
     * @param {Error} error - 捕获的错误对象
     * @param {Function} showMessage - 显示错误消息的函数
     * @param {Object} options - 配置选项
     * @param {string} options.defaultMessage - 默认错误消息
     * @param {Function} options.onComplete - 错误处理完成后的回调函数
     * @returns {string} 处理后的错误消息
     */
    const handleApiError = (error, showMessage, options = {}) => {
        const { defaultMessage = '操作失败', onComplete = null } = options
        let errorMessage = defaultMessage

        console.error(`${defaultMessage}：`, error)

        if (error.response) {
            // 服务器响应了请求，但状态码不在 2xx 范围内
            console.error('错误状态码:', error.response.status)
            console.error('错误数据:', error.response.data)

            if (error.response.status === 401) {
                errorMessage = '请先登录'
                // 可以在这里添加重定向到登录页面的逻辑
            } else if (error.response.status === 403) {
                errorMessage = '没有操作权限'
            } else if (error.response.status === 404) {
                errorMessage = '请求的资源不存在'
            } else if (error.response.status === 500) {
                errorMessage = '服务器内部错误，请稍后再试'
            } else {
                // 尝试从响应中获取错误消息
                errorMessage = error.response.data?.message || defaultMessage
            }
        } else if (error.request) {
            // 请求已经发出，但没有收到响应
            console.error('未收到响应:', error.request)
            errorMessage = '网络连接异常，请检查网络'
        } else {
            // 请求配置出错
            console.error('请求配置错误:', error.message)
            errorMessage = '请求配置错误'
        }

        // 显示错误消息
        if (showMessage && typeof showMessage === 'function') {
            showMessage(errorMessage)
        }

        // 执行完成回调
        if (onComplete && typeof onComplete === 'function') {
            onComplete(error, errorMessage)
        }

        return errorMessage
    }

    /**
     * 处理表单验证错误
     * @param {Object} errors - 表单错误对象
     * @param {Function} showMessage - 显示错误消息的函数
     * @returns {Object} 处理后的错误对象
     */
    const handleValidationError = (errors, showMessage) => {
        // 获取第一个错误消息用于显示
        const firstError = Object.values(errors)[0]
        if (firstError && showMessage && typeof showMessage === 'function') {
            showMessage(firstError)
        }
        return errors
    }

    /**
     * 处理权限错误
     * @param {Function} showMessage - 显示错误消息的函数
     * @param {Function} redirect - 重定向函数
     */
    const handleAuthError = (showMessage, redirect) => {
        if (showMessage && typeof showMessage === 'function') {
            showMessage('请先登录')
        }
        if (redirect && typeof redirect === 'function') {
            redirect('/login')
        }
    }

    return {
        handleApiError,
        handleValidationError,
        handleAuthError
    }
}