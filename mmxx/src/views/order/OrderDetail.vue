<!--订单详细-->
<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import orderService from "../../services/orderService";
import { refundPayment } from "../../api/payment";
import { orderApi } from "../../api/order";
import Map from "./Map.vue";

const route = useRoute();
const router = useRouter();

// 订单详细信息
const orderDetail = ref(null);
// 退款表单显示状态
const showRefundForm = ref(false);

const address = ref("");
// 退款表单数据
const refundData = ref({
  orderNo: "",
  refundAmount: 0,
  refundReason: "",
});
// 退款原因选项
const refundReasons = [
  "商品质量问题",
  "商品与描述不符",
  "不想要了/拍错了",
  "其他原因",
];
// 处理中状态
const loading = ref(false);

// 订单状态映射
const statusMap = {
  UNPAID: "待付款",
  PENDING: "待付款",
  PAID: "已付款",
  SHIPPED: "已发货",
  COMPLETED: "已完成",
  CANCELLED: "已取消",
  REFUNDED: "已退款",
  PARTIAL_REFUNDED: "部分退款",
  REVIEWED: "已评价",
};

// 获取订单详情
const getOrderDetail = async () => {
  const orderId = route.query.orderId || route.params.id;
  if (orderId) {
    orderDetail.value = await orderService.getOrderById(orderId);
    address.value = orderDetail.value.receiverAddress;
    console.log(address);
  }
};

onMounted(async () => {
  await getOrderDetail();
});

// 添加跳转到支付页面的方法
const goToPayment = () => {
  // 保存订单金额到localStorage，供支付页面使用
  localStorage.setItem("orderAmount", orderDetail.value.totalAmount);

  // 跳转到支付页面
  router.push({
    path: "/orderpayment",
    query: {
      orderNo: orderDetail.value.orderNo,
    },
  });
};

// 显示退款表单
const showRefund = () => {
  refundData.value.orderNo = orderDetail.value.orderNo;
  refundData.value.refundAmount = orderDetail.value.totalAmount;
  refundData.value.refundReason = "";
  showRefundForm.value = true;
};
// 手动完成订单
const manualComplete = async () => {
  try {
    loading.value = true;
    // 假设有 orderApi.completeOrder 方法，传入订单号
    const response = await orderApi.completeOrder(orderDetail.value.orderNo);
    if (response && response.success) {
      alert("订单已手动完成");
      await getOrderDetail();
    } else {
      alert(`手动完成失败：${response?.message || "未知错误"}`);
    }
  } catch (error) {
    alert(`手动完成失败：${error.message || "未知错误"}`);
  } finally {
    loading.value = false;
  }
};

// 提交退款申请
const submitRefund = async () => {
  try {
    loading.value = true;
    const response = await refundPayment({
      orderNo: refundData.value.orderNo,
      refundAmount: refundData.value.refundAmount,
      refundReason: refundData.value.refundReason,
    });
    if (response.data && response.data.success) {
      alert(`退款申请已提交，退款金额：￥${refundData.value.refundAmount}`);
      showRefundForm.value = false;
      // 刷新订单信息
      await getOrderDetail();
    } else {
      alert(`退款申请失败：${response?.message || "未知错误"}`);
    }
  } catch (error) {
    alert(`退款申请失败：${error.message || "未知错误"}`);
  } finally {
    loading.value = false;
  }
};

// 取消退款
const cancelRefund = () => {
  showRefundForm.value = false;
};

