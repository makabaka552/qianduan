<template>
  <BasicLayout>
    <div class="container">
      <div class="card-container">
        <div class="action-bar">
          <el-form :inline="true" class="demo-form-inline">
            <el-form-item label="商品名称">
              <el-input
                v-model="searchForm.name"
                placeholder="请输入商品名称"
                style="width: 200px"
              ></el-input>
            </el-form-item>
            <el-form-item label="商品分类">
              <el-select
                v-model="searchForm.category"
                placeholder="请选择分类"
                clearable
                style="width: 180px"
              >
                <el-option
                  v-for="item in categories"
                  :key="item.id"
                  :label="item.name"
                  :value="item.name"
                ></el-option>
              </el-select>
            </el-form-item>
            <el-form-item label="商品状态">
              <el-select
                v-model="searchForm.status"
                placeholder="请选择状态"
                clearable
                style="width: 160px"
              >
                <el-option label="在售" value="on_sale"></el-option>
                <el-option label="下架" value="off_sale"></el-option>
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="searchProducts">查找</el-button>
              <el-button @click="resetSearch">重置</el-button>
            </el-form-item>
          </el-form>

          <div class="button-group">
            <el-button type="success" @click="openAddDialog"
              >添加商品</el-button
            >
          </div>
        </div>

        <el-table
          :data="productList"
          border
          v-loading="loading"
          style="width: 100%"
        >
          <el-table-column prop="id" label="ID" width="80"></el-table-column>
          <el-table-column label="商品图片" width="100">
            <template #default="scope">
              <el-image
                style="
                  width: 50px;
                  height: 50px;
                  border-radius: 4px;
                  overflow: hidden;
                  border: 1px solid #ebeef5;
                "
                :src="scope.row.image_url"
                fit="cover"
                :preview-src-list="[scope.row.image_url]"
              >
              </el-image>
            </template>
          </el-table-column>
          <el-table-column
            prop="name"
            label="商品名称"
            min-width="180"
            show-overflow-tooltip
          ></el-table-column>
          <el-table-column
            prop="category"
            label="分类"
            min-width="120"
          ></el-table-column>
          <el-table-column label="价格" min-width="120">
            <template #default="scope">
              <div>
                <span class="price">¥{{ scope.row.price }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="stock"
            label="库存"
            width="100"
          ></el-table-column>
          <el-table-column label="颜色/尺码" width="150">
            <template #default="scope">
              <div class="action-buttons">
                <el-button
                  size="small"
                  type="info"
                  plain
                  @click="showSizes(scope.row)"
                  >查看尺码</el-button
                >
                <el-button
                  size="small"
                  type="primary"
                  plain
                  @click="showVariants(scope.row)"
                  >查看变体</el-button
                >
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="sales"
            label="销量"
            width="100"
          ></el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="scope">
              <el-tag :type="getStatusType(scope.row.status)">
                {{ getStatusText(scope.row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="250">
            <template #default="scope">
              <el-button size="small" @click="handleEdit(scope.row)"
                >编辑</el-button
              >
              <el-button
                size="small"
                :type="scope.row.status === 1 ? 'warning' : 'success'"
                @click="handleStatusChange(scope.row)"
              >
                {{ scope.row.status === 1 ? "下架" : "上架" }}
              </el-button>
              <el-button
                size="small"
                type="danger"
                @click="handleDelete(scope.row.id)"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-container">
          <el-pagination
            v-model:current-page="pagination.currentPage"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 30, 50]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
          />
        </div>
      </div>

      <!-- 商品表单对话框 -->
      <el-dialog
        v-model="dialogVisible"
        :title="dialogType === 'add' ? '添加商品' : '编辑商品'"
        width="750px"
      >
        <el-form
          :model="productForm"
          :rules="productFormRules"
          ref="productFormRef"
          label-width="100px"
        >
          <el-form-item label="商品名称" prop="name">
            <el-input
              v-model="productForm.name"
              placeholder="请输入商品名称"
            ></el-input>
          </el-form-item>
          <el-form-item label="商品分类" prop="category">
            <el-select
              v-model="productForm.category"
              placeholder="请选择分类"
              style="width: 100%"
              @change="handleCategoryChange"
            >
              <el-option
                v-for="item in categories"
                :key="item.id"
                :label="item.name"
                :value="item.name"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="商品价格" prop="price">
            <el-input-number
              v-model="productForm.price"
              :min="0"
              :precision="2"
              style="width: 100%"
            ></el-input-number>
          </el-form-item>
          <el-form-item label="库存" prop="stock">
            <el-input-number
              v-model="productForm.stock"
              :min="0"
              :precision="0"
              style="width: 100%"
            ></el-input-number>
          </el-form-item>
          <el-form-item label="商品状态" prop="status">
            <el-select
              v-model="productForm.status"
              placeholder="请选择状态"
              style="width: 100%"
            >
              <el-option label="在售" :value="1"></el-option>
              <el-option label="下架" :value="0"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="尺码分类" prop="sizeCategoryId">
            <el-select
              v-model="productForm.sizeCategoryId"
              placeholder="请选择尺码分类"
              style="width: 100%"
              @change="handleSizeCategoryChange"
            >
              <el-option
                v-for="item in sizeCategories"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              ></el-option>
            </el-select>
          </el-form-item>

          <!-- 颜色选择 -->
          <el-form-item label="颜色选择" prop="colors">
            <div class="color-selection">
              <el-select
                :model-value="selectedColors"
                @update:model-value="handleColorChange"
                multiple
                placeholder="请选择颜色"
                style="width: 100%"
                value-key="id"
              >
                <el-option
                  v-for="color in availableColors"
                  :key="color.id"
                  :label="color.name"
                  :value="color"
                >
                  <div class="color-option">
                    <span
                      class="color-block"
                      :style="{ backgroundColor: color.code }"
                    ></span>
                    <span>{{ color.name }}</span>
                  </div>
                </el-option>
              </el-select>
            </div>
          </el-form-item>

          <!-- 颜色尺码关联 -->
          <div v-if="selectedColors.length > 0">
            <el-divider content-position="left">颜色与尺码关联</el-divider>
            <div
              v-for="color in selectedColors"
              :key="color.id"
              class="color-size-mapping"
            >
              <h4>
                <span
                  class="color-block"
                  :style="{ backgroundColor: color.code }"
                ></span>
                {{ color.name }}
              </h4>
              <el-form-item :label="'尺码'" :prop="`colorSizes.${color.id}`">
                <el-select
                  :model-value="colorSizesMap[color.id] || []"
                  @update:model-value="
                    (val) => handleColorSizesChange(color.id, val)
                  "
                  multiple
                  placeholder="请选择尺码"
                  style="width: 100%"
                  value-key="size_id"
                >
                  <el-option
                    v-for="size in availableSizes"
                    :key="size.size_id"
                    :label="size.size_name"
                    :value="size"
                  >
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="库存" :prop="`colorStock.${color.id}`">
                <el-input-number
                  v-model="colorStockMap[color.id]"
                  :min="0"
                  style="width: 150px"
                ></el-input-number>
              </el-form-item>
            </div>
          </div>

          <el-form-item label="商品图片" prop="image_url">
            <el-input
              v-model="productForm.image_url"
              placeholder="请输入图片URL"
            ></el-input>
            <div class="image-preview" v-if="productForm.image_url">
              <el-image
                style="
                  width: 100px;
                  height: 100px;
                  border-radius: 4px;
                  overflow: hidden;
                  border: 1px solid #ebeef5;
                "
                :src="productForm.image_url"
                fit="cover"
              >
              </el-image>
            </div>
          </el-form-item>
        </el-form>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="dialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitProductForm"
              >确定</el-button
            >
          </div>
        </template>
      </el-dialog>

      <!-- 尺码查看对话框 -->
      <el-dialog v-model="sizesDialogVisible" title="商品尺码" width="400px">
        <div v-if="currentProductSizes.length > 0">
          <el-tag
            v-for="size in currentProductSizes"
            :key="size.size_id"
            class="size-tag"
            type="success"
          >
            {{ size.size_name }}
          </el-tag>
        </div>
        <div v-else class="no-data">暂无尺码信息</div>
      </el-dialog>

      <!-- 颜色尺码关联查看对话框 -->
      <el-dialog
        v-model="variantsDialogVisible"
        title="商品颜色尺码关联"
        width="600px"
      >
        <el-table
          :data="productVariants"
          border
          v-loading="variantsLoading"
          style="width: 100%"
        >
          <el-table-column prop="colorName" label="颜色" width="120">
            <template #default="scope">
              <div class="color-display">
                <span
                  class="color-block"
                  :style="{ backgroundColor: scope.row.colorCode }"
                ></span>
                {{ scope.row.colorName }}
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="sizeName"
            label="尺码"
            width="120"
          ></el-table-column>
          <el-table-column
            prop="stockQuantity"
            label="库存"
            width="100"
          ></el-table-column>
          <el-table-column prop="price" label="价格" width="120">
            <template #default="scope">
              <span class="price">¥{{ scope.row.price }}</span>
            </template>
          </el-table-column>
          <el-table-column
            prop="skuCode"
            label="SKU编码"
            min-width="150"
          ></el-table-column>
        </el-table>
        <div v-if="productVariants.length === 0" class="no-data">
          暂无颜色尺码关联信息
        </div>
      </el-dialog>
    </div>
  </BasicLayout>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import BasicLayout from "../../components/Layout/BasicLayout.vue";
import { productApi } from "../../api/product";

// 商品列表数据
const productList = ref([]);
const loading = ref(false);
const categories = ref([
  { id: 1, name: "上衣" },
  { id: 2, name: "裤子" },
  { id: 3, name: "鞋帽" },
  { id: 4, name: "内衣" },
  { id: 5, name: "配饰" },
]);

// 搜索表单
const searchForm = reactive({
  name: "",
  category: "",
  status: "",
});

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0,
});

// 对话框相关
const dialogVisible = ref(false);
const dialogType = ref("add"); // add或edit
const productFormRef = ref(null);
const productForm = reactive({
  id: "",
  name: "",
  category: "",
  categoryId: 0, // 新增分类ID字段
  price: 0,
  stock: 0,
  status: 1,
  image_url: "",
  sizeCategoryId: null, // 新增尺码分类ID
  sizes: [], // 新增商品尺码列表
  variants: [], // 商品变体列表
});

// 尺码相关数据
const sizeCategories = ref([]); // 尺码分类列表
const availableSizes = ref([]); // 可选尺码列表
const selectedSizes = ref([]); // 已选尺码列表

// 颜色相关数据
const availableColors = ref([]); // 修改为空数组，将从后端获取
const selectedColors = ref([]); // 已选颜色列表
const colorSizesMap = reactive({}); // 颜色对应的尺码映射
const colorStockMap = reactive({}); // 颜色对应的库存映射

// 尺码查看对话框
const sizesDialogVisible = ref(false);
const currentProductSizes = ref([]);

// 变体查看对话框
const variantsDialogVisible = ref(false);
const productVariants = ref([]);
const variantsLoading = ref(false);

// 在选择分类时更新categoryid
const handleCategoryChange = (value) => {
  const selectedCategory = categories.value.find((item) => item.name === value);
  if (selectedCategory) {
    productForm.categoryId = selectedCategory.id;
    console.log(`分类已更新: ${value}, ID: ${selectedCategory.id}`);
  } else {
    productForm.categoryId = 0;
    console.log(`未找到分类: ${value}`);
  }
};

// 获取尺码分类列表
const fetchSizeCategories = async () => {
  try {
    const result = await productApi.getSizeCategories();
    sizeCategories.value = result || [];
  } catch (error) {
    console.error("获取尺码分类失败:", error);
    ElMessage.error("获取尺码分类失败");
  }
};

// 选择尺码分类时加载对应的尺码列表
const handleSizeCategoryChange = async (categoryId) => {
  if (!categoryId) {
    availableSizes.value = [];
    return;
  }

  try {
    productForm.sizeCategoryId = categoryId;
    const result = await productApi.getSizesByCategory(categoryId);
    availableSizes.value = result || [];
  } catch (error) {
    console.error("获取尺码列表失败:", error);
    ElMessage.error("获取尺码列表失败");
  }
};

// 处理颜色选择变化
const handleColorChange = (colors) => {
  console.log("颜色选择变化，原始数据:", colors);

  // 过滤掉无效的颜色（没有 id 的颜色）
  const validColors = colors.filter((color) => {
    const hasId = color && color.id !== undefined && color.id !== null;
    if (!hasId) {
      console.warn("发现无效的颜色对象:", color);
    }
    return hasId;
  });

  // 创建新数组，避免引用问题
  selectedColors.value = validColors.map((color) => ({
    ...color,
    id: parseInt(color.id), // 确保 id 是整数
  }));

  // 清理已移除的颜色
  Object.keys(colorSizesMap).forEach((colorId) => {
    if (!selectedColors.value.find((c) => c.id == colorId)) {
      console.log(`移除颜色映射: ${colorId}`);
      delete colorSizesMap[colorId];
      delete colorStockMap[colorId];
    }
  });

  // 初始化新选择的颜色
  selectedColors.value.forEach((color) => {
    const colorId = color.id;
    if (!colorSizesMap[colorId]) {
      console.log(`初始化新颜色: ${colorId} (${color.name})`);
      // 确保每个颜色都有自己独立的尺码数组
      colorSizesMap[colorId] = [];
      colorStockMap[colorId] = productForm.stock || 0;
    }
  });

  console.log(
    "当前选择的颜色:",
    selectedColors.value.map((c) => `${c.id}:${c.name}`).join(", ")
  );
  console.log("颜色尺码映射键:", Object.keys(colorSizesMap));
};

// 处理颜色对应尺码变化
const handleColorSizesChange = (colorId, sizes) => {
  // 使用Vue.set或直接赋值一个新数组，确保响应性
  colorSizesMap[colorId] = [...sizes];
  console.log(
    `颜色 ${colorId} 选择了尺码:`,
    sizes.map((s) => s.size_name).join(", ")
  );
};

// 生成商品变体数据
const generateVariants = () => {
  const variants = [];
  console.log("生成变体数据，颜色映射:", Object.keys(colorSizesMap));

  // 如果没有选择颜色或尺码，返回空数组
  if (selectedColors.value.length === 0) {
    console.warn("没有选择颜色，无法生成变体");
    return variants;
  }

  Object.keys(colorSizesMap).forEach((colorId) => {
    const color = selectedColors.value.find((c) => c.id == colorId);
    const sizes = colorSizesMap[colorId];
    const stock = colorStockMap[colorId] || 0;

    console.log(`处理颜色 ID: ${colorId}, 找到颜色对象:`, color);

    if (color && sizes && sizes.length > 0) {
      sizes.forEach((size) => {
        // 确保 colorId 是有效的整数值
        const validColorId = parseInt(colorId);

        // 如果 colorId 无效，则不添加此变体
        if (isNaN(validColorId)) {
          console.error(`无效的颜色ID: ${colorId}, 跳过此变体`);
          return;
        }

        // 确保 size_id 是有效的整数值
        const validSizeId = parseInt(size.size_id);
        if (isNaN(validSizeId)) {
          console.error(`无效的尺码ID: ${size.size_id}, 跳过此变体`);
          return;
        }

        // 生成SKU编码: 商品ID-颜色ID-尺码ID
        const skuCode = `${
          productForm.id || "new"
        }-${validColorId}-${validSizeId}`;

        // 使用带下划线的属性名，与后端 DTO 保持一致
        const variant = {
          _product_id: productForm.id ? parseInt(productForm.id) : null,
          _color_id: validColorId,
          _size_id: validSizeId,
          _sku_code: skuCode,
          _stock_quantity: stock,
          _price: productForm.price,
          _status: productForm.status,
        };

        console.log("添加变体:", variant);
        variants.push(variant);
      });
    } else {
      console.warn(
        `跳过无效的颜色或尺码组合: colorId=${colorId}, 颜色对象存在=${!!color}, 尺码数量=${
          sizes ? sizes.length : 0
        }`
      );
    }
  });

  console.log("生成的变体数量:", variants.length);
  console.log("变体详情:", JSON.stringify(variants));
  return variants;
};

// 加载商品尺码
const loadProductSizes = async (productId) => {
  if (!productId) return;

  try {
    const result = await productApi.getProductSizes(productId);
    selectedSizes.value = result || [];

    // 如果有尺码数据，设置尺码分类
    if (result && result.length > 0 && result[0].sizeCategoryId) {
      productForm.sizeCategoryId = result[0].sizeCategoryId;
      await handleSizeCategoryChange(result[0].sizeCategoryId);
    }
  } catch (error) {
    console.error("获取商品尺码失败:", error);
  }
};

// 加载商品颜色
const loadProductColors = async (productId) => {
  if (!productId) return;

  try {
    const result = await productApi.getProductColors(productId);
    console.log("从后端获取的颜色数据:", result);

    // 将后端返回的颜色与前端可用颜色匹配，并确保 ID 是整数
    const matchedColors = result
      .filter((color) => color && color.id !== undefined && color.id !== null) // 过滤掉无效的颜色
      .map((color) => {
        // 在可用颜色中查找匹配的颜色
        const matchedColor = availableColors.value.find(
          (c) => c.id === color.id
        );
        // 创建新对象，避免引用问题，并确保 ID 是整数
        const newColor = matchedColor ? { ...matchedColor } : { ...color };
        newColor.id = parseInt(newColor.id);
        return newColor;
      });

    console.log(
      "处理后的颜色数据:",
      matchedColors.map((c) => `${c.id}:${c.name}`)
    );

    // 使用新数组，避免引用问题
    selectedColors.value = [...matchedColors];

    // 初始化颜色尺码映射
    matchedColors.forEach((color) => {
      const colorId = color.id;
      colorSizesMap[colorId] = [];
      colorStockMap[colorId] = productForm.stock || 0;
    });

    // 加载商品变体
    await loadProductVariants(productId);
  } catch (error) {
    console.error("获取商品颜色失败:", error);
  }
};

// 加载商品变体
const loadProductVariants = async (productId) => {
  if (!productId) return;

  try {
    variantsLoading.value = true;
    const result = await productApi.getProductVariants(productId);
    productVariants.value = result || [];

    console.log("从后端获取的变体数据:", result);

    // 先清空现有的映射
    Object.keys(colorSizesMap).forEach((key) => {
      colorSizesMap[key] = [];
    });

    // 根据变体数据设置颜色尺码映射
    result.forEach((variant) => {
      // 确保 color_id 是有效的整数
      const colorId =
        variant._color_id !== undefined && variant._color_id !== null
          ? parseInt(variant._color_id)
          : null;

      if (colorId === null || isNaN(colorId)) {
        console.warn("发现无效的颜色ID:", variant);
        return; // 跳过无效的变体
      }

      const size = {
        size_id: variant._size_id,
        size_name: variant._size_name,
        size_code: variant._size_code,
        size_value: variant._size_value,
      };

      if (!colorSizesMap[colorId]) {
        console.log(`为颜色 ${colorId} 创建新的尺码映射`);
        colorSizesMap[colorId] = [];
      }

      // 避免重复添加尺码
      if (!colorSizesMap[colorId].find((s) => s.size_id === size.size_id)) {
        colorSizesMap[colorId].push(size);
      }

      // 设置库存
      colorStockMap[colorId] = variant._stock_quantity;
    });

    console.log("加载变体后的颜色尺码映射键:", Object.keys(colorSizesMap));
    variantsLoading.value = false;
  } catch (error) {
    console.error("获取商品变体失败:", error);
    variantsLoading.value = false;
  }
};

// 表单验证规则
const productFormRules = {
  name: [
    { required: true, message: "请输入商品名称", trigger: "blur" },
    { min: 2, max: 50, message: "长度在 2 到 50 个字符", trigger: "blur" },
  ],
  category: [{ required: true, message: "请选择商品分类", trigger: "change" }],
  price: [{ required: true, message: "请输入商品价格", trigger: "blur" }],
  stock: [{ required: true, message: "请输入商品库存", trigger: "blur" }],
  status: [{ required: true, message: "请选择商品状态", trigger: "change" }],
  sizeCategoryId: [
    { required: false, message: "请选择尺码分类", trigger: "change" },
  ],
  colors: [
    { required: false, message: "请选择至少一种颜色", trigger: "change" },
  ],
};

// 初始化
onMounted(() => {
  fetchProductList();
  fetchSizeCategories(); // 加载尺码分类
  fetchAllColors(); // 加载所有颜色
});

// 获取商品列表
const fetchProductList = async () => {
  loading.value = true;
  try {
    const params = {
      page: pagination.currentPage,
      pageSize: pagination.pageSize,
      ...searchForm,
    };
    const result = await productApi.getProductList(params);
    productList.value = result.rows || [];
    pagination.total = result.total || 0;
  } catch (error) {
    console.error("获取商品列表失败:", error);
    ElMessage.error("获取商品列表失败");
  } finally {
    loading.value = false;
  }
};

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    1: "在售",
    0: "下架",
  };
  return statusMap[status] || status;
};

// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
    1: "success",
    0: "info",
  };
  return statusMap[status] || "";
};

// 搜索商品
const searchProducts = () => {
  pagination.currentPage = 1;
  fetchProductList();
};

// 重置搜索
const resetSearch = () => {
  searchForm.name = "";
  searchForm.category = "";
  searchForm.status = "";
  pagination.currentPage = 1;
  fetchProductList();
};

// 打开添加商品对话框
const openAddDialog = () => {
  dialogType.value = "add";
  resetProductForm();
  dialogVisible.value = true;
};

// 打开编辑商品对话框
const handleEdit = async (row) => {
  dialogType.value = "edit";
  resetProductForm();
  Object.assign(productForm, row);
  dialogVisible.value = true;

  // 加载商品尺码和颜色
  if (row.id) {
    await loadProductSizes(row.id);
    await loadProductColors(row.id);
  }
};

// 重置商品表单
const resetProductForm = () => {
  productForm.id = "";
  productForm.name = "";
  productForm.category = "";
  productForm.categoryId = 0;
  productForm.price = 0;
  productForm.stock = 0;
  productForm.status = 1;
  productForm.image_url = "";
  productForm.sizeCategoryId = null;
  productForm.sizes = [];

  // 重置选择的尺码和颜色
  selectedSizes.value = [];
  selectedColors.value = [];

  // 清空颜色尺码映射
  Object.keys(colorSizesMap).forEach((key) => delete colorSizesMap[key]);
  Object.keys(colorStockMap).forEach((key) => delete colorStockMap[key]);

  console.log("表单已重置");

  // 如果表单引用存在，重置验证
  if (productFormRef.value) {
    productFormRef.value.resetFields();
  }
};

