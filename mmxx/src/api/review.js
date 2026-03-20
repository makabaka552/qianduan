import api, { apiCall } from './base'

export const reviewApi = {
    // 获取商品评价
    getProductReviews: (productId) => apiCall(
        () => api.get(`/reviews/product/${productId}`),
        '获取商品评价失败:'
    ),

    // 获取用户的所有评价
    getUserReviews: () => apiCall(
        () => api.get('/reviews/user'),
        '获取用户评价失败:'
    ),

    // 获取待评价订单列表（已发货和已完成状态）
    getPendingReviews: () => apiCall(
        () => api.get('/reviews/pending'),
        '获取待评价订单失败:'
    ),

    // 提交商品评价
    submitProductReview: (reviewData) => apiCall(
        () => api.post('/reviews/submit', reviewData),
        '提交评价失败:'
    ),


} 