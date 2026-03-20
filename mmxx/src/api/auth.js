import api, { apiCall, apiCall2 } from './base'

export const authApi = {
    // 登录API
    login: (data) => api.post('/auth/login', data),

    // 注册API
    register: (data) => api.post('/auth/register', data),

    // 发送验证码API
    sendVerificationCode: (phoneNumber) => api.post('/auth/send-code', { phoneNumber }),

    // 验证图形验证码API
    verifyCaptcha: (captcha) => api.post('/auth/verify-captcha', { captcha }),

    // 获取图形验证码API (返回URL，而不是直接请求)
    getCaptchaUrl: () => {
        // 使用完整的URL，不依赖baseURL配置
        // 从api.defaults.baseURL中提取主机名和端口
        let baseUrl = 'http://localhost:8081'; // 默认值


        return `${baseUrl}/auth/captcha?t=${new Date().getTime()}`;
    }
}