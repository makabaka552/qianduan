import { cartApi } from '../api/cart'

const cartService = {
    // 获取购物车
    getCart() {
        return cartApi.getCart()
    },

    // 添加商品变体到购物车（新版API，使用variantId）
    addCartItemWithVariant(cartData) {
        return cartApi.addCartItemWithVariant(cartData)
    },

    // 更新购物车商品
    updateCartItem(itemId, data) {
        return cartApi.updateCartItem(itemId, data)
    },

    // 删除购物车商品
    removeCartItem(itemId) {
        return cartApi.removeCartItem(itemId)
    },

    // 检查库存
    checkStock() {
        return cartApi.checkStock()
    },

    // 清空购物车
    clearCart(itemIds) {
        return cartApi.clearCart(itemIds)
    }
}

export default cartService