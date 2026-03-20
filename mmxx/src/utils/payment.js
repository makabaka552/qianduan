/**
 * 格式化支付状态
 * @param {string} status 支付状态代码
 * @returns {Object} 格式化后的状态对象
 */
export function formatPaymentStatus(status) {
    const statusMap = {
        'PENDING': { text: '待支付', color: '#faad14' },
        'PROCESSING': { text: '支付中', color: '#1890ff' },
        'SUCCESS': { text: '支付成功', color: '#52c41a' },
        'FAILED': { text: '支付失败', color: '#f5222d' },
        'CANCELLED': { text: '已取消', color: '#d9d9d9' },
        'REFUNDED': { text: '已退款', color: '#722ed1' },
        'PARTIAL_REFUNDED': { text: '部分退款', color: '#eb2f96' },
        'UNPAID': { text: '待支付', color: '#faad14' },
        'PAYMENT_PROCESSING': { text: '支付中', color: '#1890ff' },
        'PAID': { text: '已支付', color: '#52c41a' },
        'PAYMENT_FAILED': { text: '支付失败', color: '#f5222d' }
    }

    return statusMap[status] || { text: '未知状态', color: '#000000' }
}

/**
 * 格式化支付方式
 * @param {number} method 支付方式代码
 * @returns {string} 支付方式名称
 */
export function formatPaymentMethod(method) {
    const methodMap = {
        1: '支付宝',
        2: '微信支付',
        'ALIPAY': '支付宝',
        'WECHAT': '微信支付'
    }

    return methodMap[method] || '未知方式'
}

/**
 * 格式化退款状态
 * @param {string} status 退款状态代码
 * @returns {Object} 格式化后的状态对象
 */
export function formatRefundStatus(status) {
    const statusMap = {
        'PROCESSING': { text: '退款申请中', color: '#1890ff' },
        'SUCCESS': { text: '退款成功', color: '#52c41a' },
        'FAILED': { text: '退款失败', color: '#f5222d' }
    }

    return statusMap[status] || { text: '未知状态', color: '#000000' }
}

/**
 * 打开支付链接并轮询支付结果
 * @param {string} paymentHtml 支付表单HTML
 * @param {string} orderNo 订单编号
 * @param {Function} onSuccess 支付成功回调
 * @param {Function} onFail 支付失败回调
 * @param {Function} onCancel 支付取消回调
 */