// 手动发货
const shipOrder = async () => {
  try {
    loading.value = true;
    const response = await orderApi.shipOrder(orderDetail.value.orderNo);

    if (response && response.success) {
      alert("订单发货成功");
      // 刷新订单信息
      await getOrderDetail();
    } else {
      alert(`订单发货失败：${response?.message || "未知错误"}`);
    }
  } catch (error) {
    alert(`订单发货失败：${error.message || "未知错误"}`);
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="order-detail">
    <div class="detail-container">
      <h2>订单详情</h2>

      <div v-if="orderDetail">
        <!-- 订单状态 -->
        <section class="status-section">
          <div class="status-header">
            <h3>
              订单状态：<span class="status-text">{{
                statusMap[orderDetail.status]
              }}</span>
            </h3>
            <div class="order-no">订单编号：{{ orderDetail.orderNo }}</div>
          </div>
          <div class="status-timeline">
            <div class="timeline-item" :class="{ active: true }">
              <div class="timeline-dot"></div>
              <div class="timeline-content">
                <div class="timeline-title">订单创建</div>
                <div class="timeline-time">{{ orderDetail.createdTime }}</div>
              </div>
            </div>
            <div
              v-if="orderDetail.paymentTime"
              class="timeline-item"
              :class="{ active: orderDetail.status !== 'unpaid' }"
            >
              <div class="timeline-dot"></div>
              <div class="timeline-content">
                <div class="timeline-title">支付完成</div>
                <div class="timeline-time">{{ orderDetail.paymentTime }}</div>
              </div>
            </div>
            <div
              v-if="orderDetail.shipTime"
              class="timeline-item"
              :class="{
                active:
                  orderDetail.status === 'shipped' ||
                  orderDetail.status === 'completed',
              }"
            >
              <div class="timeline-dot"></div>
              <div class="timeline-content">
                <div class="timeline-title">商品发货</div>
                <div class="timeline-time">{{ orderDetail.shipTime }}</div>

                <div v-if="!orderDetail.completeTime" class="map-demo">
                  <span />
                  <Map :address="address" />
                </div>
                <div v-else class="delivery-complete">
                  快递已送达，若有疑惑请联系客服
                </div>
                
              </div>
            </div>
            <div
              v-if="orderDetail.completeTime"
              class="timeline-item"
              :class="{ active: orderDetail.status === 'completed' }"
            >
              <div class="timeline-dot"></div>
              <div class="timeline-content">
                <div class="timeline-title">订单完成</div>
                <div class="timeline-time">{{ orderDetail.completeTime }}</div>
              </div>
            </div>
          </div>
        </section>

        <!-- 收货信息 -->
        <section class="address-section">
          <h3>收货信息</h3>
          <div class="address-info">
            <p class="name-phone">
              {{ orderDetail.receiverName }} {{ orderDetail.receiverPhone }}
            </p>
            <p class="address-detail">{{ orderDetail.receiverAddress }}</p>
          </div>
        </section>

        <!-- 商品信息 -->
        <section class="items-section">
          <h3>商品信息</h3>
          <div class="items-list">
            <div v-for="item in orderDetail.items" :key="item.id" class="item">
              <div class="item-image-wrapper">
                <img
                  :src="item.imageUrl || item.image"
                  :alt="item.name"
                  class="item-image"
                />
              </div>
              <div class="item-info">
                <h4>{{ item.productName }}</h4>
                <p class="specs">
                  <span v-for="(value, key) in item.specifications" :key="key">
                    {{ key }}: {{ value }}
                  </span>
                </p>
                <div class="item-price-info">
                  <span class="item-price">¥{{ item.price }}</span>
                  <span class="item-quantity">x{{ item.quantity }}</span>
                  <span class="item-subtotal"
                    >¥{{ (item.price * item.quantity).toFixed(2) }}</span
                  >
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- 支付信息 -->
        <section class="payment-section">
          <h3>支付信息</h3>
          <div class="payment-info">
            <div class="payment-item">
              <span>支付方式：</span>
              <span>{{ orderDetail.paymentMethod || "未支付" }}</span>
            </div>
            <div class="payment-item">
              <span>商品总额：</span>
              <span>¥{{ orderDetail.totalAmount.toFixed(2) }}</span>
            </div>
            <div class="payment-item total">
              <span>实付金额：</span>
              <span class="amount"
                >¥{{ orderDetail.totalAmount.toFixed(2) }}</span
              >
            </div>
          </div>

          <!-- 操作按钮区域 -->
          <div class="order-actions">
            <!-- 待付款状态显示支付按钮 -->
            <button
              v-if="
                orderDetail.status === 'UNPAID' ||
                orderDetail.status === 'PENDING'
              "
              class="action-button pay-button"
              @click="goToPayment"
            >
              立即支付
            </button>

            <!-- 已付款状态显示申请退款按钮 -->
            <button
              v-if="
                ['PAID', 'SHIPPED', 'COMPLETED'].includes(orderDetail.status)
              "
              class="action-button refund-button"
              @click="showRefund"
            >
              申请退款
            </button>

            <!-- 手动完成按钮，仅在已发货状态下显示 -->
            <button
              v-if="orderDetail.status === 'SHIPPED'"
              class="action-button complete-button"
              @click="manualComplete"
              :disabled="loading"
            >
              {{ loading ? "处理中..." : "手动完成" }}
            </button>

            <!-- 管理员功能：已付款状态显示手动发货按钮 -->
            <button
              v-if="orderDetail.status === 'PAID'"
              class="action-button ship-button"
              @click="shipOrder"
              :disabled="loading"
            >
              {{ loading ? "处理中..." : "手动发货" }}
            </button>
          </div>
        </section>
      </div>
      <div v-else class="loading-state">
        <div class="loading-spinner"></div>
        <p>正在加载订单详情...</p>
      </div>
    </div>

    <!-- 退款表单弹窗 -->
    <div v-if="showRefundForm" class="modal-overlay">
      <div class="modal-content">
        <h3>申请退款</h3>
        <div class="form-group">
          <label for="refundAmount">退款金额</label>
          <input
            type="number"
            id="refundAmount"
            v-model="refundData.refundAmount"
            :max="orderDetail.totalAmount"
            step="0.01"
            min="0.01"
          />
        </div>
        <div class="form-group">
          <label for="refundReason">退款原因</label>
          <select id="refundReason" v-model="refundData.refundReason">
            <option value="">请选择退款原因</option>
            <option
              v-for="reason in refundReasons"
              :key="reason"
              :value="reason"
            >
              {{ reason }}
            </option>
          </select>
        </div>
        <div class="modal-actions">
          <button
            class="cancel-button"
            @click="cancelRefund"
            :disabled="loading"
          >
            取消
          </button>
          <button
            class="submit-button"
            @click="submitRefund"
            :disabled="loading || !refundData.refundReason"
          >
            {{ loading ? "处理中..." : "提交" }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.order-detail {
  min-height: 100vh;
  padding: 40px 20px;
  background: linear-gradient(135deg, #f6f9fc 0%, #eef2f7 100%);
  font-family: "Segoe UI", "PingFang SC", "Hiragino Sans", Arial, sans-serif;
}

.detail-container {
  max-width: 1000px;
  margin: 0 auto;
  padding: 36px 40px;
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.05);
}

h2 {
  text-align: center;
  margin-bottom: 36px;
  color: #2c3e50;
  font-size: 2rem;
  font-weight: 600;
  letter-spacing: 1px;
}

section {
  margin-bottom: 32px;
  padding: 28px 24px;
  border-radius: 16px;
  background: #f8fafd;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.03);
  border: 1px solid rgba(0, 0, 0, 0.02);
}

h3 {
  margin-bottom: 20px;
  color: #2c3e50;
  font-size: 1.2rem;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.status-text {
  color: #409eff;
  font-weight: 500;
}

/* 状态时间线样式 */
.status-timeline {
  /* display: flex; */
  justify-content: space-between;
  padding: 40px 0;
  margin: 0 20px;
}

.timeline-item {
  position: relative;
  z-index: 2;
  text-align: center;
  flex: 1;
  padding: 40px 0;
}
.timeline-item::before {
  content: "";
  position: absolute;
  top: 72px;
  left: 0;
  right: 0;
  height: 2px;
  background: #e4e7ed;
  z-index: -1;
}

.timeline-dot {
  width: 12px;
  height: 12px;
  background: #e4e7ed;
  border-radius: 50%;
  margin: 0 auto 10px;
  transition: all 0.3s;
}

.timeline-item.active .timeline-dot {
  background: #409eff;
  box-shadow: 0 0 0 4px rgba(64, 158, 255, 0.2);
}

.timeline-content {
  padding: 0 10px;
}

.timeline-title {
  color: #2c3e50;
  font-size: 14px;
  margin-bottom: 5px;
  font-weight: 500;
}

.timeline-time {
  color: #909399;
  font-size: 12px;
}

/* 地址信息样式 */
.address-info {
  padding: 20px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
}

.name-phone {
  font-weight: 500;
  color: #2c3e50;
  margin-bottom: 8px;
  font-size: 15px;
}

.address-detail {
  color: #606266;
  font-size: 14px;
  line-height: 1.6;
}

/* 商品列表样式 */
.items-list {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
}

.item {
  display: flex;
  padding: 20px;
  border-bottom: 1px solid #ebeef5;
  transition: background-color 0.3s;
}

.item:hover {
  background-color: #f8fafd;
}

.item-image-wrapper {
  width: 100px;
  height: 100px;
  margin-right: 20px;
  border-radius: 12px;
  overflow: hidden;
  background: #f5f7fa;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.item-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.item-image:hover {
  transform: scale(1.05);
}

.item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.item-info h4 {
  margin: 0 0 8px;
  font-size: 16px;
  color: #2c3e50;
  font-weight: 500;
}

.specs {
  color: #909399;
  font-size: 14px;
  margin-bottom: 10px;
}

.specs span {
  margin-right: 15px;
  background: #f5f7fa;
  padding: 2px 8px;
  border-radius: 4px;
}

.item-price-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.item-price {
  color: #f56c6c;
  font-size: 16px;
  font-weight: 600;
}

.item-quantity {
  color: #606266;
  font-size: 14px;
  background: #f5f7fa;
  padding: 2px 8px;
  border-radius: 4px;
}

.item-subtotal {
  color: #ff9900;
  font-weight: 600;
  font-size: 16px;
}

/* 支付信息样式 */
.payment-info {
  background: #fff;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.02);
}

.payment-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  color: #606266;
  font-size: 14px;
}

.payment-item.total {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
  color: #2c3e50;
  font-size: 16px;
}

.amount {
  color: #f56c6c;
  font-size: 20px;
  font-weight: 600;
}

/* 操作按钮样式 */
.order-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 24px;
}

.action-button {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.pay-button {
  background-color: #409eff;
  color: white;
}

.pay-button:hover {
  background-color: #66b1ff;
}

.refund-button {
  background-color: #ff9800;
  color: white;
}

.refund-button:hover {
  background-color: #ffac33;
}

.ship-button {
  background-color: #67c23a;
  color: white;
}

.ship-button:hover {
  background-color: #85ce61;
}

.ship-button:disabled,
.refund-button:disabled,
.pay-button:disabled {
  background-color: #c0c4cc;
  cursor: not-allowed;
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  padding: 30px;
  border-radius: 12px;
  width: 400px;
  max-width: 90%;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #2c3e50;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  font-size: 16px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
}

.cancel-button {
  padding: 10px 20px;
  background-color: #f2f6fc;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
  color: #606266;
  font-weight: 500;
  cursor: pointer;
}

.submit-button {
  padding: 10px 20px;
  background-color: #409eff;
  border: none;
  border-radius: 8px;
  color: white;
  font-weight: 500;
  cursor: pointer;
}

.submit-button:disabled {
  background-color: #a0cfff;
  cursor: not-allowed;
}

/* 加载状态样式 */
.loading-state {
  text-align: center;
  padding: 40px 0;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  margin: 0 auto 20px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #409eff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .detail-container {
    padding: 20px;
  }

  .status-timeline {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 20px 0;
  }

  .status-timeline::before {
    width: 2px;
    height: 100%;
    top: 0;
    left: 6px;
  }

  .timeline-item {
    margin-bottom: 20px;
    text-align: left;
    padding-left: 30px;
  }

  .timeline-dot {
    position: absolute;
    left: 0;
    top: 0;
    margin: 0;
  }

  .item {
    flex-direction: column;
  }

  .item-image-wrapper {
    margin-right: 0;
    margin-bottom: 15px;
  }

  .item-price-info {
    flex-wrap: wrap;
    gap: 10px;
  }
  .map-demo {
    height: 500px;
    width: 800px;
  }
}
</style>