<template>
  <div class="quantity-control">
    <button class="quantity-button" @click="decrease" :disabled="modelValue <= 1 || disabled">-</button>
    <input 
      type="text" 
      :value="modelValue" 
      @input="updateValue($event.target.value)" 
      class="quantity-input" 
      :disabled="disabled"
    />
    <button class="quantity-button" @click="increase" :disabled="modelValue >= max || disabled">+</button>
  </div>
</template>

<script setup>
import { computed } from 'vue';

// 定义props
const props = defineProps({
  modelValue: {
    type: Number,
    required: true
  },
  max: {
    type: Number,
    default: Infinity
  },
  min: {
    type: Number,
    default: 1
  },
  disabled: {
    type: Boolean,
    default: false
  }
});

// 定义事件
const emit = defineEmits(['update:modelValue']);

// 减少数量
const decrease = () => {
  if (props.modelValue > props.min && !props.disabled) {
    emit('update:modelValue', props.modelValue - 1);
  }
};

// 增加数量
const increase = () => {
  if (props.modelValue < props.max && !props.disabled) {
    emit('update:modelValue', props.modelValue + 1);
  }
};

// 更新值
const updateValue = (value) => {
  if (props.disabled) return;
  
  const numValue = parseInt(value, 10);
  if (isNaN(numValue)) {
    emit('update:modelValue', props.min);
    return;
  }
  
  if (numValue < props.min) {
    emit('update:modelValue', props.min);
  } else if (numValue > props.max) {
    emit('update:modelValue', props.max);
  } else {
    emit('update:modelValue', numValue);
  }
};
</script>

<style scoped>
.quantity-control {
  display: flex;
  align-items: center;
  width: 120px;
}

.quantity-button {
  width: 30px;
  height: 30px;
  background-color: #f1f1f1;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.quantity-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quantity-input {
  flex: 1;
  height: 30px;
  text-align: center;
  border: 1px solid #ddd;
  margin: 0 5px;
  border-radius: 4px;
}

.quantity-input:disabled {
  background-color: #f5f5f5;
  cursor: not-allowed;
}
</style>