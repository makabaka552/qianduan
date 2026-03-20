<template>
    <div class="payment-page">
        <div class="page-header">
            <h2>订单支付</h2>
        </div>

        <div v-if="loading" class="loading-container">
            <p>加载中...</p>
        </div>

        <div v-else-if="error" class="error-container">
            <p>{{ error }}</p>
            <button @click="goToOrderList">返回订单列表</button>
        </div>

        <div v-else class="payment-container">
            <!-- 订单信息 -->
            <div class="order-info-card">
                <div class="card-header">
                    <h3>订单信息</h3>
                </div>
                <div class="card-body">
                    <div class="info-item">
                        <span class="label">订单编号：</span>
                        <span class="value">{{ orderNo }}</span>
                    </div>
                    <div class="info-item">
                        <span class="label">商品名称：</span>
                        <span class="value">{{ orderInfo.subject }}</span>
                    </div>
                    <div class="info-item">
                        <span class="label">订单金额：</span>
                        <span class="value amount">￥{{ orderInfo.amount }}</span>
                    </div>
                </div>
            </div>

            <!-- 支付方式选择 -->
            <div class="payment-method-card">
                <div class="card-header">
                    <h3>选择支付方式</h3>
                </div>
                <div class="card-body">
                    <div class="payment-methods">
                        <div class="method-item" :class="{ active: selectedMethod === 1 }" @click="selectedMethod = 1">
                            <img src="@/assets/alipay-logo.png" alt="支付宝" class="method-icon">
                            <span class="method-name">支付宝</span>
                        </div>
                        <div class="method-item disabled" title="即将上线，敬请期待">
                            <img src="@/assets/wechat-pay-logo.png" alt="微信支付" class="method-icon">
                            <span class="method-name">微信支付 (即将上线)</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 支付按钮 -->
            <div class="payment-action">
                <div class="payment-summary">
                    <span class="amount-label">需支付：</span>
                    <span class="total-amount">￥{{ orderInfo.amount }}</span>
                </div>

                <PayButton :order-no="orderNo" :subject="orderInfo.subject" :amount="orderInfo.amount" :user-id="userId"
                    text="立即支付" :disabled="!selectedMethod" @status-change="handlePaymentStatusChange"
                    @error="handlePaymentError" />
            </div>

            <!-- 支付状态提示 -->
            <div v-if="paymentStatus" class="payment-result" :class="resultClass">
                <div class="result-icon">
                    <i :class="resultIconClass"></i>
                </div>
                <div class="result-content">
                    <h3>{{ resultTitle }}</h3>
                    <p>{{ resultMessage }}</p>
                    <div class="result-actions">
                        <button @click="goToOrderList">查看订单</button>
                        <button @click="goToHome">返回首页</button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { usePaymentStore } from '@/stores/payment'
import PayButton from '@/components/payment/PayButton.vue'

export default {
    name: 'PaymentPage',
    components: {
        PayButton
    },

    setup() {
        const route = useRoute()
        const router = useRouter()
        const userStore = useUserStore()
        const paymentStore = usePaymentStore()

        // 从路由参数获取订单信息
        const orderNo = ref(route.params.orderNo || route.query.orderNo || '')
        const orderInfo = ref({
            subject: route.query.subject || '商品订单',
            amount: route.query.amount || 0
        })

        const loading = ref(false)
        const error = ref('')
        const selectedMethod = ref(1) // 默认选择支付宝
        const paymentStatus = ref('')

        // 获取当前用户ID
        const userId = computed(() => userStore.user?.id || route.query.userId)

        // 根据支付状态计算不同的样式和提示信息
        const resultClass = computed(() => {
            if (paymentStatus.value === 'SUCCESS') return 'success'
            if (paymentStatus.value === 'FAILED') return 'error'
            if (paymentStatus.value === 'CANCELLED') return 'warning'
            return ''
        })

        const resultIconClass = computed(() => {
            if (paymentStatus.value === 'SUCCESS') return 'icon-success'
            if (paymentStatus.value === 'FAILED') return 'icon-error'
            if (paymentStatus.value === 'CANCELLED') return 'icon-warning'
            return ''
        })

        const resultTitle = computed(() => {
            if (paymentStatus.value === 'SUCCESS') return '支付成功'
            if (paymentStatus.value === 'FAILED') return '支付失败'
            if (paymentStatus.value === 'CANCELLED') return '支付已取消'
            return ''
        })

        const resultMessage = computed(() => {
            if (paymentStatus.value === 'SUCCESS') return `您已成功支付￥${orderInfo.value.amount}`
            if (paymentStatus.value === 'FAILED') return '支付处理失败，请重试或选择其他支付方式'
            if (paymentStatus.value === 'CANCELLED') return '您已取消本次支付'
            return ''
        })

        // 处理支付状态变更
        const handlePaymentStatusChange = (status) => {
            paymentStatus.value = status
        }

        // 处理支付错误
        const handlePaymentError = (err) => {
            error.value = err.message || '创建支付订单失败'
        }

        // 返回订单列表
        const goToOrderList = () => {
            router.push('/order/list')
        }

        // 返回首页
        const goToHome = () => {
            router.push('/')
        }

        // 组件挂载时验证参数
        onMounted(() => {
            if (!orderNo.value || !orderInfo.value.amount) {
                error.value = '订单信息不完整，无法进行支付'
            }

            if (!userId.value) {
                error.value = '请先登录后再进行支付'
                // 可以在这里重定向到登录页面
            }
        })

        return {
            orderNo,
            orderInfo,
            userId,
            loading,
            error,
            selectedMethod,
            paymentStatus,
            resultClass,
            resultIconClass,
            resultTitle,
            resultMessage,
            handlePaymentStatusChange,
            handlePaymentError,
            goToOrderList,
            goToHome
        }
    }
}
</script>

