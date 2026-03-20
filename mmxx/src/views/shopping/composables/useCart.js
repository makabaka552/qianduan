import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import cartService from '@/services/cartService'
import { useErrorHandler } from '@/composables/useErrorHandler'

/**
 * 购物车组合式函数
 * 管理购物车状态和操作
 */
export function useCart() {
    const router = useRouter()
    const { handleApiError } = useErrorHandler()

    // 购物车状态
    const cartItems = ref([])
    const selectAll = ref(false)
    const showToast = ref(false)
    const toastMessage = ref('')

    // 计算属性
    const selectedItems = computed(() => {
        return cartItems.value.filter(item => item.selected)
    })

    const selectedCount = computed(() => {
        return selectedItems.value.length
    })

    const totalPrice = computed(() => {
        return selectedItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
    })

    const totalItems = computed(() => {
        return cartItems.value.reduce((sum, item) => sum + item.quantity, 0)
    })

    // 显示提示信息
    const showToastMessage = (message) => {
        toastMessage.value = message
        showToast.value = true
        setTimeout(() => {
            showToast.value = false
        }, 1500)
    }

    // 全选/全不选
    const toggleSelectAll = () => {
        // 先切换全选状态
        selectAll.value = !selectAll.value
        // 然后将全选状态应用到所有商品
        cartItems.value.forEach(item => {
            item.selected = selectAll.value
        })
    }

    // 更新选择状态
    const updateSelection = (item) => {
        // 如果传入了特定商品，则切换该商品的选中状态
        if (item) {
            item.selected = !item.selected
        }
        // 更新全选状态
        selectAll.value = cartItems.value.length > 0 && cartItems.value.every(item => item.selected)
    }

    // 从后端获取购物车数据
    const fetchCartItems = async () => {
        try {
            const token = localStorage.getItem('token')
            if (!token) {
                showToastMessage('请先登录')
                return
            }
            const data = await cartService.getCart()
            // 添加selected属性，用于选择商品
            cartItems.value = data.map(item => ({
                ...item,
                selected: false
            }))
            console.log('购物车数据:', cartItems.value)
        } catch (error) {
            handleApiError(error, showToastMessage, {
                defaultMessage: '获取购物车数据失败'
            })
        }
    }

    // 添加商品变体到购物车
    const addCartItemWithVariant = async (product, variantId, quantity) => {
        try {
            const token = localStorage.getItem('token')
            if (!token) {
                showToastMessage('请先登录')
                return false
            }

            const cartData = {
                productId: product.id,
                variantId: variantId,
                quantity: quantity
            }

            await cartService.addCartItemWithVariant(cartData)
            showToastMessage('已添加到购物车')
            return true
        } catch (error) {
            handleApiError(error, showToastMessage, {
                defaultMessage: '添加到购物车失败'
            })
            return false
        }
    }

    // 添加数量验证方法
    const validateQuantity = async (item) => {
        let quantity = Number(item.quantity)

        if (isNaN(quantity) || quantity < 1) {
            quantity = 1
        } else if (quantity > item.stock) {
            quantity = item.stock
            showToastMessage('商品库存不足')
        }

        if (quantity !== item.quantity) {
            await updateQuantity(item, quantity)
        }
    }

    // 更新购物车商品数量
    const updateQuantity = async (item, newQuantity) => {
        try {
            const token = localStorage.getItem('token')
            if (!token) {
                showToastMessage('请先登录')
                return
            }

            await cartService.updateCartItem(item.id, { quantity: newQuantity })

            // 本地更新数量
            item.quantity = newQuantity
        } catch (error) {
            handleApiError(error, showToastMessage, {
                defaultMessage: '更新数量失败',
                onComplete: fetchCartItems
            })
        }
    }

    // 减少数量
    const decreaseQuantity = async (item) => {
        if (item.quantity > 1) {
            await updateQuantity(item, item.quantity - 1)
        }
    }

    // 增加数量
    const increaseQuantity = async (item) => {
        if (item.quantity < item.stock) {
            await updateQuantity(item, item.quantity + 1)
        } else {
            showToastMessage('商品库存不足')
        }
    }

    // 删除购物车商品
    const removeItem = async (item) => {
        try {
            const token = localStorage.getItem('token')
            if (!token) {
                showToastMessage('请先登录')
                return
            }

            await cartService.removeCartItem(item.id)

            // 本地移除商品
            cartItems.value = cartItems.value.filter(i => i.id !== item.id)
            showToastMessage('商品已删除')
        } catch (error) {
            handleApiError(error, showToastMessage, {
                defaultMessage: '删除失败'
            })
        }
    }

    // 继续购物
    const continueShopping = () => {
        router.push('/products')
    }

    // 结算
    const checkout = async () => {
        if (selectedCount.value === 0) {
            showToastMessage('请选择要购买的商品')
            return
        }

        const token = localStorage.getItem('token')
        if (!token) {
            showToastMessage('请先登录')
            return
        }

        try {
            // 检查库存
            const response = await cartService.checkStock()

            if (response.success) {
                // 获取选中商品ID
                const selectedItemIds = selectedItems.value.map(item => item.id).join(',')
                router.push({
                    path: '/orderconfirm',
                    query: { items: selectedItemIds }
                })
            } else {
                showToastMessage(response.message || '部分商品库存不足')
            }
        } catch (error) {
            handleApiError(error, showToastMessage, {
                defaultMessage: '库存检查失败'
            })
        }
    }

    return {
        // 状态
        cartItems,
        selectAll,
        showToast,
        toastMessage,

        // 计算属性
        selectedItems,
        selectedCount,
        totalPrice,
        totalItems,

        // 方法
        showToastMessage,
        toggleSelectAll,
        updateSelection,
        fetchCartItems,
        validateQuantity,
        updateQuantity,
        decreaseQuantity,
        increaseQuantity,
        removeItem,
        continueShopping,
        checkout,
        addCartItemWithVariant
    }
}