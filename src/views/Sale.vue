<template>
    <div class="page-container">
        <h2 class="page-title">销售管理</h2>

        <!-- 销售类型切换 -->
        <div class="card">
            <el-radio-group v-model="saleType" size="large">
                <el-radio-button label="single">单商品销售</el-radio-button>
                <el-radio-button label="batch">批量销售</el-radio-button>
            </el-radio-group>
        </div>

        <!-- 单商品销售表单 -->
        <div class="card" v-if="saleType === 'single'">
            <h3>销售商品</h3>
            <el-form :model="singleSaleForm" :rules="singleRules" ref="singleFormRef" label-width="100px">
                <el-form-item label="商品号" prop="goodsId">
                    <el-input 
                        v-model="singleSaleForm.goodsId" 
                        placeholder="请输入商品号"
                        @blur="loadGoodsInfo"
                    />
                </el-form-item>
                
                <!-- 商品信息展示 -->
                <div v-if="goodsInfo.goodsName" class="goods-info">
                    <el-descriptions :column="2" size="small" border>
                        <el-descriptions-item label="商品名称">{{ goodsInfo.goodsName }}</el-descriptions-item>
                        <el-descriptions-item label="当前售价">
                            <span class="price-text">¥{{ formatMoney(goodsInfo.salePrice) }}</span>
                        </el-descriptions-item>
                        <el-descriptions-item label="当前库存">
                            <span :class="goodsInfo.stockNum <= 10 ? 'stock-warning' : ''">
                                {{ goodsInfo.stockNum }}
                            </span>
                        </el-descriptions-item>
                        <el-descriptions-item label="库存状态">
                            <el-tag v-if="goodsInfo.stockNum <= 10" type="danger">库存紧张</el-tag>
                            <el-tag v-else type="success">充足</el-tag>
                        </el-descriptions-item>
                    </el-descriptions>
                </div>

                <el-form-item label="销售数量" prop="saleNum">
                    <el-input-number 
                        v-model="singleSaleForm.saleNum" 
                        :min="1" 
                        :max="goodsInfo.stockNum || 999"
                        :step="1"
                    />
                    <span class="unit-tip">（最大可售：{{ goodsInfo.stockNum || 0 }}）</span>
                </el-form-item>

                <el-form-item label="应收金额">
                    <span class="amount-text">¥{{ formatMoney(singleSaleForm.saleNum * goodsInfo.salePrice) }}</span>
                </el-form-item>

                <el-form-item label="操作员" prop="userId">
                    <el-input v-model="singleSaleForm.userId" placeholder="请输入操作员用户名" />
                </el-form-item>

                <el-form-item>
                    <el-button type="primary" @click="submitSingleSale" :loading="submitting">
                        确认销售
                    </el-button>
                    <el-button @click="resetSingleForm">重置</el-button>
                </el-form-item>
            </el-form>
        </div>

        <!-- 批量销售表单 -->
        <div class="card" v-if="saleType === 'batch'">
            <h3>批量销售</h3>
            <el-form :model="batchSaleForm" ref="batchFormRef" label-width="100px">
                <el-form-item label="操作员" prop="userId" required>
                    <el-input v-model="batchSaleForm.userId" placeholder="请输入操作员用户名" style="width: 300px" />
                </el-form-item>
            </el-form>

            <div class="batch-items">
                <div v-for="(item, index) in batchSaleForm.items" :key="index" class="batch-item">
                    <el-input 
                        v-model="item.goodsId" 
                        placeholder="商品号" 
                        style="width: 150px"
                        @blur="loadBatchGoodsInfo(index)"
                    />
                    <span v-if="item.goodsName" class="batch-goods-name">{{ item.goodsName }}</span>
                    <span v-if="item.salePrice" class="batch-price">¥{{ formatMoney(item.salePrice) }}</span>
                    <el-input-number 
                        v-model="item.saleNum" 
                        :min="1" 
                        :max="item.stockNum || 999"
                        placeholder="数量" 
                        style="width: 120px" 
                    />
                    <span class="batch-subtotal">= ¥{{ formatMoney((item.saleNum || 0) * (item.salePrice || 0)) }}</span>
                    <el-button type="danger" :icon="Delete" @click="removeBatchItem(index)" circle />
                </div>
                <el-button type="primary" plain @click="addBatchItem">
                    <el-icon><Plus /></el-icon>
                    添加商品
                </el-button>
            </div>

            <!-- 批量销售汇总 -->
            <div v-if="batchSaleForm.items.length > 0" class="batch-total">
                <span>总计：</span>
                <strong>¥{{ formatMoney(batchTotalAmount) }}</strong>
                <span class="total-count">（共 {{ batchTotalCount }} 件商品）</span>
            </div>

            <el-button type="primary" @click="submitBatchSale" :loading="submitting" style="margin-top: 20px">
                确认批量销售
            </el-button>
        </div>

        <!-- 销售记录查询 -->
        <div class="card">
            <h3>查询销售记录</h3>
            <el-form :inline="true">
                <el-form-item label="商品号">
                    <el-input v-model="queryGoodsId" placeholder="请输入商品号" clearable />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="loadRecords">查询</el-button>
                </el-form-item>
            </el-form>
            <el-table :data="records" stripe v-loading="recordsLoading">
                <el-table-column prop="saleId" label="销售单号" width="180" />
                <el-table-column prop="goodsId" label="商品号" width="120" />
                <el-table-column prop="saleNum" label="销售数量" width="100" />
                <el-table-column prop="salePrice" label="售价" width="100">
                    <template #default="{ row }">¥{{ formatMoney(row.salePrice) }}</template>
                </el-table-column>
                <el-table-column prop="saleTime" label="销售时间" min-width="160" />
                <el-table-column prop="userId" label="操作员" width="120" />
            </el-table>
        </div>
    </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Delete } from '@element-plus/icons-vue'
