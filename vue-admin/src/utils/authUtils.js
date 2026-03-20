/**
 * 认证相关工具函数
 */

import { authApi } from '../api/auth'

/**
 * 保存认证令牌到本地存储
 * @param {string} token 认证令牌
 */
export const saveToken = (token) => {
    localStorage.setItem('token', token)
}

/**
 * 获取认证令牌
 * @returns {string|null} 认证令牌或null
 */
export const getToken = () => {
    return localStorage.getItem('token')
}

/**
 * 清除认证令牌
 */
export const clearToken = () => {
    localStorage.removeItem('token')
}

/**
 * 检查用户是否已认证
 * @returns {boolean} 是否已认证
 */
export const isAuthenticated = () => {
    return !!getToken()
}

/**
 * 保存记住的用户名
 * @param {string} username 用户名
 */
export const saveRememberedUsername = (username) => {
    localStorage.setItem('rememberedUsername', username)
}

/**
 * 获取记住的用户名
 * @returns {string|null} 用户名或null
 */
export const getRememberedUsername = () => {
    return localStorage.getItem('rememberedUsername')
}

/**
 * 清除记住的用户名
 */
export const clearRememberedUsername = () => {
    localStorage.removeItem('rememberedUsername')
}

/**
 * 用户登录
 * @param {Object} credentials 登录凭证
 * @param {string} credentials.username 用户名
 * @param {string} credentials.password 密码
 * @param {boolean} rememberMe 是否记住用户名
 * @returns {Promise<Object>} 登录响应
 */
export const adminlogin = async (credentials, rememberMe = false) => {
    const response = await authApi.adminlogin(credentials)

    // 如果登录成功且返回了token
    if (response && response.data && response.data.data && response.data.data.token) {
        const token = response.data.data.token
        localStorage.setItem('token', token)

        // 如果选择了记住我，保存用户名
        if (rememberMe) {
            saveRememberedUsername(credentials.username)
        } else {
            clearRememberedUsername()
        }
    }

    return response
}

/**
 * 用户登出
 * @param {Function} callback 登出后的回调函数
 */
export const logout = (callback) => {
    clearToken()
    if (typeof callback === 'function') {
        callback()
    }
}