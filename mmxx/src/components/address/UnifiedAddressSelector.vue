<template>
  <div :class="[mode === 'global' ? 'global-address-selector' : 'address-selector-container']" @click.stop>
    <!-- 选择的地址显示区域 -->
    <div class="selected-address" @click="toggleDropdown">
      <!-- 全局模式下的地址显示 -->
      <template v-if="mode === 'global'">
        <div v-if="selectedAddress">
          <div class="address-info">
            <span class="address-location">{{ selectedAddress.address }}</span>
            <span class="address-person">{{ selectedAddress.name }} {{ selectedAddress.phone }}</span>
          </div>
        </div>
        <div v-else class="no-address">
          <span>请选择收货地址</span>
        </div>
      </template>
      
      <!-- 普通模式下的地址显示 -->
      <template v-else>
        <span class="selected-address-text">{{ selectedAddressText }}</span>
      </template>
      
      <!-- 下拉图标 -->
      <div class="dropdown-icon" :class="{ 'is-active': isOpen }">
        ▼
      </div>
    </div>
    
    <!-- 地址选择下拉框 -->
    <div v-if="isOpen" :class="[mode === 'global' ? 'address-dropdown' : 'address-dropdown']">
      <div :class="[mode === 'global' ? 'dropdown-content' : '']">
        <!-- 下拉框标题，仅在普通模式下显示 -->
        <div v-if="mode !== 'global'" class="dropdown-header">
          <span>选择收货地址</span>
        </div>
        
        <!-- 加载中状态 -->
        <div v-if="loading" :class="[mode === 'global' ? 'loading' : 'loading-state']">
          <div v-if="mode !== 'global'" class="spinner"></div>
          <span>{{ mode === 'global' ? '加载中...' : '正在加载地址...' }}</span>
        </div>
        
        <!-- 无地址状态 -->
        <div v-else-if="addresses.length === 0" :class="[mode === 'global' ? 'empty-tip' : 'empty-state']">
          <template v-if="mode !== 'global'">
            <div class="empty-icon">📍</div>
          </template>
          <div :class="[mode !== 'global' ? 'empty-text' : '']">{{ mode === 'global' ? '暂无收货地址，请先添加' : '您还没有添加收货地址' }}</div>
        </div>
        
        <!-- 地址列表 -->
        <div v-else class="address-list">
          <div
            v-for="address in addresses"
            :key="address.id"
            class="address-item"
            :class="{ 'is-selected': selectedAddressId === address.id }"
            @click="selectAddress(address)"
          >
            <!-- 全局模式下的地址项 -->
            <template v-if="mode === 'global'">
              <div class="address-item-header">
                <span class="address-name">{{ address.name }}</span>
                <span class="address-phone">{{ address.phone }}</span>
                <span v-if="address.isDefault" class="default-tag">默认</span>
              </div>
              <div class="address-item-content">{{ address.address }}</div>
            </template>
            
            <!-- 普通模式下的地址项 -->
            <template v-else>
              <div class="address-info">
                <div class="address-name">{{ address.name }}</div>
                <div class="address-detail">{{ address.address }}</div>
              </div>
              <div v-if="address.isDefault" class="default-tag">默认</div>
            </template>
          </div>
        </div>
        
        <!-- 添加地址按钮 -->
        <div :class="[mode === 'global' ? 'dropdown-footer' : '']">
          <div 
            :class="[mode === 'global' ? 'add-address-btn' : 'add-address']"
            @click="showAddressForm"
          >
            <span :class="[mode === 'global' ? 'add-icon' : 'add-icon']">+</span>
            <span>添加新地址</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 内嵌表单模式 -->
    <teleport to="body" v-if="mode === 'global' && isFormVisible">
      <div class="address-form-mask">
        <div class="address-form-dialog">
          <h3 class="form-title">新增地址</h3>
          <div class="form-row">
            <input v-model="addressForm.name" placeholder="收货人姓名" class="form-input" />
          </div>
          <div class="form-row">
            <input v-model="addressForm.phone" placeholder="手机号码" class="form-input" />
          </div>
          <div class="form-row">
            <input v-model="addressForm.address" placeholder="详细地址" class="form-input" />
          </div>
          <div class="form-row form-row-checkbox">
            <label class="checkbox-label">
              <input type="checkbox" v-model="addressForm.isDefault" />
              <span>设为默认地址</span>
            </label>
          </div>
          <div class="form-btns">
            <button class="save-btn" @click="saveAddress">保存</button>
            <button class="cancel-btn" @click="isFormVisible = false">取消</button>
          </div>
        </div>
      </div>
    </teleport>

    <!-- 独立表单组件模式 -->
    <AddressForm
      v-if="mode !== 'global' && isAddressFormVisible"
      @close="hideAddressForm"
      @address-added="handleAddressAdded"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import addressService from '../../services/addressService';
