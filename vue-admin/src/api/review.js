import api, { apiCall, apiCall2 } from './base'

// 获取所有评论
export const getAllReviews = () => {
    return apiCall(() => api.get('/reviews/all'), '获取所有评论失败')
}

// 获取指定商品的评论
export const getProductReviews = (productId) => {
    return apiCall(() => api.get(`/reviews/product/${productId}`), '获取商品评论失败')
}

// 删除评论
export const deleteReview = (reviewId) => {
    return apiCall2(() => api.delete(`/reviews/${reviewId}`), '删除评论失败')
}

// 更新评论状态
export const updateReviewStatus = (reviewId, status) => {
    return apiCall2(() => api.put(`/reviews/${reviewId}/status`, { status }), '更新评论状态失败')
}

// 获取评论统计信息
export const getReviewStats = () => {
    return apiCall(() => api.get('/reviews/stats'), '获取评论统计信息失败')
} 