// 提交商品表单
const submitProductForm = async () => {
  if (!productFormRef.value) return;

  await productFormRef.value.validate(async (valid) => {
    if (valid) {
      try {
        loading.value = true;

        // 创建数据副本，避免修改原始表单数据
        const productData = { ...productForm };

        // 确保categoryid已正确设置
        if (!productData.categoryId && productData.category) {
          const selectedCategory = categories.value.find(
            (item) => item.name === productData.category
          );
          if (selectedCategory) {
            productData.categoryId = selectedCategory.id;
          }
        }

        // 生成变体数据
        const variants = generateVariants();

        // 检查变体数据是否有效
        if (variants.length === 0) {
          ElMessage.warning("请至少选择一种颜色和尺码组合");
          loading.value = false;
          return;
        }

        // 检查每个变体的必要字段
        const hasInvalidVariant = variants.some(
          (v) =>
            v._color_id === null ||
            v._color_id === undefined ||
            v._size_id === null ||
            v._size_id === undefined
        );

        if (hasInvalidVariant) {
          ElMessage.warning("存在无效的颜色或尺码数据，请检查");
          console.error(
            "无效的变体数据:",
            variants.filter(
              (v) =>
                v._color_id === null ||
                v._color_id === undefined ||
                v._size_id === null ||
                v._size_id === undefined
            )
          );
          loading.value = false;
          return;
        }

        console.log("提交的变体数据:", JSON.stringify(variants));
        console.log(
          "提交的变体数据详情:",
          variants.map((v) => ({
            _product_id: v._product_id + " (" + typeof v._product_id + ")",
            _color_id: v._color_id + " (" + typeof v._color_id + ")",
            _size_id: v._size_id + " (" + typeof v._size_id + ")",
            _sku_code: v._sku_code,
            _stock_quantity: v._stock_quantity,
          }))
        );

        // 设置变体数据
        productData.variants = variants;

        console.log("提交的商品数据:", productData);

        if (dialogType.value === "add") {
          // 添加商品
          const result = await productApi.createProduct(productData);

          // 获取新创建的商品ID
          const newProductId = result;
          console.log("新创建的商品ID:", newProductId);

          // 如果有变体数据，保存变体
          if (variants.length > 0 && newProductId) {
            try {
              console.log(
                "准备保存新商品的变体数据:",
                JSON.stringify(variants)
              );

              // 更新变体中的商品ID
              const newVariants = variants.map((v) => ({
                ...v,
                _product_id: newProductId,
              }));

              // 保存变体数据
              await productApi.saveProductVariants(newProductId, newVariants);
              console.log("新商品变体保存成功");
            } catch (error) {
              console.error("保存新商品变体失败:", error);
              ElMessage.error(
                "保存商品变体失败: " + (error.message || "未知错误")
              );
            }
          }

          ElMessage.success("添加商品成功");
        } else {
          // 更新商品
          const { id, ...updateData } = productData;
          const result = await productApi.updateProduct(id, updateData);

          // 如果有变体数据，保存变体
          if (variants.length > 0) {
            try {
              console.log("准备保存变体数据:", JSON.stringify(variants));
              // 确保所有变体数据都使用带下划线的属性名
              const formattedVariants = variants.map((v) => {
                // 检查是否已经使用了带下划线的属性名
                if (v._color_id !== undefined) {
                  return v; // 已经使用了带下划线的属性名，直接返回
                }
                // 转换为带下划线的属性名
                return {
                  _product_id: v.product_id,
                  _color_id: v.color_id,
                  _size_id: v.size_id,
                  _sku_code: v.sku_code,
                  _stock_quantity: v.stock_quantity,
                  _price: v.price,
                  _status: v.status,
                };
              });
              console.log(
                "格式化后的变体数据:",
                JSON.stringify(formattedVariants)
              );
              await productApi.saveProductVariants(id, formattedVariants);
              console.log("变体保存成功");
            } catch (error) {
              console.error("保存变体失败:", error);
              ElMessage.error(
                "保存商品变体失败: " + (error.message || "未知错误")
              );
            }
          }

          ElMessage.success("更新商品成功");
        }

        dialogVisible.value = false;
        fetchProductList();
      } catch (error) {
        console.error("操作失败:", error);
        ElMessage.error(
          dialogType.value === "add" ? "添加商品失败" : "更新商品失败"
        );
      } finally {
        loading.value = false;
      }
    }
  });
};