<style scoped>
.payment-page {
    max-width: 800px;
    margin: 0 auto;
    padding: 24px;
}

.page-header {
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid #f0f0f0;
}

.page-header h2 {
    margin: 0;
    font-size: 20px;
    color: #333;
}

.loading-container,
.error-container {
    text-align: center;
    padding: 40px 0;
}

.error-container p {
    color: #ff4d4f;
    margin-bottom: 16px;
}

.error-container button {
    padding: 8px 16px;
    background-color: #1890ff;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
}

.payment-container {
    background-color: #fff;
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.order-info-card,
.payment-method-card {
    margin-bottom: 16px;
    border: 1px solid #f0f0f0;
    border-radius: 8px;
    overflow: hidden;
}

.card-header {
    background-color: #f9f9f9;
    padding: 12px 16px;
    border-bottom: 1px solid #f0f0f0;
}

.card-header h3 {
    margin: 0;
    font-size: 16px;
    color: #333;
}

.card-body {
    padding: 16px;
}

.info-item {
    display: flex;
    justify-content: space-between;
    margin-bottom: 12px;
}

.info-item:last-child {
    margin-bottom: 0;
}

.label {
    color: #666;
}

.value {
    font-weight: 500;
    color: #333;
}

.amount {
    color: #ff4d4f;
    font-weight: 600;
}

.payment-methods {
    display: flex;
    gap: 16px;
}

.method-item {
    flex: 1;
    display: flex;
    align-items: center;
    padding: 16px;
    border: 1px solid #d9d9d9;
    border-radius: 4px;
    cursor: pointer;
    transition: all 0.3s;
}

.method-item:hover {
    border-color: #1890ff;
}

.method-item.active {
    border-color: #1890ff;
    background-color: #e6f7ff;
}

.method-item.disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.method-icon {
    width: 32px;
    height: 32px;
    margin-right: 12px;
}

.method-name {
    font-size: 14px;
    color: #333;
}

.payment-action {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px;
    background-color: #f5f5f5;
    border-top: 1px solid #f0f0f0;
}

.payment-summary {
    display: flex;
    align-items: center;
}

.amount-label {
    font-size: 14px;
    color: #666;
    margin-right: 8px;
}

.total-amount {
    font-size: 20px;
    font-weight: bold;
    color: #ff4d4f;
}

.payment-result {
    display: flex;
    padding: 32px;
    background-color: #fff;
    border-radius: 8px;
    margin-top: 24px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.payment-result.success {
    border-top: 4px solid #52c41a;
}

.payment-result.error {
    border-top: 4px solid #ff4d4f;
}

.payment-result.warning {
    border-top: 4px solid #faad14;
}

.result-icon {
    margin-right: 24px;
    font-size: 48px;
}

.icon-success {
    color: #52c41a;
}

.icon-error {
    color: #ff4d4f;
}

.icon-warning {
    color: #faad14;
}

.result-content h3 {
    margin-top: 0;
    margin-bottom: 8px;
    font-size: 18px;
    color: #333;
}

.result-content p {
    margin-bottom: 24px;
    color: #666;
}

.result-actions {
    display: flex;
    gap: 12px;
}

.result-actions button {
    padding: 8px 16px;
    border-radius: 4px;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.3s;
}

.result-actions button:first-child {
    background-color: #1890ff;
    color: white;
    border: none;
}

.result-actions button:last-child {
    background-color: white;
    color: #666;
    border: 1px solid #d9d9d9;
}

.result-actions button:hover {
    opacity: 0.8;
}
</style>