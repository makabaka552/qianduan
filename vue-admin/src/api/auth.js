import api from './base'

export const authApi = {
    // 修正方法名重复拼写错误
    adminlogin: (data) => api.post('/auth/admin/login', data),
    // 获取验证码 - 直接返回图片URL，而不是请求数据
    getCaptchaUrl: () => `${api.defaults.baseURL}/auth/captcha?t=${new Date().getTime()}`,
    // 验证验证码
    verifyCaptcha: (data) => api.post('/auth/verify-captcha', data),
}