// 删除商品
const handleDelete = (productId) => {
  ElMessageBox.confirm("确定要删除该商品吗？", "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      try {
        await productApi.deleteProduct(productId);
        ElMessage.success("删除商品成功");
        fetchProductList();
      } catch (error) {
        console.error("删除商品失败:", error);
        ElMessage.error("删除商品失败");
      }
    })
    .catch(() => {});
};

// 更改商品状态
const handleStatusChange = (row) => {
  const newStatus = row.status === 1 ? 0 : 1;
  const statusText = newStatus === 1 ? "上架" : "下架";

  ElMessageBox.confirm(`确定要${statusText}该商品吗？`, "提示", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning",
  })
    .then(async () => {
      try {
        await productApi.updateProductStatus(row.id, newStatus);
        ElMessage.success(`${statusText}商品成功`);
        fetchProductList();
      } catch (error) {
        console.error(`${statusText}商品失败:`, error);
        ElMessage.error(`${statusText}商品失败`);
      }
    })
    .catch(() => {});
};

// 分页大小变化
const handleSizeChange = (val) => {
  pagination.pageSize = val;
  fetchProductList();
};

// 页码变化
const handleCurrentChange = (val) => {
  pagination.currentPage = val;
  fetchProductList();
};

// 查看商品尺码
const showSizes = async (product) => {
  currentProductSizes.value = [];
  sizesDialogVisible.value = true;

  try {
    const result = await productApi.getProductSizes(product.id);
    currentProductSizes.value = result || [];
  } catch (error) {
    console.error("获取商品尺码失败:", error);
    ElMessage.error("获取商品尺码失败");
  }
};