import { useAddressStore } from '../../stores/addressStore';
import { validateAddressForm } from '../../utils/validators';
import AddressForm from './AddressForm.vue';

const props = defineProps({
  // 控制组件的显示模式：'global' 或 'normal'
  mode: {
    type: String,
    default: 'normal',
    validator: (value) => ['global', 'normal'].includes(value)
  },
  // 用于v-model绑定选中的地址
  modelValue: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['update:modelValue']);

const addressStore = useAddressStore();
const addresses = ref([]);
const isOpen = ref(false);
const loading = ref(false);
const isFormVisible = ref(false);
const isAddressFormVisible = ref(false);
const addressForm = ref({
  name: '',
  phone: '',
  address: '',
  isDefault: false
});

// 从全局状态获取选择的地址
const selectedAddress = computed({
  get: () => props.modelValue || addressStore.selectedAddress,
  set: (value) => {
    emit('update:modelValue', value);
    addressStore.setSelectedAddress(value);
  }
});

const selectedAddressId = computed(() => selectedAddress.value?.id);

// 计算显示的地址文本（用于普通模式）
const selectedAddressText = computed(() => {
  if (selectedAddress.value) {
    return selectedAddress.value.address.split(' ').slice(0, 2).join(' ');
  }
  return '请选择地址';
});

// 切换下拉框显示状态
const toggleDropdown = () => {
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    fetchAddresses();
  }
};

// 关闭下拉框
const closeDropdown = () => {
  isOpen.value = false;
};

// 获取地址列表
const fetchAddresses = async () => {
  loading.value = true;
  try {
    if (props.mode === 'normal') {
      // 使用store中的地址列表（普通模式）
      await addressStore.fetchAddressList();
      addresses.value = addressStore.addressList;
    } else {
      // 直接获取地址列表（全局模式）
      addresses.value = await addressService.getAddresses();
    }
  } catch (error) {
    console.error('获取地址列表失败', error);
  } finally {
    loading.value = false;
  }
};

// 选择地址
const selectAddress = (address) => {
  selectedAddress.value = address;
  closeDropdown();
};

// 重置表单数据
const resetAddressForm = () => {
  addressForm.value = {
    name: '',
    phone: '',
    address: '',
    isDefault: false
  };
};

// 显示地址表单
const showAddressForm = () => {
  if (props.mode === 'global') {
    resetAddressForm();
    isFormVisible.value = true;
  } else {
    isAddressFormVisible.value = true;
    isOpen.value = false;
  }
};

// 隐藏地址表单（普通模式）
const hideAddressForm = () => {
  isAddressFormVisible.value = false;
  isOpen.value = true;
};

// 保存新地址（全局模式）
const saveAddress = async () => {
  const validationResult = validateAddressForm(addressForm.value);
  if (!validationResult.isValid) {
    alert(validationResult.message);
    return;
  }

  try {
    const newAddress = await addressService.createAddress(addressForm.value);
    if (props.mode === 'global') {
      addresses.value.push(newAddress);
    }
    addressStore.setSelectedAddress(newAddress);
    isFormVisible.value = false;
  } catch (error) {
    console.error('添加地址失败', error);
    alert('添加地址失败，请重试');
  }
};

// 处理新地址添加成功（普通模式）
const handleAddressAdded = (newAddress) => {
  addressStore.fetchAddressList();
  selectAddress(newAddress);
  hideAddressForm();
};

// 点击外部关闭下拉框
const handleClickOutside = (event) => {
  const selector = event.target.closest(props.mode === 'global' ? '.global-address-selector' : '.address-selector-container');
  if (!selector) {
    closeDropdown();
  }
};

// 生命周期钩子
onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  
  // 初始化全局地址状态并获取地址列表
  if (!addressStore.selectedAddress) {
    addressStore.initialize();
  }
  
  // 组件挂载时就获取地址列表
  fetchAddresses();
});

// 组件销毁时移除事件监听
onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
/* 全局模式样式 */
.global-address-selector {
  position: relative;
  width: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
}

/* 普通模式样式 */
.address-selector-container {
  position: relative;
  display: inline-block;
}

/* 选中的地址样式 - 全局模式 */
.global-address-selector .selected-address {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 15px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: #fff;
  cursor: pointer;
  transition: all 0.2s;
}

.global-address-selector .selected-address:hover {
  border-color: #ff8800;
}

.global-address-selector .no-address {
  color: #999;
}

.global-address-selector .address-info {
  display: flex;
  flex-direction: column;
}

.global-address-selector .address-location {
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
}

.global-address-selector .address-person {
  font-size: 12px;
  color: #666;
}

/* 选中的地址样式 - 普通模式 */
.address-selector-container .selected-address {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  background: #f5f5f5;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.address-selector-container .selected-address:hover {
  background: #f0f0f0;
}

