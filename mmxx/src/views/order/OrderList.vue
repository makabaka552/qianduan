<template>
  <div class="order-container">
    <h2 class="page-title">我的订单</h2>

    <!-- 订单列表 -->
    <div class="order-list" v-if="orders.length > 0">
      <div v-for="order in orders" :key="order.id" class="order-item">
        <div class="order-header">
          <span class="order-no">订单号：{{ order.orderNo }}</span>
          <span class="order-status" :class="{
            'status-paid': order.status === 'PAID',
            'status-shipped': order.status === 'SHIPPED',
            'status-completed': order.status === 'COMPLETED',
            'status-cancelled': order.status === 'CANCELLED',
            'status-refunded': order.status === 'REFUNDED' || order.status === 'PARTIAL_REFUNDED'
          }">
            {{ getStatusText(order.status) }}
          </span>
        </div>

        <div class="order-content">
          <div v-for="item in order.items" :key="item.id" class="product-item">
            <img :src="item.imageUrl" :alt="item.productName" class="product-image">
            <div class="product-info">
              <h3 class="product-name">{{ item.productName }}</h3>
              <p class="product-price">¥{{ item.price }}</p>
              <p class="product-quantity">x{{ item.quantity }}</p>
            </div>
          </div>
        </div>

        <div class="order-footer">
          <div class="order-total">
            总计：<span class="total-amount">¥{{ order.totalAmount }}</span>
          </div>
          <div class="order-actions">
            <button class="btn-detail" @click="viewOrderDetail(order.id)">查看详情</button>

            <!-- 待付款订单可以取消 -->
            <button v-if="order.status === 'UNPAID' || order.status === 'PENDING'" class="btn-cancel"
              @click="cancelOrder(order.id)">
              取消订单
            </button>

            <!-- 已付款订单可以申请退款和手动发货 -->

            <button v-if="order.status === 'PAID'" class="btn-ship" :disabled="loading"
              @click="shipOrder(order.orderNo)">
              {{ loading ? '处理中...' : '手动发货' }}
            </button>



            <!-- 已取消或已完成的订单可以删除 -->
            <button v-if="order.status === 'CANCELLED' || order.status === 'COMPLETED' || order.status === 'REVIEWED'"
              class="btn-delete" @click="deleteOrder(order.id)">
              删除订单
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else class="empty-state">
      <p>暂无订单</p>
    </div>

    <!-- 订单详情弹窗 -->
    <el-dialog v-model="dialogVisible" title="订单详情" width="50%">
      <div v-if="currentOrder" class="order-detail">
        <div class="detail-section">
          <h3>订单信息</h3>
          <p>订单号：{{ currentOrder.orderNo }}</p>
          <p>创建时间：{{ formatDate(currentOrder.createdTime) }}</p>
          <p>订单状态：{{ getStatusText(currentOrder.status) }}</p>
        </div>

        <div class="detail-section">
          <h3>收货信息</h3>
          <p>收货人：{{ currentOrder.receiverName }}</p>
          <p>联系电话：{{ currentOrder.receiverPhone }}</p>
          <p>收货地址：{{ currentOrder.receiverAddress }}</p>
        </div>

        <div class="detail-section">
          <h3>商品信息</h3>
          <div v-for="item in currentOrder.items" :key="item.id" class="detail-product-item">
            <img :src="item.imageUrl" :alt="item.productName" class="detail-product-image">
            <div class="detail-product-info">
              <h4>{{ item.productName }}</h4>
              <p>单价：¥{{ item.price }}</p>
              <p>数量：{{ item.quantity }}</p>
            </div>
          </div>
        </div>

        <div class="detail-section total-section">
          <h3>订单总额</h3>
          <p class="total-amount">¥{{ currentOrder.totalAmount }}</p>
        </div>
      </div>
    </el-dialog>


  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useRouter } from 'vue-router'
import orderService from '../../services/orderService'
import { orderApi } from '../../api/order'

const router = useRouter()
const orders = ref([])
const currentOrder = ref(null)
const dialogVisible = ref(false)
const loading = ref(false)



// 获取订单列表
const fetchOrders = async () => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }
    orders.value = await orderService.getOrders()
  } catch (error) {
    ElMessage.error('获取订单列表失败')
    console.error('获取订单列表失败:', error)
  }
}

// 查看订单详情
const viewOrderDetail = (orderId) => {
  router.push({
    path: `/order/${orderId}`,
    query: {
      orderId: orderId
    }
  })
}

