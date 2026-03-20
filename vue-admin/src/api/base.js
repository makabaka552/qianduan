import axios from 'axios'
import router from '@/router'
const API_BASE_URL = 'http://localhost:8078/api'

// 创建统一的axios实例
const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    // timeout: 5000,
    headers: {
        'Content-Type': 'application/json'
    }
})

// 请求拦截器，统一处理认证令牌
api.interceptors.request.use(config => {
    const token = localStorage.getItem('token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
}, error => {
    return Promise.reject(error)
})

// 响应拦截器，统一处理错误
api.interceptors.response.use(
    response => response,
    error => {
        // 统一错误处理
        console.error('API请求错误:', error)
        // 可以在这里处理401未授权等通用错误
        if (error.response && error.response.status === 401) {
            // 可以触发登出操作或跳转到登录页
            console.log('未授权，请重新登录')
            router.push("/login");
        }
        return Promise.reject(error)
    }
)

// 通用的API调用处理函数
export const apiCall = async (apiMethod, errorMessage) => {
    try {
        const response = await apiMethod();
        // 检查响应状态
        if (!response.data.success) {
            console.error(`API响应失败: ${response.data.message}`);
            throw new Error(response.data.message || '操作失败');
        }
        return response.data.data;
    } catch (error) {
        // 增强错误日志
        console.error(errorMessage, error);

        // 提取具体错误信息
        let errorMsg = '网络请求失败';
        if (error.response) {
            // 服务器返回了错误状态码
            console.error('响应状态码:', error.response.status);
            console.error('响应数据:', error.response.data);

            if (error.response.data && error.response.data.message) {
                errorMsg = error.response.data.message;
            } else {
                errorMsg = `服务器错误 (${error.response.status})`;
            }
        } else if (error.request) {
            // 请求已发出，但没有收到响应
            errorMsg = '服务器无响应';
        } else if (error.message) {
            // 请求设置时触发的错误
            errorMsg = error.message;
        }

        throw new Error(errorMsg);
    }
}

export const apiCall2 = async (apiMethod, errorMessage) => {
    try {
        const response = await apiMethod();
        return response.data
    } catch (error) {
        console.error(errorMessage, error);
        throw error;
    }
}

export default api