.address-selector-container .selected-address-text {
  font-size: 14px;
  color: #333;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 下拉图标样式 */
.dropdown-icon {
  font-size: 12px;
  color: #999;
  transition: transform 0.2s;
}

.dropdown-icon.is-active {
  transform: rotate(180deg);
}

/* 下拉框样式 - 全局模式 */
.global-address-selector .address-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  z-index: 100;
  margin-top: 4px;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  background-color: #fff;
  border: 1px solid #eee;
}

.global-address-selector .dropdown-content {
  max-height: 300px;
  overflow-y: auto;
}

/* 下拉框样式 - 普通模式 */
.address-selector-container .address-dropdown {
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

.address-selector-container .dropdown-header {
  padding: 12px 16px;
  font-size: 16px;
  font-weight: 500;
  color: #333;
  border-bottom: 1px solid #f0f0f0;
}

/* 加载状态样式 */
.loading, .loading-state {
  padding: 20px;
  text-align: center;
  color: #999;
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

/* 空状态样式 */
.empty-tip, .empty-state {
  padding: 20px;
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

/* 地址列表样式 */
.address-list {
  max-height: 300px;
  overflow-y: auto;
  padding: 10px 0;
}

/* 地址项样式 - 全局模式 */
.global-address-selector .address-item {
  padding: 12px 15px;
  cursor: pointer;
  transition: background-color 0.2s;
  border-bottom: 1px solid #f5f5f5;
}

.global-address-selector .address-item:hover {
  background-color: #f9f9f9;
}

.global-address-selector .address-item.is-selected {
  background-color: #fff5e6;
}

.global-address-selector .address-item-header {
  display: flex;
  align-items: center;
  margin-bottom: 5px;
}

.global-address-selector .address-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-right: 10px;
}

.global-address-selector .address-phone {
  font-size: 13px;
  color: #666;
}

.global-address-selector .default-tag {
  display: inline-block;
  background-color: #ff8800;
  color: white;
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 2px;
  margin-left: 10px;
}

.global-address-selector .address-item-content {
  font-size: 13px;
  color: #666;
  line-height: 1.5;
}

/* 地址项样式 - 普通模式 */
.address-selector-container .address-item {
  padding: 12px 16px;
  cursor: pointer;
  transition: background-color 0.3s ease;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  border-bottom: 1px solid #f5f5f5;
}

.address-selector-container .address-item:hover {
  background-color: #f5f5f5;
}

.address-selector-container .address-item.is-selected {
  background-color: #e6f7ff;
}

.address-selector-container .address-info {
  flex: 1;
  min-width: 0;
}

.address-selector-container .address-name {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.address-selector-container .address-detail {
  font-size: 12px;
  color: #666;
  line-height: 1.5;
}

.address-selector-container .default-tag {
  padding: 2px 6px;
  background: #ff4d4f;
  color: white;
  border-radius: 4px;
  font-size: 12px;
  margin-left: 12px;
  flex-shrink: 0;
}

/* 添加地址按钮样式 - 全局模式 */
.global-address-selector .dropdown-footer {
  padding: 12px 15px;
  border-top: 1px solid #f5f5f5;
}

.global-address-selector .add-address-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 8px 0;
  border: 1px dashed #ddd;
  border-radius: 4px;
  background: none;
  color: #ff8800;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.global-address-selector .add-address-btn:hover {
  border-color: #ff8800;
  background-color: #fff5e6;
}

/* 添加地址按钮样式 - 普通模式 */
.address-selector-container .add-address {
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

.address-selector-container .add-address:hover {
  background-color: #f5f5f5;
}

.add-icon {
  margin-right: 5px;
  font-size: 16px;
}

/* 地址表单样式 - 全局模式 */
.address-form-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.address-form-dialog {
  width: 400px;
  background-color: #fff;
  border-radius: 8px;
  padding: 25px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.2);
}

.form-title {
  font-size: 18px;
  font-weight: 500;
  margin-bottom: 20px;
  color: #333;
  text-align: center;
}

.form-row {
  margin-bottom: 15px;
}

.form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  color: #333;
  transition: border-color 0.2s;
}

.form-input:focus {
  border-color: #ff8800;
  outline: none;
}

.form-row-checkbox {
  display: flex;
  align-items: center;
}

.checkbox-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-size: 14px;
  color: #666;
}

.checkbox-label input {
  margin-right: 8px;
}

.form-btns {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  gap: 15px;
}

.save-btn, .cancel-btn {
  padding: 8px 20px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.save-btn {
  background-color: #ff8800;
  color: white;
  border: none;
}

.save-btn:hover {
  background-color: #e57a00;
}

.cancel-btn {
  background-color: #f5f5f5;
  color: #666;
  border: 1px solid #ddd;
}

.cancel-btn:hover {
  background-color: #eee;
}
</style>