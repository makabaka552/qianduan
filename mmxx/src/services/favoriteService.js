import { favoriteApi } from '../api/favorite'


const favoriteService = {

      // 获取商品收藏状态
  getFavoriteStatus(productId) {
    return favoriteApi.getFavoriteStatus(productId)
  },

  // 添加收藏
  addToFavorites(productId) {
    return favoriteApi.addToFavorites(productId)
  },

  // 取消收藏
  removeFromFavorites(productId) {
    return favoriteApi.removeFromFavorites(productId)
  },

  // 获取用户收藏列表
  getFavoriteProducts() {
    return favoriteApi.getFavoriteProducts()
  }
    
}

export default favoriteService