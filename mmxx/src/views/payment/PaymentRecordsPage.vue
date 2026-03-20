<template>
    <div class="payment-records-page">
        <div class="page-header">
            <h2>支付记录</h2>
        </div>

        <div class="page-content">
            <!-- 支付记录列表组件 -->
            <PaymentRecordList :user-id="userId" @view-detail="handleViewDetail" @continue-pay="handleContinuePay"
                @refund="handleRefund" @cancel="handleCancel" />
        </div>

        <!-- 退款表单弹窗 -->
        <div v-if="showRefundForm" class="modal-overlay" @click="closeRefundForm">
            <div class="modal-content" @click.stop>
                <div class="modal-header">
                    <h3>申请退款</h3>
                    <button class="close-button" @click="closeRefundForm">&times;</button>
                </div>
                <div class="modal-body">
                    <RefundForm :order-no="currentRecord.orderNo" :payment-amount="currentRecord.amount"
                        @success="handleRefundSuccess" @error="handleRefundError" @cancel="closeRefundForm" />
                </div>
            </div>
        </div>
    </div>
</template>

<script>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import PaymentRecordList from '@/components/payment/PaymentRecordList.vue'
import RefundForm from '@/components/payment/RefundForm.vue'

export default {
    name: 'PaymentRecordsPage',
    components: {
        PaymentRecordList,
        RefundForm
    },

    setup() {
        const router = useRouter()
        const userStore = useUserStore()

        // 当前用户ID
        const userId = computed(() => userStore.user?.id)

        // 退款表单显示状态
        const showRefundForm = ref(false)

        // 当前操作的支付记录
        const currentRecord = ref({})

        // 查看支付详情
        const handleViewDetail = (record) => {
            router.push({
                name: 'PaymentDetail',
                params: { id: record.id }
            })
        }

        // 继续支付
        const handleContinuePay = (record) => {
            router.push({
                name: 'Payment',
                params: { orderNo: record.orderNo },
                query: {
                    subject: record.subject,
                    amount: record.amount
                }
            })
        }

        // 申请退款
        const handleRefund = (record) => {
            currentRecord.value = record
            showRefundForm.value = true
        }

        // 关闭退款表单
        const closeRefundForm = () => {
            showRefundForm.value = false
            currentRecord.value = {}
        }

        // 处理退款成功
        const handleRefundSuccess = (refundData) => {
            // 显示成功提示
            alert(`退款申请已提交，退款金额：￥${refundData.refundAmount}`)
            closeRefundForm()

            // 刷新页面或组件以显示最新状态
            window.location.reload()
        }

        // 处理退款错误
        const handleRefundError = (error) => {
            alert(`退款申请失败：${error.message}`)
        }

        // 处理取消支付
        const handleCancel = (record) => {
            // 已在组件内处理，这里无需额外操作
        }

        return {
            userId,
            showRefundForm,
            currentRecord,
            handleViewDetail,
            handleContinuePay,
            handleRefund,
            handleCancel,
            closeRefundForm,
            handleRefundSuccess,
            handleRefundError
        }
    }
}
</script>

<style scoped>
.payment-records-page {
    max-width: 960px;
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

.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000;
}

.modal-content {
    background-color: white;
    border-radius: 8px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    width: 90%;
    max-width: 560px;
    max-height: 90vh;
    overflow-y: auto;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 24px;
    border-bottom: 1px solid #f0f0f0;
}

.modal-header h3 {
    margin: 0;
    font-size: 18px;
    color: #333;
}

.close-button {
    background: none;
    border: none;
    font-size: 24px;
    color: #999;
    cursor: pointer;
}

.modal-body {
    padding: 0;
}
</style>