export function openPaymentPage(paymentHtml, orderNo, { onSuccess, onFail, onCancel }) {
    console.log('开始支付流程，订单号:', orderNo);

    // 创建一个支付容器
    const paymentContainer = document.createElement('div');
    paymentContainer.id = 'alipay-payment-container';
    paymentContainer.style.position = 'fixed';
    paymentContainer.style.top = '0';
    paymentContainer.style.left = '0';
    paymentContainer.style.width = '100%';
    paymentContainer.style.height = '100%';
    paymentContainer.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
    paymentContainer.style.zIndex = '9999';
    paymentContainer.style.display = 'flex';
    paymentContainer.style.justifyContent = 'center';
    paymentContainer.style.alignItems = 'center';

    // 创建内部容器
    const innerContainer = document.createElement('div');
    innerContainer.style.width = '90%';
    innerContainer.style.height = '90%';
    innerContainer.style.backgroundColor = 'white';
    innerContainer.style.borderRadius = '8px';
    innerContainer.style.position = 'relative';
    innerContainer.style.overflow = 'hidden';

    // 创建关闭按钮
    const closeButton = document.createElement('button');
    closeButton.textContent = '×';
    closeButton.style.position = 'absolute';
    closeButton.style.top = '10px';
    closeButton.style.right = '10px';
    closeButton.style.backgroundColor = 'transparent';
    closeButton.style.border = 'none';
    closeButton.style.fontSize = '24px';
    closeButton.style.cursor = 'pointer';
    closeButton.style.zIndex = '10';
    closeButton.onclick = () => {
        document.body.removeChild(paymentContainer);
        onCancel && onCancel();
    };

    // 创建iframe来加载支付页面
    const paymentFrame = document.createElement('iframe');
    paymentFrame.style.width = '100%';
    paymentFrame.style.height = '100%';
    paymentFrame.style.border = 'none';

    // 将元素添加到DOM
    innerContainer.appendChild(closeButton);
    innerContainer.appendChild(paymentFrame);
    paymentContainer.appendChild(innerContainer);
    document.body.appendChild(paymentContainer);

    // 将支付HTML写入iframe
    paymentFrame.contentWindow.document.open();
    paymentFrame.contentWindow.document.write(paymentHtml);
    paymentFrame.contentWindow.document.close();

    // 开始轮询支付结果
    const pollingInterval = 3000 // 每3秒检查一次
    const maxPollingTime = 300000 // 最多轮询5分钟
    let pollingCount = 0

    const checkPaymentStatus = () => {
        console.log(`第${pollingCount + 1}次检查支付状态，订单号:`, orderNo);

        // 同时导入payment和order API
        Promise.all([
            import('@/api/payment'),
            import('@/services/orderService')
        ]).then(([paymentModule, orderServiceModule]) => {
            const { getPaymentStatus } = paymentModule;
            const orderService = orderServiceModule.default;

            getPaymentStatus(orderNo).then(res => {
                console.log('支付状态查询结果:', res);

                if (!res || !res.data) {
                    console.error('支付状态查询返回数据格式不正确:', res);
                    return;
                }

                const paymentRecord = res.data;

                // 支持多种可能的状态字段名
                const status = paymentRecord.paymentStatus || paymentRecord.status || paymentRecord.newStatus;

                console.log('解析到的支付状态:', status);

                // 检查支付成功状态 - 支持多种可能的状态值
                if (status === 'SUCCESS' || status === 'PAID') {
                    console.log('支付成功，停止轮询');
                    clearInterval(pollingTimer);

                    // 移除支付容器
                    if (document.body.contains(paymentContainer)) {
                        document.body.removeChild(paymentContainer);
                    }

                    // 向订单系统发送支付成功通知
                    const paymentTime = new Date().toISOString();
                    const paymentMethod = 'ALIPAY'; // 或从支付记录中获取

                    orderService.paymentNotify(orderNo, paymentMethod, paymentTime, 'PAID')
                        .then(notifyRes => {
                            console.log('订单状态更新成功:', notifyRes);
                        })
                        .catch(error => {
                            console.error('订单状态更新失败:', error);
                        })
                        .finally(() => {
                            // 无论订单状态更新是否成功，都调用成功回调
                            onSuccess && onSuccess(paymentRecord);
                        });
                }
                // 检查支付失败状态
                else if (status === 'FAILED' || status === 'PAYMENT_FAILED') {
                    console.log('支付失败，停止轮询');
                    clearInterval(pollingTimer);

                    // 移除支付容器
                    if (document.body.contains(paymentContainer)) {
                        document.body.removeChild(paymentContainer);
                    }

                    // 更新订单状态为支付失败
                    orderService.updateOrderStatus(orderNo, 'PAYMENT_FAILED')
                        .then(updateRes => {
                            console.log('订单状态更新为支付失败:', updateRes);
                        })
                        .catch(error => {
                            console.error('订单状态更新失败:', error);
                        })
                        .finally(() => {
                            onFail && onFail(paymentRecord);
                        });
                }
                // 检查支付取消状态
                else if (status === 'CANCELLED') {
                    console.log('支付取消，停止轮询');
                    clearInterval(pollingTimer);

                    // 移除支付容器
                    if (document.body.contains(paymentContainer)) {
                        document.body.removeChild(paymentContainer);
                    }

                    // 更新订单状态为已取消
                    orderService.updateOrderStatus(orderNo, 'CANCELLED')
                        .then(updateRes => {
                            console.log('订单状态更新为已取消:', updateRes);
                        })
                        .catch(error => {
                            console.error('订单状态更新失败:', error);
                        })
                        .finally(() => {
                            onCancel && onCancel(paymentRecord);
                        });
                }
                // 其他状态继续轮询
                else {
                    console.log('支付进行中，继续轮询，当前状态:', status);
                }

                // 如果超过最大轮询时间，停止轮询
                pollingCount++;
                if (pollingCount * pollingInterval >= maxPollingTime) {
                    console.log('达到最大轮询时间，停止轮询');
                    clearInterval(pollingTimer);

                    // 移除支付容器
                    if (document.body.contains(paymentContainer)) {
                        document.body.removeChild(paymentContainer);
                    }

                    onFail && onFail({ message: '支付超时，请稍后检查订单状态' });
                }
            }).catch(error => {
                console.error('轮询支付状态出错:', error);
                // 错误不中断轮询，继续尝试
            });
        }).catch(error => {
            console.error('导入API模块出错:', error);
        });
    };

    // 开始定时轮询
    const pollingTimer = setInterval(checkPaymentStatus, pollingInterval);

    // 立即执行一次查询
    setTimeout(checkPaymentStatus, 1000);
} 