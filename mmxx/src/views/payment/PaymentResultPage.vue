<template>
    <div class="payment-result-page">
        <div class="result-container" :class="statusClass">
            <div class="result-icon">
                <i :class="iconClass"></i>
            </div>

            <div class="result-content">
                <h2>{{ title }}</h2>
                <p>{{ message }}</p>

                <div class="order-info" v-if="status === 'success'">
                    <div class="info-item">
                        <span class="label">订单编号：</span>
                        <span class="value">{{ orderNo }}</span>
                    </div>
                    <div class="info-item">
                        <span class="label">支付金额：</span>
                        <span class="value amount">￥{{ amount }}</span>
                    </div>
                    <div class="info-item">
                        <span class="label">支付时间：</span>
                        <span class="value">{{ paymentTime }}</span>
                    </div>
                </div>

                <div class="action-buttons">
                    <button class="primary-button" @click="goToOrderDetail">查看订单</button>
                    <button class="secondary-button" @click="goToHome">返回首页</button>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPaymentStatus } from '@/api/payment'

export default {
    name: 'PaymentResultPage',

    setup() {
        const route = useRoute()
        const router = useRouter()

        // 支付状态参数
        const status = ref(route.query.status || '')
        const orderNo = ref(route.query.orderNo || '')
        const amount = ref(route.query.amount || '0.00')
        const paymentTime = ref(route.query.time || new Date().toLocaleString())

        // 根据状态计算样式和文本
        const statusClass = computed(() => {
            if (status.value === 'success') return 'success'
            if (status.value === 'error') return 'error'
            if (status.value === 'processing') return 'processing'
            return ''
        })

        const iconClass = computed(() => {
            if (status.value === 'success') return 'icon-success'
            if (status.value === 'error') return 'icon-error'
            if (status.value === 'processing') return 'icon-processing'
            return ''
        })

        const title = computed(() => {
            if (status.value === 'success') return '支付成功'
            if (status.value === 'error') return '支付失败'
            if (status.value === 'processing') return '支付处理中'
            return '支付结果'
        })

        const message = computed(() => {
            if (status.value === 'success') {
                return `您已成功支付订单金额 ￥${amount.value}`
            }
            if (status.value === 'error') {
                return route.query.errorMsg || '支付过程中发生错误，请稍后重试'
            }
            if (status.value === 'processing') {
                return route.query.msg || '订单支付正在处理中，请稍候查询结果'
            }
            return '感谢您的购买'
        })

        // 如果有订单号但没有状态，查询支付状态
        const checkPaymentStatus = async () => {
            if (orderNo.value && !status.value) {
                try {
                    const res = await getPaymentStatus(orderNo.value)
                    const paymentRecord = res.data

                    if (paymentRecord) {
                        status.value = paymentRecord.paymentStatus === 'SUCCESS' ? 'success' :
                            paymentRecord.paymentStatus === 'PROCESSING' ? 'processing' : 'error'

                        amount.value = paymentRecord.amount
                        if (paymentRecord.paymentTime) {
                            paymentTime.value = new Date(paymentRecord.paymentTime).toLocaleString()
                        }
                    }
                } catch (error) {
                    console.error('查询支付状态失败:', error)
                }
            }
        }

        // 跳转到订单详情
        const goToOrderDetail = () => {
            router.push({
                path: `/order/${orderNo.value}`,
            })
        }

        // 返回首页
        const goToHome = () => {
            router.push('/')
        }

        onMounted(checkPaymentStatus)

        return {
            status,
            orderNo,
            amount,
            paymentTime,
            statusClass,
            iconClass,
            title,
            message,
            goToOrderDetail,
            goToHome
        }
    }
}
</script>

<style scoped>
.payment-result-page {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 80vh;
    padding: 24px;
}

.result-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    background-color: white;
    border-radius: 8px;
    padding: 40px;
    max-width: 600px;
    width: 100%;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
    text-align: center;
}

.result-container.success {
    border-top: 4px solid #52c41a;
}

.result-container.error {
    border-top: 4px solid #ff4d4f;
}

.result-container.processing {
    border-top: 4px solid #1890ff;
}

.result-icon {
    font-size: 64px;
    margin-bottom: 24px;
}

.icon-success {
    color: #52c41a;
}

.icon-error {
    color: #ff4d4f;
}

.icon-processing {
    color: #1890ff;
}

.result-content h2 {
    margin-top: 0;
    margin-bottom: 16px;
    font-size: 24px;
    color: #333;
}

.result-content p {
    font-size: 16px;
    color: #666;
    margin-bottom: 24px;
}

.order-info {
    background-color: #f9f9f9;
    border-radius: 8px;
    padding: 16px;
    margin-bottom: 24px;
    width: 100%;
    text-align: left;
}

.info-item {
    margin-bottom: 8px;
    display: flex;
    justify-content: space-between;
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

.action-buttons {
    display: flex;
    gap: 16px;
    margin-top: 8px;
}

.primary-button,
.secondary-button {
    padding: 10px 20px;
    border-radius: 4px;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.3s;
}

.primary-button {
    background-color: #1890ff;
    color: white;
    border: none;
}

.secondary-button {
    background-color: white;
    color: #666;
    border: 1px solid #d9d9d9;
}

.primary-button:hover {
    background-color: #40a9ff;
}

.secondary-button:hover {
    background-color: #f5f5f5;
}

@media (max-width: 576px) {
    .payment-result-page {
        padding: 16px;
    }

    .result-container {
        padding: 24px;
    }

    .action-buttons {
        flex-direction: column;
    }
}
</style>