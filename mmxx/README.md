# Vue 3 + Vite

This template should help get you started developing with Vue 3 in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about IDE Support for Vue in the [Vue Docs Scaling up Guide](https://vuejs.org/guide/scaling-up/tooling.html#ide-support).

# 公共组件说明文档

本文档整理了项目中所有公共组件的来源文件及其使用场景，方便开发人员快速了解和使用这些组件。

## 目录

- [地址相关组件](#地址相关组件)
- [认证相关组件](#认证相关组件)
- [订单相关组件](#订单相关组件)
- [商品相关组件](#商品相关组件)
- [购物相关组件](#购物相关组件)
- [用户相关组件](#用户相关组件)
- [JavaScript工具函数](#javascript工具函数)
- [API接口](#api接口)
- [服务层](#服务层)
- [状态管理](#状态管理)
- [Composables和常量](#composables和常量)

## 地址相关组件

### AddressForm.vue

**文件路径**：`/components/address/AddressForm.vue`

**组件描述**：地址表单组件，用于新增或编辑收货地址信息。

**使用场景**：
- 在地址管理页面添加新地址
- 在地址选择器中快速添加新地址
- 编辑已有地址信息

### AddressSelector.vue

**文件路径**：`/components/address/AddressSelector.vue`

**组件描述**：地址选择器组件，用于从已有地址列表中选择一个地址。

**使用场景**：
- 在结算页面选择收货地址
- 在用户地址管理页面选择默认地址

### UnifiedAddressSelector.vue

**文件路径**：`/components/address/UnifiedAddressSelector.vue`

**组件描述**：统一地址选择器，整合了地址选择和地址表单功能。

**使用场景**：
- 在商品详情页面选择配送地址
- 在商品列表页面筛选可配送区域
- 在结算页面选择或添加收货地址

## 认证相关组件

### AuthContainer.vue

**文件路径**：`/components/auth/AuthContainer.vue`

**组件描述**：认证页面容器组件，提供统一的认证页面布局和样式。

**使用场景**：
- 登录页面
- 注册页面
- 找回密码页面

### AuthLink.vue

**文件路径**：`/components/auth/AuthLink.vue`

**组件描述**：认证页面链接组件，用于在认证页面之间导航。

**使用场景**：
- 登录页面底部的"注册账号"链接
- 注册页面底部的"已有账号，去登录"链接

### ErrorMessage.vue

**文件路径**：`/components/auth/ErrorMessage.vue`

**组件描述**：错误信息显示组件，用于显示表单验证错误或API请求错误。

**使用场景**：
- 登录表单错误提示
- 注册表单错误提示
- API请求失败错误提示

### FormInput.vue

**文件路径**：`/components/auth/FormInput.vue`

**组件描述**：表单输入组件，封装了输入框和错误提示功能。

**使用场景**：
- 登录表单的用户名、密码输入
- 注册表单的各项信息输入
- 地址表单的各项信息输入

### ThirdPartyLogin.vue

**文件路径**：`/components/auth/ThirdPartyLogin.vue`

**组件描述**：第三方登录组件，提供微信、支付宝等第三方登录选项。

**使用场景**：
- 登录页面的第三方登录选项
- 注册页面的第三方登录选项

## 订单相关组件

### OrderItemsList.vue

**文件路径**：`/components/order/OrderItemsList.vue`

**组件描述**：订单商品列表组件，用于显示订单中的商品信息。

**使用场景**：
- 订单详情页面
- 订单确认页面
- 订单支付页面

### OrderStatus.vue

**文件路径**：`/components/order/OrderStatus.vue`

**组件描述**：订单状态组件，用于显示订单的当前状态。

**使用场景**：
- 订单详情页面
- 订单列表页面的订单状态显示
- 支付成功页面的订单状态显示

## 商品相关组件

### PriceDisplay.vue

**文件路径**：`/components/product/PriceDisplay.vue`

**组件描述**：价格显示组件，用于显示商品价格，包括原价、折扣价等。

**使用场景**：
- 商品详情页面的价格显示
- 商品列表页面的价格显示
- 购物车中商品的价格显示

### ProductCard.vue

**文件路径**：`/components/product/ProductCard.vue`

**组件描述**：商品卡片组件，用于在列表中展示商品信息。

**使用场景**：
- 商品列表页面
- 首页推荐商品展示
- 相关商品推荐

### ProductTags.vue

**文件路径**：`/components/product/ProductTags.vue`

**组件描述**：商品标签组件，用于显示商品的特性标签，如新品、特惠等。

**使用场景**：
- 商品详情页面的标签显示
- 商品列表页面的标签显示
- 商品卡片中的标签显示

### QuantitySelector.vue

**文件路径**：`/components/product/QuantitySelector.vue`

**组件描述**：数量选择器组件，用于选择商品数量。

**使用场景**：
- 商品详情页面的数量选择
- 购物车中商品数量的调整
- 订单确认页面的数量显示

## 购物相关组件

### CartFooter.vue

**文件路径**：`/components/shopping/CartFooter.vue`

**组件描述**：购物车底部组件，包含结算按钮和总价显示。

**使用场景**：
- 购物车页面底部

### CartHeader.vue

**文件路径**：`/components/shopping/CartHeader.vue`

**组件描述**：购物车头部组件，显示购物车标题和操作按钮。

**使用场景**：
- 购物车页面顶部

### CartItemsList.vue

**文件路径**：`/components/shopping/CartItemsList.vue`

**组件描述**：购物车商品列表组件，用于显示购物车中的商品。

**使用场景**：
- 购物车页面的商品列表区域

## 用户相关组件

### Breadcrumb.vue

**文件路径**：`/components/user/Breadcrumb.vue`

**组件描述**：面包屑导航组件，用于显示当前页面在网站层级结构中的位置。

**使用场景**：
- 用户中心各页面顶部
- 商品详情页面顶部
- 订单详情页面顶部

### UserSidebar.vue

**文件路径**：`/components/user/UserSidebar.vue`

**组件描述**：用户中心侧边栏组件，提供用户中心各功能的导航。

**使用场景**：
- 用户中心各页面的侧边导航
- 个人资料页面
- 订单管理页面
- 地址管理页面

## JavaScript工具函数

以下是项目中使用的JavaScript工具函数：

### 认证工具 (authUtils.js)

**文件路径**：`/src/utils/authUtils.js`

**功能描述**：提供认证相关的工具函数，包括令牌管理、登录状态检查等。

**主要函数**：
- `saveToken(token)`：保存认证令牌到本地存储
- `getToken()`：从本地存储获取认证令牌
- `clearToken()`：清除本地存储中的认证令牌
- `isAuthenticated()`：检查用户是否已认证
- `login(credentials, rememberMe)`：处理用户登录逻辑

### 商品工具 (productUtils.js)

**文件路径**：`/src/utils/productUtils.js`

**功能描述**：提供商品相关的工具函数，用于处理商品信息的展示、折扣计算等。

**主要函数**：
- `hasDiscount(product)`：判断商品是否有折扣
- `calculateDiscount(product)`：计算商品折扣百分比
- `isNew(product)`：判断商品是否为新品
- `isOnSale(product)`：判断商品是否为特惠商品
- `getProductImageUrl(product)`：获取商品图片URL

### 日期工具 (dateUtils.js)

**文件路径**：`/src/utils/dateUtils.js`

**功能描述**：提供日期格式化和处理的工具函数。

**主要函数**：
- `formatDate(date)`：将日期格式化为本地字符串
- `formatTimeLeft(endTime)`：计算并格式化倒计时时间

### 数字工具 (numberUtils.js)

**文件路径**：`/src/utils/numberUtils.js`

**功能描述**：提供数字格式化的工具函数。

**主要函数**：
- `formatCurrency(amount)`：将数字格式化为人民币格式

### 表单验证 (validators.js)

**文件路径**：`/src/utils/validators.js`

**功能描述**：提供表单验证的工具函数。

**主要函数**：
- `validateAddressForm(form)`：验证地址表单的输入（收货人姓名、手机号码、详细地址）

## API接口

以下是项目中使用的API接口文件：

### 基础API配置 (base.js)

**文件路径**：`/src/api/base.js`

**功能描述**：提供API请求的基础配置，包括创建axios实例、请求/响应拦截器和通用错误处理。

**主要功能**：
- 创建统一的axios实例，配置基础URL和超时时间
- 请求拦截器：自动添加认证令牌
- 响应拦截器：统一处理错误
- `apiCall`：通用API调用处理函数，简化错误处理

### 认证API (auth.js)

**文件路径**：`/src/api/auth.js`

**功能描述**：提供用户认证相关的API接口。

**主要接口**：
- `login(data)`：用户登录
- `register(data)`：用户注册
- `sendVerificationCode(phoneNumber)`：发送验证码

### 地址API (address.js)

**文件路径**：`/src/api/address.js`

**功能描述**：提供收货地址管理相关的API接口。

**主要接口**：
- `getAddresses()`：获取地址列表
- `getAddressById(id)`：获取地址详情
- `createAddress(addressData)`：创建新地址
- `updateAddress(id, addressData)`：更新地址
- `deleteAddress(id)`：删除地址
- `setDefaultAddress(id)`：设置默认地址

### 购物车API (cart.js)

**文件路径**：`/src/api/cart.js`

**功能描述**：提供购物车管理相关的API接口。

**主要接口**：
- `getCart()`：获取购物车
- `addToCart(cartData)`：添加商品到购物车
- `updateCartItem(itemId, data)`：更新购物车商品
- `removeCartItem(itemId)`：删除购物车商品
- `checkStock()`：检查库存
- `clearCart(itemIds)`：清空购物车

### 订单API (order.js)

**文件路径**：`/src/api/order.js`

**功能描述**：提供订单管理相关的API接口。

**主要接口**：
- `createOrder(orderData)`：创建订单
- `getOrders()`：获取订单列表
- `getOrderById(id)`：获取订单详情
- `cancelOrder(id)`：取消订单
- `deleteOrder(id)`：删除订单

### 商品API (product.js)

**文件路径**：`/src/api/product.js`

**功能描述**：提供商品相关的API接口。

**主要接口**：
- `getProducts(params)`：获取商品列表
- `getProductById(id)`：获取商品详情
- `getProductStock(productId, colorId)`：获取商品库存信息
- `getCategories()`：获取商品分类

### 用户API (user.js)

**文件路径**：`/src/api/user.js`

**功能描述**：提供用户信息相关的API接口。

**主要接口**：
- `getCurrentUser()`：获取当前用户信息

## 服务层

以下是项目中使用的服务层文件：

### 地址服务 (addressService.js)

**文件路径**：`/src/services/addressService.js`

**功能描述**：提供地址管理相关的服务，是视图层和API层之间的中间层。

**主要功能**：
- 获取地址列表
- 创建、更新、删除地址
- 设置默认地址

### 购物车服务 (cartService.js)

**文件路径**：`/src/services/cartService.js`

**功能描述**：提供购物车管理相关的服务。

**主要功能**：
- 获取购物车
- 添加商品到购物车
- 更新、删除购物车商品
- 检查库存

### 订单服务 (orderService.js)

**文件路径**：`/src/services/orderService.js`

**功能描述**：提供订单管理相关的服务。

**主要功能**：
- 创建订单
- 获取订单列表和详情
- 取消、删除订单

### 商品服务 (productService.js)

**文件路径**：`/src/services/productService.js`

**功能描述**：提供商品相关的服务。

**主要功能**：
- 获取商品列表和详情
- 获取商品库存信息
- 获取商品分类

### 用户服务 (userService.js)

**文件路径**：`/src/services/userService.js`

**功能描述**：提供用户信息相关的服务。

**主要功能**：
- 获取当前用户信息

## 状态管理

### 地址状态管理 (addressStore.js)

**文件路径**：`/src/stores/addressStore.js`

**功能描述**：使用Pinia实现的地址状态管理，用于管理用户地址列表和选中地址。

**主要状态**：
- `selectedAddress`：当前选中的地址
- `addressList`：用户的地址列表
- `loading`：加载状态
- `initialized`：初始化状态

**主要方法**：
- `setSelectedAddress(address)`：设置选中的地址
- `fetchAddressList()`：获取地址列表
- `initialize()`：初始化地址状态
- `reset()`：重置状态

**使用场景**：
- 在多个组件间共享地址数据
- 在结算流程中保持选中地址的状态
- 在地址选择器中显示地址列表

## Composables和常量

### 购物车Composable (useCart.js)

**文件路径**：`/src/views/shopping/composables/useCart.js`

**功能描述**：提供购物车相关的组合式函数，用于购物车页面的状态管理和业务逻辑。

**主要功能**：
- 购物车状态管理（商品列表、选择状态、总价等）
- 全选/取消全选
- 更新商品数量
- 删除购物车商品
- 结算功能

### 错误处理Composable (useErrorHandler.js)

**文件路径**：`/src/composables/useErrorHandler.js`

**功能描述**：提供通用的错误处理函数，用于处理API请求中的各种错误情况。

**主要功能**：
- `handleApiError`：处理API错误，包括网络错误、服务器错误、认证错误等

### 支付方式常量 (paymentMethods.js)

**文件路径**：`/src/constants/paymentMethods.js`

**功能描述**：提供支付方式相关的常量。

**主要常量**：
- `PAYMENT_METHODS`：支付方式列表（支付宝、微信支付、银行卡）
- `PAYMENT_ICONS`：支付方式图标映射
