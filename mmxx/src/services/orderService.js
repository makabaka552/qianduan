import { orderApi } from '../api/order'
import productService from './productService'

const orderService = {
    // 创建订单
    async createOrder(orderData) {
        try {
            // 先创建订单
            const orderResult = await orderApi.createOrder(orderData);

            // 如果订单创建成功，减少每个商品的库存
            if (orderResult && orderResult.data && orderData.items) {
                // 遍历订单中的每个商品，减少库存
                for (const item of orderData.items) {
                    if (item.variantId) {
                        try {
                            // 获取变体详情，以便获取 colorId 和 sizeId
                            const variantDetail = await productService.getVariantDetail(item.variantId);
                            if (variantDetail && variantDetail.productId && variantDetail.colorId && variantDetail.sizeId) {
                                // 调用减少库存的 API
                                await productService.decreaseStock(
                                    variantDetail.productId,
                                    variantDetail.colorId,
                                    variantDetail.sizeId,
                                    item.quantity
                                );
                            }
                        } catch (error) {
                            console.error(`减少商品库存失败: ${error.message}`, error);
                            // 这里不抛出错误，允许创建订单继续进行
                        }
                    }
                }
            }

            return orderResult;
        } catch (error) {
            console.error('创建订单失败:', error);
            throw error;
        }
    },

    // 获取订单列表
    getOrders() {
        return orderApi.getOrders()
    },

    // 获取订单详情
    getOrderById(id) {
        return orderApi.getOrderById(id)
    },

    // 取消订单
    cancelOrder(id) {
        return orderApi.cancelOrder(id)
    },

    // 删除订单
    deleteOrder(id) {
        return orderApi.deleteOrder(id)
    },

    // 更新订单状态
    updateOrderStatus(orderNo, status) {
        return orderApi.updateOrderStatus(orderNo, status)
    },

    // 支付通知
    paymentNotify(orderNo, paymentMethod, paymentTime, status) {
        return orderApi.paymentNotify(orderNo, paymentMethod, paymentTime, status)
    },

    // 订单发货
    shipOrder(orderNo) {
        return orderApi.shipOrder(orderNo)
    },

    // 完成订单
    completeOrder(orderNo) {
        return orderApi.completeOrder(orderNo)
    }
}

export default orderService