// 查看商品变体
const showVariants = async (product) => {
  productVariants.value = [];
  variantsDialogVisible.value = true;

  try {
    variantsLoading.value = true;
    const result = await productApi.getProductVariants(product.id);
    productVariants.value = result || [];
    variantsLoading.value = false;
  } catch (error) {
    console.error("获取商品变体失败:", error);
    ElMessage.error("获取商品变体失败");
    variantsLoading.value = false;
  }
};

// 获取所有颜色
const fetchAllColors = async () => {
  try {
    const result = await productApi.getAllColors();
    console.log("从后端获取的所有颜色原始数据:", result);

    // 创建新对象数组，避免引用问题，并确保 ID 是整数
    availableColors.value = result
      ? result
          .filter(
            (color) => color && color.id !== undefined && color.id !== null
          ) // 过滤掉无效的颜色
          .map((color) => {
            const newColor = { ...color };
            newColor.id = parseInt(newColor.id);
            return newColor;
          })
      : [];

    console.log(
      "处理后的所有颜色数据:",
      availableColors.value.map((c) => `${c.id}:${c.name}`).join(", ")
    );
  } catch (error) {
    console.error("获取颜色列表失败:", error);
    ElMessage.error("获取颜色列表失败");
  }
};
</script>

<style scoped>
.container {
  padding: 20px;
}