import { sell, batchSell, getSaleRecords, getGoodsSaleInfo } from '../api'

const saleType = ref('single')
const submitting = ref(false)
const recordsLoading = ref(false)
const records = ref([])
const queryGoodsId = ref('')

const singleFormRef = ref()
const batchFormRef = ref()

// 商品信息（用于单商品销售展示）
const goodsInfo = ref({
    goodsId: '',
    goodsName: '',
    salePrice: 0,
    stockNum: 0
})

// 单商品销售表单
const singleSaleForm = ref({
    goodsId: '',
    saleNum: 1,
    userId: ''
})

const singleRules = {
    goodsId: [{ required: true, message: '请输入商品号', trigger: 'blur' }],
    saleNum: [{ required: true, message: '请输入销售数量', trigger: 'blur' }],
    userId: [{ required: true, message: '请输入操作员', trigger: 'blur' }]
}

// 批量销售表单
const batchSaleForm = ref({
    userId: '',
    items: [
        { goodsId: '', goodsName: '', salePrice: 0, stockNum: 0, saleNum: 1 }
    ]
})

// 批量销售合计
const batchTotalAmount = computed(() => {
    return batchSaleForm.value.items.reduce((total, item) => {
        return total + (item.saleNum || 0) * (item.salePrice || 0)
    }, 0)
})

const batchTotalCount = computed(() => {
    return batchSaleForm.value.items.reduce((total, item) => {
        return total + (item.saleNum || 0)
    }, 0)
})

// 格式化金额
const formatMoney = (value) => {
    if (value === undefined || value === null) return '0.00'
    return parseFloat(value).toFixed(2)
}

// 加载商品信息（单商品）
const loadGoodsInfo = async () => {
    const goodsId = singleSaleForm.value.goodsId
    if (!goodsId) {
        goodsInfo.value = { goodsId: '', goodsName: '', salePrice: 0, stockNum: 0 }
        return
    }
    
    try {
        const res = await getGoodsSaleInfo(goodsId)
        goodsInfo.value = res.data
    } catch (error) {
        goodsInfo.value = { goodsId: '', goodsName: '', salePrice: 0, stockNum: 0 }
    }
}

// 加载商品信息（批量）
const loadBatchGoodsInfo = async (index) => {
    const item = batchSaleForm.value.items[index]
    if (!item.goodsId) return
    
    try {
        const res = await getGoodsSaleInfo(item.goodsId)
        item.goodsName = res.data.goodsName
        item.salePrice = res.data.salePrice
        item.stockNum = res.data.stockNum
        // 如果销售数量超过库存，自动调整为库存
        if (item.saleNum > item.stockNum) {
            item.saleNum = item.stockNum
        }
    } catch (error) {
        item.goodsName = ''
        item.salePrice = 0
        item.stockNum = 0
    }
}

// 提交单商品销售
const submitSingleSale = async () => {
    try {
        await singleFormRef.value.validate()
        
        // 验证库存
        if (singleSaleForm.value.saleNum > goodsInfo.value.stockNum) {
            ElMessage.error(`库存不足，当前库存：${goodsInfo.value.stockNum}`)
            return
        }
        
        submitting.value = true
        
        const res = await sell({
            goodsId: singleSaleForm.value.goodsId,
            saleNum: singleSaleForm.value.saleNum,
            userId: singleSaleForm.value.userId
        })
        
        ElMessage.success(`销售成功！售价：¥${formatMoney(res.data.salePrice)}，剩余库存：${res.data.remainingStock}`)
        resetSingleForm()
        
        if (queryGoodsId.value) {
            loadRecords()
        }
    } catch (error) {
        console.error('销售失败', error)
    } finally {
        submitting.value = false
    }
}

