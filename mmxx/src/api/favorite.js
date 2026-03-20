import api, { apiCall } from './base'

export const favoriteApi = {

  // 获取商品收藏状态
  getFavoriteStatus: (productId) => apiCall(
    () => api.get(`/favorite/${productId}`)
  ),

  // 添加收藏
  addToFavorites: (productId) => apiCall(
    () => api.post(`/favorite/${productId}`)
  ),

  // 取消收藏
  removeFromFavorites: (productId) => apiCall(
    () => api.delete(`/favorite/${productId}`)
  ),

  // 获取用户收藏列表
  getFavoriteProducts: () => apiCall(
    () => api.get('/favorite')
  )
}