.card-container {
  background-color: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.action-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.button-group {
  display: flex;
  align-items: flex-end;
  margin-left: 10px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.price {
  color: #f56c6c;
  font-weight: bold;
}

.image-preview {
  margin-top: 10px;
  border-radius: 4px;
  overflow: hidden;
}

/* 颜色选择相关样式 */
.color-option {
  display: flex;
  align-items: center;
}

.color-block {
  display: inline-block;
  width: 16px;
  height: 16px;
  border-radius: 2px;
  margin-right: 8px;
  border: 1px solid #ddd;
}

.color-size-mapping {
  background-color: #f8f8f8;
  border-radius: 4px;
  padding: 10px;
  margin-bottom: 15px;
}

.color-size-mapping h4 {
  display: flex;
  align-items: center;
  margin-top: 0;
  margin-bottom: 10px;
}

.color-display {
  display: flex;
  align-items: center;
}

.size-tag {
  margin-right: 8px;
  margin-bottom: 8px;
}

.no-data {
  text-align: center;
  color: #909399;
  padding: 20px 0;
}

/* 图片容器统一样式 */
:deep(.el-image) {
  display: block;
  object-fit: cover;
}

/* 图片加载出错时的样式 */
:deep(.el-image__error) {
  font-size: 12px;
  color: #909399;
}

/* 图片加载中的样式 */
:deep(.el-image__placeholder) {
  background: #f5f7fa;
}

@media screen and (max-width: 768px) {
  .action-bar {
    flex-direction: column;
  }

  .button-group {
    margin-top: 10px;
    margin-left: 0;
  }

  .demo-form-inline {
    width: 100%;
  }

  .el-form-item {
    margin-right: 0;
    width: 100%;
  }
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
</style>