// 取消订单
const cancelOrder = async (orderId) => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    // 确保orderId是数字类型
    const orderIdNum = parseInt(orderId)
    if (isNaN(orderIdNum)) {
      ElMessage.error('无效的订单ID')
      return
    }

    await orderService.cancelOrder(orderIdNum)

    ElMessage.success('订单取消成功')
    await fetchOrders()
  } catch (error) {
    ElMessage.error('取消订单失败：' + (error.response?.data?.message || '请稍后重试'))
    console.error('取消订单失败:', error)
  }
}

// 删除订单
const deleteOrder = async (orderId) => {
  try {
    const token = localStorage.getItem('token')
    if (!token) {
      router.push('/login')
      return
    }

    // 确保orderId是数字类型
    const orderIdNum = parseInt(orderId)
    if (isNaN(orderIdNum)) {
      ElMessage.error('无效的订单ID')
      return
    }

    await orderService.deleteOrder(orderIdNum)

    ElMessage.success('订单删除成功')
    await fetchOrders()
  } catch (error) {
    ElMessage.error('删除订单失败：' + (error.response?.data?.message || '请稍后重试'))
    console.error('删除订单失败:', error)
  }
}

// 手动发货
const shipOrder = async (orderno) => {
  try {
    loading.value = true
    const response = await orderApi.shipOrder(orderno)

    if (response && response.success) {
      alert('订单发货成功')
      // 刷新订单信息
      await fetchOrders()
    } else {
      alert(`订单发货失败：${response?.message || '未知错误'}`)
    }
  } catch (error) {
    alert(`订单发货失败：${error.message || '未知错误'}`)
  } finally {
    loading.value = false
  }
}




// 格式化日期
const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 获取订单状态文本
const getStatusText = (status) => {
  const statusMap = {
    'UNPAID': '待付款',
    'PENDING': '待付款',
    'PAID': '已付款',
    'SHIPPED': '已发货',
    'COMPLETED': '已完成',
    'CANCELLED': '已取消',
    'REFUNDED': '已退款',
    'PARTIAL_REFUNDED': '部分退款',
    'REVIEWED': '已评价'
  }
  return statusMap[status] || status
}

onMounted(() => {
  fetchOrders()
})
</script>

<style scoped>
.order-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.page-title {
  font-size: 24px;
  margin-bottom: 20px;
  color: #333;
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.order-item {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.order-no {
  color: #666;
}

.order-status {
  font-weight: bold;
}

.status-paid {
  color: #409EFF;
}

.status-shipped {
  color: #E6A23C;
}

.status-completed {
  color: #67C23A;
}

.status-cancelled {
  color: #909399;
}

.status-refunded {
  color: #722ED1;
}

.order-content {
  padding: 15px 0;
}

.product-item {
  display: flex;
  gap: 15px;
  margin-bottom: 15px;
}

.product-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}

.product-info {
  flex: 1;
}

.product-name {
  margin: 0 0 5px;
  font-size: 16px;
}

.product-price {
  color: #E02020;
  margin: 5px 0;
}

.product-quantity {
  color: #666;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.total-amount {
  color: #E02020;
  font-weight: bold;
  font-size: 18px;
}

.order-actions {
  display: flex;
  gap: 10px;
}

.order-actions button {
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  border: none;
  font-size: 14px;
  transition: all 0.3s;
}

.btn-detail {
  background-color: #409EFF;
  color: white;
}

.btn-detail:hover {
  background-color: #66b1ff;
}

.btn-cancel {
  background-color: #909399;
  color: white;
}

.btn-cancel:hover {
  background-color: #a6a9ad;
}

.btn-delete {
  background-color: #F56C6C;
  color: white;
}

.btn-delete:hover {
  background-color: #f78989;
}

.btn-refund {
  background-color: #ff9800;
  color: white;
}

.btn-refund:hover {
  background-color: #ffac33;
}

.btn-ship {
  background-color: #67C23A;
  color: white;
}

.btn-ship:hover {
  background-color: #85ce61;
}

.btn-ship:disabled {
  background-color: #c0c4cc;
  cursor: not-allowed;
}

.empty-state {
  text-align: center;
  padding: 40px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.detail-section {
  margin-bottom: 20px;
}

.detail-section h3 {
  margin-bottom: 10px;
  font-size: 18px;
  color: #333;
}

.detail-product-item {
  display: flex;
  gap: 15px;
  margin-bottom: 15px;
}

.detail-product-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
}

.total-section {
  text-align: right;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
}
</style>