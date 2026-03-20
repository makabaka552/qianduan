<script setup>
import { ref, onMounted } from 'vue'
import addressService from '../../services/addressService'
import { validateAddressForm } from '../../utils/validators'
import AddressForm from '../../components/address/AddressForm.vue'
import Breadcrumb from '../../components/user/Breadcrumb.vue'

const addressList = ref([])
const showForm = ref(false)
const form = ref({
    id: null,
    name: '',
    phone: '',
    address: '',
    isDefault: false
})

// 获取地址列表
const fetchAddresses = async () => {
    try {
        const res = await addressService.getAddresses()
        addressList.value = res
    } catch (error) {
        console.error('获取地址列表失败:', error)
    }
}

// 新增/编辑地址
const saveAddress = async () => {
    try {
        if (form.value.id) {
            // 编辑
            await addressService.updateAddress(form.value.id, form.value)
        } else {
            // 新增
            await addressService.createAddress(form.value)
        }
        showForm.value = false
        fetchAddresses()
    } catch (error) {
        console.error('保存地址失败:', error)
        alert('保存地址失败，请重试')
    }
}

// 删除地址
const deleteAddress = async (id) => {
    try {
        await addressService.deleteAddress(id)
        fetchAddresses()
    } catch (error) {
        console.error('删除地址失败:', error)
        alert('删除地址失败，请重试')
    }
}

// 编辑按钮
const editAddress = (address) => {
    form.value = { ...address }
    showForm.value = true
}

// 新增按钮
const addAddress = () => {
    form.value = { id: null, name: '', phone: '', address: '', isDefault: false }
    showForm.value = true
}

// 设置默认地址
const setDefault = async (id) => {
    try {
        await addressService.setDefaultAddress(id)
        fetchAddresses()
    } catch (error) {
        console.error('设置默认地址失败:', error)
        alert('设置默认地址失败，请重试')
    }
}

const handleSave = async () => {
    const validationResult = validateAddressForm(form.value)
    if (!validationResult.isValid) {
        alert(validationResult.message)
        return
    }
    await saveAddress()
}

onMounted(fetchAddresses)
</script>

<template>
    <div class="address-container">
        <!-- 面包屑导航 -->
        <Breadcrumb current="收货地址" />
        
        <div class="content-wrapper">
            <!-- 主内容区 -->
            <div class="main-content">
                <h2 class="page-title">收货地址</h2>
                
                <!-- 地址列表 -->
                <div class="address-grid">
                    <!-- 添加新地址卡片 -->
                    <div class="add-address-card" @click="addAddress">
                        <div class="plus-icon">+</div>
                        <div class="add-text">添加新地址</div>
                    </div>
                    
                    <!-- 地址卡片 -->
                    <div v-for="item in addressList" :key="item.id" 
                        class="address-card" 
                        :class="{ 'is-default': item.isDefault }">
                        <div class="address-info">
                            <div class="address-header">
                                <span class="name">{{ item.name }}</span>
                                <span class="phone">{{ item.phone }}</span>
                                <span v-if="item.isDefault" class="default-tag">默认</span>
                            </div>
                            <div class="address-detail">{{ item.address }}</div>
                        </div>
                        <div class="address-actions">
                            <button class="action-btn edit-btn" @click="editAddress(item)">修改</button>
                            <span class="action-separator"></span>
                            <button class="action-btn delete-btn" @click="deleteAddress(item.id)">删除</button>
                            <span class="action-separator"></span>
                            <button v-if="!item.isDefault" class="action-btn default-btn" @click="setDefault(item.id)">
                                设为默认
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- 地址表单弹窗 -->
        <AddressForm 
            v-if="showForm" 
            :initial-data="form" 
            @close="showForm = false" 
            @address-added="fetchAddresses" 
        />
    </div>
</template>

<style scoped>
.address-container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 15px;
    background-color: #f5f5f5;
    min-height: 100vh;
}

/* 内容包装器 */
.content-wrapper {
    display: flex;
    gap: 20px;
    width: 100%;
}

/* 主内容区 */
.main-content {
    flex: 1;
    background: #fff;
    border-radius: 8px;
    padding: 25px;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
    width: 100%;
}

.page-title {
    font-size: 22px;
    font-weight: 500;
    color: #333;
    margin: 0 0 25px;
    padding-bottom: 15px;
    border-bottom: 1px solid #f0f0f0;
}

/* 地址网格 */
.address-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
    gap: 20px;
}

/* 添加新地址卡片 */
.add-address-card {
    height: 140px;
    border: 1px dashed #ddd;
    border-radius: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s;
    background-color: #fafafa;
}

.add-address-card:hover {
    border-color: #1a73e8;
    background-color: #f0f7ff;
}

.plus-icon {
    font-size: 36px;
    color: #999;
    margin-bottom: 10px;
}

.add-text {
    color: #666;
    font-size: 16px;
}

/* 地址卡片 */
.address-card {
    position: relative;
    border: 1px solid #eaeaea;
    border-radius: 8px;
    padding: 20px;
    transition: all 0.2s;
    background-color: #fff;
}

.address-card:hover {
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.address-card.is-default {
    border-color: #1a73e8;
    box-shadow: 0 0 0 1px #1a73e8;
}

.address-header {
    display: flex;
    align-items: center;
    margin-bottom: 8px;
}

.name {
    font-weight: 600;
    font-size: 16px;
    margin-right: 12px;
}

.phone {
    color: #666;
}

.default-tag {
    margin-left: auto;
    background-color: #1a73e8;
    color: white;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 12px;
}

.address-detail {
    color: #666;
    font-size: 14px;
    line-height: 1.5;
    margin-bottom: 15px;
}

.address-actions {
    border-top: 1px solid #f0f0f0;
    padding-top: 12px;
    display: flex;
    align-items: center;
}

.action-btn {
    background: none;
    border: none;
    color: #1a73e8;
    cursor: pointer;
    font-size: 14px;
    padding: 0;
    transition: color 0.2s;
    margin: 0 10px;
}

.edit-btn:hover, .default-btn:hover {
    color: #0d62d0;
}

.delete-btn {
    color: #f56c6c;
}

.delete-btn:hover {
    color: #e74c3c;
}

.action-separator {
    width: 1px;
    height: 14px;
    background-color: #eaeaea;
}
</style>
