import axios from 'axios'
import router from '@/router'
const API_BASE_URL = 'http://localhost:8081/api'

// 创建统一的axios实例
const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 5000,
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
        // 可以在这里处理401未授权等通用错误
        if (error.response && error.response.status === 401) {
            // 可以触发登出操作或跳转到登录页
            console.log('未授权，请重新登录')
            router.push("/login");
            return Promise.reject(error)
        }
                // 统一错误处理
        console.error('API请求错误:', error)
        return Promise.reject(error)
    }
)

// 通用的API调用处理函数
export const apiCall = async (apiMethod, errorMessage) => {
    try {
        const response = await apiMethod()
        return response.data.data
    } catch (error) {
        console.error(errorMessage, error)
        throw error
    }
}

export const apiCall2 = async (apiMethod, errorMessage) => {
    try {
        const response = await apiMethod()
        return response.data
    } catch (error) {
        console.error(errorMessage, error)
        throw error
    }
}

export default api