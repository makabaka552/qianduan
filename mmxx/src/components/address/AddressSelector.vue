<template>
  <div class="address-selector-container" @click.stop>
    <div class="selected-address" @click="toggleDropdown">
      <span class="selected-address-text">{{ selectedAddressText }}</span>
      <i class="dropdown-icon" :class="{ 'is-active': isDropdownVisible }">▼</i>
    </div>
    
    <!-- 地址选择弹窗 -->
    <div v-if="isDropdownVisible" class="address-dropdown">
      <div class="dropdown-header">
        <span>选择收货地址</span>
      </div>
      
      <!-- 加载中状态 -->
      <div v-if="loading" class="loading-state">
        <div class="spinner"></div>
        <span>正在加载地址...</span>
      </div>
      
      <!-- 地址列表 -->
      <div v-else-if="addresses.length > 0" class="address-list">
        <div
          v-for="address in addresses"
          :key="address.id"
          class="address-item"
          :class="{ 'is-selected': selectedAddress?.id === address.id }"
          @click="selectAddress(address)"
        >
          <div class="address-info">
            <div class="address-name">{{ address.name }}</div>
            <div class="address-detail">{{ address.address }}</div>
          </div>
          <div v-if="address.isDefault" class="default-tag">默认</div>
        </div>
      </div>
      
      <!-- 无地址状态 -->
      <div v-else class="empty-state">
        <div class="empty-icon">📍</div>
        <div class="empty-text">您还没有添加收货地址</div>
      </div>
      
      <!-- 添加地址按钮 -->
      <div class="add-address" @click="showAddressForm">
        <i class="add-icon">+</i>
        <span>添加新地址</span>
      </div>
    </div>

    <!-- 新增地址表单 -->
    <AddressForm
      v-if="isAddressFormVisible"
      @close="hideAddressForm"
      @address-added="handleAddressAdded"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useAddressStore } from '../../stores/addressStore';
import AddressForm from './AddressForm.vue';

const props = defineProps({
  modelValue: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['update:modelValue']);

const addressStore = useAddressStore();
const isDropdownVisible = ref(false);
const isAddressFormVisible = ref(false);

// 使用store中的地址列表
const addresses = computed(() => addressStore.addressList);
const loading = computed(() => addressStore.loading);

const selectedAddress = computed({
  get: () => props.modelValue || addressStore.selectedAddress,
  set: (value) => {
    emit('update:modelValue', value);
    addressStore.setSelectedAddress(value);
  }
});

// 计算显示的地址文本
const selectedAddressText = computed(() => {
  if (selectedAddress.value) {
    return selectedAddress.value.address.split(' ').slice(0, 2).join(' ');
  }
  return '请选择地址';
});

// 切换下拉框显示状态
const toggleDropdown = () => {
  isDropdownVisible.value = !isDropdownVisible.value;
  if (isDropdownVisible.value) {
    addressStore.fetchAddressList();
  }
};

// 选择地址
const selectAddress = (address) => {
  selectedAddress.value = address;
  isDropdownVisible.value = false;
};

// 显示地址表单
const showAddressForm = () => {
  isAddressFormVisible.value = true;
  isDropdownVisible.value = false;
};

// 隐藏地址表单
const hideAddressForm = () => {
  isAddressFormVisible.value = false;
  isDropdownVisible.value = true;
};

// 处理新地址添加成功
const handleAddressAdded = (newAddress) => {
  addressStore.fetchAddressList();
  selectAddress(newAddress);
  hideAddressForm();
};

// 点击外部关闭下拉框
const handleClickOutside = (event) => {
  const container = document.querySelector('.address-selector-container');
  if (container && !container.contains(event.target)) {
    isDropdownVisible.value = false;
  }
};

// 生命周期钩子
onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  // 确保地址状态已初始化
  addressStore.initialize();
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
.address-selector-container {
  position: relative;
  display: inline-block;
}

.selected-address {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: #f5f5f5;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.selected-address:hover {
  background: #f0f0f0;
}

.selected-address-text {
  font-size: 14px;
  color: #333;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-icon {
  font-size: 12px;
  color: #666;
  transition: transform 0.3s ease;
}

.dropdown-icon.is-active {
  transform: rotate(180deg);
}

.address-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  min-width: 300px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  overflow: hidden;
}

.dropdown-header {
  padding: 12px 16px;
  font-size: 16px;
  font-weight: 500;
  color: #333;
  border-bottom: 1px solid #f0f0f0;
}

.loading-state {
  padding: 24px;
  text-align: center;
  color: #666;
}

.spinner {
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 2px solid #f0f0f0;
  border-top-color: #1890ff;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  margin-right: 8px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.address-list {
  max-height: 300px;
  overflow-y: auto;
}

.address-item {
  padding: 12px 16px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  border-bottom: 1px solid #f5f5f5;
}

.address-item:hover {
  background-color: #f5f5f5;
}

.address-item.is-selected {
  background-color: #e6f7ff;
}

.address-info {
  flex: 1;
  min-width: 0;
}

.address-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.address-detail {
  font-size: 12px;
  color: #666;
  line-height: 1.5;
}

.default-tag {
  padding: 2px 6px;
  background: #ff4d4f;
  color: white;
  border-radius: 4px;
  font-size: 12px;
  margin-left: 12px;
  flex-shrink: 0;
}

.empty-state {
  padding: 32px 24px;
  text-align: center;
  color: #999;
}

.empty-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.empty-text {
  font-size: 14px;
}

.add-address {
  padding: 12px 16px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  color: #1890ff;
  font-size: 14px;
}

.add-address:hover {
  background-color: #f5f5f5;
}

.add-icon {
  font-size: 16px;
}
</style>