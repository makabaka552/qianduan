<template>
    <div class="payment-record-list">
        <div v-if="loading" class="loading-container">
            正在加载支付记录...
        </div>

        <div v-else-if="!records || records.length === 0" class="empty-container">
            <p>暂无支付记录</p>
        </div>

        <ul v-else class="record-list">
            <li v-for="record in records" :key="record.id" class="record-item">
                <div class="record-header">
                    <div class="order-info">
                        <span class="order-no">订单号：{{ record.orderNo }}</span>
                        <span class="order-date">{{ formatDate(record.createTime) }}</span>
                    </div>
                    <div class="status-badge" :style="{ backgroundColor: getStatusColor(record.paymentStatus) }">
                        {{ getStatusText(record.paymentStatus) }}
                    </div>
                </div>

                <div class="record-body">
                    <div class="record-subject">{{ record.subject }}</div>
                    <div class="record-amount">￥{{ record.amount }}</div>
                </div>

                <div class="record-footer">
                    <div class="payment-method">支付方式：{{ getMethodText(record.paymentMethod) }}</div>

                    <!-- 支付成功或处理中的订单可以查看详情 -->
                    <button v-if="record.paymentStatus === 'SUCCESS' || record.paymentStatus === 'PROCESSING'"
                        class="detail-button" @click="handleViewDetail(record)">
                        查看详情
                    </button>

                    <!-- 待支付的订单可以继续支付 -->
                    <button v-if="record.paymentStatus === 'PENDING'" class="pay-button"
                        @click="handleContinuePay(record)">
                        继续支付
                    </button>

                    <!-- 支付成功的订单可以申请退款 -->
                    <button v-if="record.paymentStatus === 'SUCCESS'" class="refund-button"
                        @click="handleRefund(record)">
                        申请退款
                    </button>

                    <!-- 待支付的订单可以取消 -->
                    <button v-if="record.paymentStatus === 'PENDING'" class="cancel-button"
                        @click="handleCancel(record)">
                        取消订单
                    </button>
                </div>
            </li>
        </ul>
    </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue'
import { usePaymentStore } from '@/stores/payment'
import { formatPaymentStatus, formatPaymentMethod } from '@/utils/payment'

export default {
    name: 'PaymentRecordList',
    props: {
        // 用户ID
        userId: {
            type: [Number, String],
            required: true
        }
    },

    setup(props, { emit }) {
        const paymentStore = usePaymentStore()
        const loading = ref(false)
        const records = ref([])

        // 获取支付记录
        const fetchRecords = async () => {
            loading.value = true
            try {
                const result = await paymentStore.fetchPaymentRecords(props.userId)
                records.value = result
            } catch (error) {
                console.error('获取支付记录失败:', error)
            } finally {
                loading.value = false
            }
        }

        // 格式化日期
        const formatDate = (dateString) => {
            if (!dateString) return ''
            const date = new Date(dateString)
            return date.toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            })
        }

        // 获取状态文本
        const getStatusText = (status) => {
            return formatPaymentStatus(status).text
        }

        // 获取状态颜色
        const getStatusColor = (status) => {
            return formatPaymentStatus(status).color
        }

        // 获取支付方式文本
        const getMethodText = (method) => {
            return formatPaymentMethod(method)
        }

        // 查看详情
        const handleViewDetail = (record) => {
            emit('view-detail', record)
        }

        // 继续支付
        const handleContinuePay = (record) => {
            emit('continue-pay', record)
        }

        // 申请退款
        const handleRefund = (record) => {
            emit('refund', record)
        }

        // 取消订单
        const handleCancel = async (record) => {
            try {
                await paymentStore.cancelPayment(record.orderNo)
                await fetchRecords() // 刷新列表
                emit('cancel', record)
            } catch (error) {
                console.error('取消支付失败:', error)
            }
        }

        // 组件挂载时获取记录
        onMounted(fetchRecords)

        return {
            loading,
            records,
            formatDate,
            getStatusText,
            getStatusColor,
            getMethodText,
            handleViewDetail,
            handleContinuePay,
            handleRefund,
            handleCancel
        }
    }
}
</script>

<style scoped>
.payment-record-list {
    width: 100%;
    padding: 16px;
}

.loading-container,
.empty-container {
    text-align: center;
    padding: 20px;
    color: #999;
}

.record-list {
    list-style: none;
    padding: 0;
    margin: 0;
}

.record-item {
    border: 1px solid #eaeaea;
    border-radius: 4px;
    margin-bottom: 16px;
    padding: 16px;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
    background-color: #fff;
}

.record-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    padding-bottom: 8px;
    border-bottom: 1px solid #f0f0f0;
}

.order-info {
    display: flex;
    flex-direction: column;
}

.order-no {
    font-weight: bold;
    font-size: 14px;
}

.order-date {
    font-size: 12px;
    color: #999;
    margin-top: 4px;
}

.status-badge {
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 12px;
    color: white;
}

.record-body {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
}

.record-subject {
    font-size: 16px;
    color: #333;
}

.record-amount {
    font-size: 18px;
    font-weight: bold;
    color: #ff4d4f;
}

.record-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 12px;
    padding-top: 8px;
    border-top: 1px solid #f0f0f0;
}

.payment-method {
    font-size: 13px;
    color: #666;
}

.detail-button,
.pay-button,
.refund-button,
.cancel-button {
    padding: 4px 12px;
    border-radius: 4px;
    font-size: 13px;
    cursor: pointer;
    border: none;
    margin-left: 8px;
}

.detail-button {
    background-color: #e6f7ff;
    color: #1890ff;
    border: 1px solid #91d5ff;
}

.pay-button {
    background-color: #1890ff;
    color: white;
}

.refund-button {
    background-color: #fff1f0;
    color: #ff4d4f;
    border: 1px solid #ffa39e;
}

.cancel-button {
    background-color: #f5f5f5;
    color: #666;
    border: 1px solid #d9d9d9;
}

.detail-button:hover,
.pay-button:hover,
.refund-button:hover,
.cancel-button:hover {
    opacity: 0.8;
}
</style>