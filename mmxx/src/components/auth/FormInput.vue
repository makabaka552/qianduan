<script setup>
import { defineProps, defineEmits } from 'vue'

// 定义组件属性
const props = defineProps({
  // v-model绑定值
  modelValue: String,
  // 输入框类型
  type: {
    type: String,
    default: 'text'
  },
  // 占位文本
  placeholder: String,
  // 错误信息
  error: String,
  // 最大长度
  maxlength: [String, Number],
  // 自动完成属性
  autocomplete: String
})

// 定义事件
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <!-- 表单输入组件 -->
  <div class="form-group">
    <!-- 输入框 -->
    <input 
      :type="type" 
      :value="modelValue"
      @input="emit('update:modelValue', $event.target.value)"
      :placeholder="placeholder" 
      :maxlength="maxlength"
      :autocomplete="autocomplete"
    >
    <!-- 错误信息显示 -->
    <p v-if="error" class="field-error">{{ error }}</p>
  </div>
</template>

<style scoped>
/* 表单组样式 */
.form-group {
  margin-bottom: 20px;
}

/* 输入框样式 */
.form-group input {
  width: 100%;
  padding: 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  transition: all 0.3s;
}

/* 输入框焦点样式 */
.form-group input:focus {
  border-color: #409eff;
  outline: none;
}

/* 错误信息样式 */
.field-error {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 5px;
  margin-bottom: 0;
}
</style>