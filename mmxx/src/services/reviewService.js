import { reviewApi } from '../api/review'

const reviewService = {
    // 获取商品评价
    getProductReviews(productId) {
        return reviewApi.getProductReviews(productId)
    },

    // 获取用户的所有评价
    getUserReviews() {
        return reviewApi.getUserReviews()
    },

    // 获取待评价订单列表
    getPendingReviews() {
        return reviewApi.getPendingReviews()
    },

    // 提交商品评价
    submitProductReview(reviewData) {
        return reviewApi.submitProductReview(reviewData)
    },

}

export default reviewService 