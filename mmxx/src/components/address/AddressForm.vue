<template>
  <teleport to="body">
    <div class="address-form-overlay" @click="closeForm">
      <div class="address-form-container" @click.stop>
        <div class="form-header">
          <h2>新增收货地址</h2>
          <button class="close-btn" @click="closeForm">×</button>
        </div>
        
        <div class="form-content">
          <div class="form-item">
            <label class="form-label">收货人</label>
            <input 
              type="text" 
              v-model="formData.name" 
              placeholder="请输入收货人姓名"
              class="form-input"
            >
          </div>
          
          <div class="form-item">
            <label class="form-label">手机号码</label>
            <input 
              type="tel" 
              v-model="formData.phone" 
              placeholder="请输入手机号码"
              class="form-input"
              maxlength="11"
            >
          </div>
          
          <div class="form-item">
            <label class="form-label">收货地址</label>
            <input 
              type="text" 
              v-model="formData.address" 
              placeholder="请输入详细地址"
              class="form-input"
            >
          </div>
          
          <div class="form-item checkbox-item">
            <label class="checkbox-label">
              <input 
                type="checkbox" 
                v-model="formData.isDefault"
                class="checkbox-input"
              >
              <span class="checkbox-text">设为默认地址</span>
            </label>
          </div>
        </div>
        
        <div class="form-footer">
          <button class="btn-cancel" @click="closeForm">取消</button>
          <button class="btn-save" @click="saveAddress">保存</button>
        </div>
      </div>
    </div>
  </teleport>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import addressService from '../../services/addressService';
import { validateAddressForm } from '../../utils/validators';

const props = defineProps({
  initialData: {
    type: Object,
    default: () => ({
      id: null,
      name: '',
      phone: '',
      address: '',
      isDefault: false
    })
  }
});

const emit = defineEmits(['close', 'address-added']);

const formData = ref({
  id: props.initialData.id,
  name: props.initialData.name,
  phone: props.initialData.phone,
  address: props.initialData.address,
  isDefault: props.initialData.isDefault
});

// 监听initialData变化，更新表单数据
watch(() => props.initialData, (newVal) => {
  formData.value = { ...newVal };
}, { deep: true });

const validateForm = () => {
  const validationResult = validateAddressForm(formData.value);
  if (!validationResult.isValid) {
    alert(validationResult.message);
    return false;
  }
  return true;
};

const saveAddress = async () => {
  if (!validateForm()) return;
  
  try {
    let result;
    if (formData.value.id) {
      // 编辑现有地址
      result = await addressService.updateAddress(formData.value.id, formData.value);
    } else {
      // 创建新地址
      result = await addressService.createAddress(formData.value);
    }
    emit('address-added', result);
    closeForm();
  } catch (error) {
    console.error('保存地址失败:', error);
    alert('保存地址失败，请重试');
  }
};

const closeForm = () => {
  emit('close');
};
</script>

<style scoped>
.address-form-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.address-form-container {
  width: 460px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

.form-header {
  padding: 20px 24px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.form-header h2 {
  font-size: 18px;
  font-weight: 500;
  color: #333;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #999;
  cursor: pointer;
  padding: 0;
  line-height: 1;
  transition: color 0.3s ease;
}

.close-btn:hover {
  color: #666;
}

.form-content {
  padding: 24px;
}

.form-item {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
}

.form-input {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  font-size: 14px;
  color: #333;
  transition: all 0.3s ease;
}

.form-input:hover {
  border-color: #1890ff;
}

.form-input:focus {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.1);
  outline: none;
}

.form-input::placeholder {
  color: #999;
}

.checkbox-item {
  margin-top: 24px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  cursor: pointer;
  user-select: none;
}

.checkbox-input {
  position: relative;
  width: 16px;
  height: 16px;
  margin: 0;
  opacity: 0;
}

.checkbox-input + .checkbox-text {
  position: relative;
  padding-left: 8px;
  font-size: 14px;
  color: #333;
}

.checkbox-input + .checkbox-text::before {
  content: '';
  position: absolute;
  left: -16px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  border: 1px solid #d9d9d9;
  border-radius: 2px;
  transition: all 0.3s ease;
}

.checkbox-input:checked + .checkbox-text::before {
  background: #1890ff;
  border-color: #1890ff;
}

.checkbox-input:checked + .checkbox-text::after {
  content: '';
  position: absolute;
  left: -12px;
  top: 50%;
  transform: translateY(-65%) rotate(45deg);
  width: 4px;
  height: 8px;
  border: 2px solid #fff;
  border-top: 0;
  border-left: 0;
}

.form-footer {
  padding: 16px 24px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.btn-cancel,
.btn-save {
  height: 36px;
  padding: 0 20px;
  border-radius: 6px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-cancel {
  background: white;
  border: 1px solid #d9d9d9;
  color: #666;
}

.btn-cancel:hover {
  color: #40a9ff;
  border-color: #40a9ff;
}

.btn-save {
  background: #1890ff;
  border: 1px solid #1890ff;
  color: white;
}

.btn-save:hover {
  background: #40a9ff;
  border-color: #40a9ff;
}
</style>