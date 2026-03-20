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
 * 获取图形验证码URL
 * @returns {string} 验证码图片URL
 */
export const getCaptchaUrl = () => {
    return authApi.getCaptchaUrl();
}

/**
 * 刷新图形验证码
 * @param {Function} setCaptchaUrl 设置验证码URL的函数
 */
export const refreshCaptcha = (setCaptchaUrl) => {
    // URL中已包含时间戳，无需再添加
    setCaptchaUrl(getCaptchaUrl());
}

/**
 * 验证图形验证码
 * @param {string} captcha 用户输入的验证码
 * @returns {Promise<Object>} 验证结果
 */
export const verifyCaptcha = async (captcha) => {
    try {
        return await authApi.verifyCaptcha(captcha)
    } catch (error) {
        throw error
    }
}

/**
 * 用户登录
 * @param {Object} credentials 登录凭证
 * @param {string} credentials.username 用户名
 * @param {string} credentials.password 密码
 * @param {string} credentials.captcha 图形验证码
 * @param {boolean} rememberMe 是否记住用户名
 * @returns {Promise<Object>} 登录响应
 */
export const login = async (credentials, rememberMe = false) => {
    try {
        const response = await authApi.login(credentials)

        // 保存token
        saveToken(response.data.token)

        // 如果选择了记住我，保存用户名
        if (rememberMe) {
            saveRememberedUsername(credentials.username)
        } else {
            clearRememberedUsername()
        }

        return response
    } catch (error) {
        throw error
    }
}

/**
 * 手机号登录
 * @param {Object} credentials 登录凭证
 * @param {string} credentials.phoneNumber 手机号
 * @param {string} credentials.verificationCode 验证码
 * @param {string} credentials.captcha 图形验证码
 * @returns {Promise<Object>} 登录响应
 */
export const phoneLogin = async (credentials) => {
    try {
        const response = await authApi.login({
            ...credentials,
            loginType: 'phone'
        })

        // 保存token
        saveToken(response.data.token)

        return response
    } catch (error) {
        throw error
    }
}

/**
 * 用户注册
 * @param {Object} userData 用户数据
 * @param {string} userData.username 用户名
 * @param {string} userData.password 密码
 * @param {string} userData.captcha 图形验证码
 * @returns {Promise<Object>} 注册响应
 */
export const register = async (userData) => {
    try {
        return await authApi.register(userData)
    } catch (error) {
        throw error
    }
}

/**
 * 发送验证码
 * @param {string} phoneNumber 手机号
 * @returns {Promise<Object>} 发送验证码响应
 */
export const sendVerificationCode = async (phoneNumber) => {
    try {
        return await authApi.sendVerificationCode(phoneNumber)
    } catch (error) {
        throw error
    }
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