// 重置单商品表单
const resetSingleForm = () => {
    singleSaleForm.value = {
        goodsId: '',
        saleNum: 1,
        userId: ''
    }
    goodsInfo.value = { goodsId: '', goodsName: '', salePrice: 0, stockNum: 0 }
    singleFormRef.value?.resetFields()
}

// 添加批量商品
const addBatchItem = () => {
    batchSaleForm.value.items.push({ goodsId: '', goodsName: '', salePrice: 0, stockNum: 0, saleNum: 1 })
}

// 删除批量商品
const removeBatchItem = (index) => {
    if (batchSaleForm.value.items.length === 1) {
        ElMessage.warning('至少保留一个商品')
        return
    }
    batchSaleForm.value.items.splice(index, 1)
}

// 提交批量销售
const submitBatchSale = async () => {
    const { userId, items } = batchSaleForm.value
    
    if (!userId) {
        ElMessage.warning('请输入操作员')
        return
    }
    
    // 过滤有效商品（已输入商品号且数量>0）
    const validItems = items.filter(item => {
        if (!item.goodsId || item.saleNum <= 0) return false
        // 验证库存
        if (item.saleNum > item.stockNum) {
            ElMessage.warning(`商品 ${item.goodsId} 库存不足，当前库存：${item.stockNum}`)
            return false
        }
        return true
    })
    
    if (validItems.length === 0) {
        ElMessage.warning('请至少添加一个有效商品')
        return
    }
    
    try {
        submitting.value = true
        
        const res = await batchSell({ 
            userId, 
            items: validItems.map(({ goodsId, saleNum }) => ({ goodsId, saleNum }))
        })
        
        ElMessage.success(`批量销售成功！共销售 ${res.data.count} 种商品，总金额：¥${formatMoney(res.data.totalAmount)}`)
        
        // 重置表单
        batchSaleForm.value = {
            userId: '',
            items: [{ goodsId: '', goodsName: '', salePrice: 0, stockNum: 0, saleNum: 1 }]
        }
        
        if (queryGoodsId.value) {
            loadRecords()
        }
    } catch (error) {
        console.error('批量销售失败', error)
    } finally {
        submitting.value = false
    }
}

// 加载销售记录
const loadRecords = async () => {
    if (!queryGoodsId.value) {
        ElMessage.warning('请输入商品号')
        return
    }
    recordsLoading.value = true
    try {
        const res = await getSaleRecords(queryGoodsId.value)
        records.value = res.data || []
        if (records.value.length === 0) {
            ElMessage.info('暂无销售记录')
        }
    } catch (error) {
        console.error('加载销售记录失败', error)
    } finally {
        recordsLoading.value = false
    }
}
</script>

<style scoped>
.card h3 {
    margin-bottom: 20px;
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    border-left: 3px solid #409eff;
    padding-left: 12px;
}

.goods-info {
    margin-bottom: 20px;
    padding: 15px;
    background: #f5f7fa;
    border-radius: 8px;
}

.price-text {
    color: #f56c6c;
    font-size: 18px;
    font-weight: bold;
}

.amount-text {
    color: #f56c6c;
    font-size: 20px;
    font-weight: bold;
}

.unit-tip {
    margin-left: 12px;
    color: #909399;
    font-size: 12px;
}

.stock-warning {
    color: #f56c6c;
    font-weight: bold;
}

.batch-items {
    background: #f5f7fa;
    padding: 15px;
    border-radius: 8px;
}

.batch-item {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
    flex-wrap: wrap;
}

.batch-goods-name {
    min-width: 100px;
    color: #303133;
}

.batch-price {
    color: #f56c6c;
    font-weight: 500;
    min-width: 70px;
}

.batch-subtotal {
    color: #67c23a;
    font-weight: 500;
    min-width: 100px;
}

.batch-total {
    text-align: right;
    margin-top: 15px;
    padding-top: 15px;
    border-top: 1px solid #dcdfe6;
    font-size: 16px;
}

.batch-total strong {
    color: #f56c6c;
    font-size: 20px;
    margin: 0 10px;
}

.total-count {
    color: #909399;
    font-size: 14px;
    margin-left: 10px;
}
</style>