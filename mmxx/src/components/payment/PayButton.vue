<template>
    <div class="pay-button-container">
        <!-- 支付按钮 -->
        <button class="pay-button" :class="{ 'loading': loading }" @click="handlePay" :disabled="loading || disabled">
            <span v-if="loading">处理中...</span>
            <span v-else>{{ text || '去支付' }}</span>
        </button>

        <!-- 支付结果提示 -->
        <div v-if="showResult" class="pay-result" :class="resultClass">
            {{ resultMessage }}
        </div>
    </div>
</template>

<script>
import { ref, computed } from 'vue'
import { usePaymentStore } from '@/stores/payment'

export default {
    name: 'PayButton',
    props: {
        // 订单号
        orderNo: {
            type: String,
            required: true
        },
        // 订单标题
        subject: {
            type: String,
            required: true
        },
        // 支付金额
        amount: {
            type: [Number, String],
            required: true
        },
        // 用户ID
        userId: {
            type: [Number, String],
            required: true
        },
        // 按钮文本
        text: {
            type: String,
            default: '去支付'
        },
        // 是否禁用
        disabled: {
            type: Boolean,
            default: false
        }
    },

    setup(props, { emit }) {
        const paymentStore = usePaymentStore()
        const loading = ref(false)
        const paymentStatus = ref('')
        const errorMessage = ref('')

        // 显示结果消息
        const showResult = computed(() => paymentStatus.value !== '')

        // 结果样式
        const resultClass = computed(() => {
            if (paymentStatus.value === 'SUCCESS') return 'success'
            if (paymentStatus.value === 'FAILED') return 'error'
            if (paymentStatus.value === 'CANCELLED') return 'warning'
            return ''
        })

        // 结果消息
        const resultMessage = computed(() => {
            if (paymentStatus.value === 'SUCCESS') return '支付成功！'
            if (paymentStatus.value === 'FAILED') return `支付失败: ${errorMessage.value}`
            if (paymentStatus.value === 'CANCELLED') return '支付已取消'
            return ''
        })

        // 处理支付
        const handlePay = async () => {
            if (loading.value) return

            try {
                loading.value = true
                paymentStatus.value = ''
                errorMessage.value = ''

                // 构建订单信息
                const orderInfo = {
                    orderNo: props.orderNo,
                    subject: props.subject,
                    amount: props.amount,
                    userId: props.userId
                }

                // 创建支付宝支付订单
                await paymentStore.createAlipayPayment(orderInfo)

                // 监听支付状态变化
                const unwatch = paymentStore.$subscribe((mutation, state) => {
                    if (state.paymentStatus) {
                        paymentStatus.value = state.paymentStatus

                        if (state.error) {
                            errorMessage.value = state.error
                        }

                        // 触发状态变更事件
                        emit('status-change', state.paymentStatus)

                        // 支付完成，取消监听
                        if (['SUCCESS', 'FAILED', 'CANCELLED'].includes(state.paymentStatus)) {
                            unwatch()
                        }
                    }
                })
            } catch (error) {
                paymentStatus.value = 'FAILED'
                errorMessage.value = error.message || '创建支付订单失败'
                emit('error', error)
            } finally {
                loading.value = false
            }
        }

        return {
            loading,
            showResult,
            resultClass,
            resultMessage,
            handlePay
        }
    }
}
</script>

<style scoped>
.pay-button-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
}

.pay-button {
    background-color: #1677ff;
    color: white;
    border: none;
    border-radius: 4px;
    padding: 8px 16px;
    font-size: 14px;
    cursor: pointer;
    transition: all 0.3s;
}

.pay-button:hover {
    background-color: #4096ff;
}

.pay-button:disabled {
    background-color: #d9d9d9;
    cursor: not-allowed;
}

.pay-button.loading {
    background-color: #4096ff;
    position: relative;
}

.pay-result {
    font-size: 14px;
    padding: 5px 10px;
    border-radius: 4px;
}

.pay-result.success {
    color: #52c41a;
    background-color: #f6ffed;
    border: 1px solid #b7eb8f;
}

.pay-result.error {
    color: #f5222d;
    background-color: #fff1f0;
    border: 1px solid #ffa39e;
}

.pay-result.warning {
    color: #faad14;
    background-color: #fffbe6;
    border: 1px solid #ffe58f;
}
</style>