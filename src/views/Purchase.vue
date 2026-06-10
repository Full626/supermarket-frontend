<template>
    <div class="page-container">
        <h2 class="page-title">进货管理</h2>

        <!-- 进货表单 -->
        <div class="card">
            <h3>新增进货</h3>
            <el-form :model="purchaseForm" :rules="rules" ref="formRef" label-width="100px">
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="商品号" prop="goodsId">
                            <el-input 
                                v-model="purchaseForm.goodsId" 
                                placeholder="请输入商品号（输入后自动填充）"
                                clearable
                                @input="onGoodsIdInput"
                                @blur="onGoodsIdBlur"
                            />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="商品名称" prop="goodsName">
                            <el-input 
                                v-model="purchaseForm.goodsName" 
                                placeholder="请输入商品名称（输入后自动填充）"
                                clearable
                                @input="onGoodsNameInput"
                                @blur="onGoodsNameBlur"
                            />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="类别编号" prop="typeId">
                            <el-select 
                                v-model="purchaseForm.typeId" 
                                placeholder="请选择类别"
                                filterable
                                clearable
                                style="width: 100%"
                                :disabled="fieldsDisabled.typeId"
                            >
                                <el-option 
                                    v-for="item in typeList" 
                                    :key="item.typeId" 
                                    :label="`${item.typeId} - ${item.typeName}`" 
                                    :value="item.typeId"
                                />
                            </el-select>
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="供应商号" prop="supplyId">
                            <el-select 
                                v-model="purchaseForm.supplyId" 
                                placeholder="请选择供应商"
                                filterable
                                clearable
                                style="width: 100%"
                                :disabled="fieldsDisabled.supplyId"
                            >
                                <el-option 
                                    v-for="item in supplierList" 
                                    :key="item.supplyId" 
                                    :label="`${item.supplyId} - ${item.supplyName}`" 
                                    :value="item.supplyId"
                                />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="进货数量" prop="inNum">
                            <el-input-number v-model="purchaseForm.inNum" :min="1" :step="10" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="进价" prop="inPrice">
                            <el-input-number v-model="purchaseForm.inPrice" :precision="2" :min="0.01" :step="0.5" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row :gutter="20">
                    <el-col :span="12">
                        <el-form-item label="预警数量">
                            <el-input-number v-model="purchaseForm.warnNum" :min="0" :step="5" placeholder="默认10" />
                            <span v-if="autoFilledWarn" style="margin-left: 12px; color: #909399; font-size: 12px;">
                                （已自动填充数据库中值）
                            </span>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-form-item>
                    <el-button type="primary" @click="submitPurchase" :loading="submitting">
                        确认进货
                    </el-button>
                    <el-button @click="resetForm">重置</el-button>
                    <el-button type="info" @click="refreshOptions">
                        <el-icon><Refresh /></el-icon>
                        刷新选项
                    </el-button>
                </el-form-item>
            </el-form>
        </div>

        <!-- 进货记录查询 -->
        <div class="card">
            <h3>查询进货记录</h3>
            <el-form :inline="true">
                <el-form-item label="商品号">
                    <el-input v-model="queryGoodsId" placeholder="请输入商品号" clearable />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="loadRecords">查询</el-button>
                </el-form-item>
            </el-form>
            <el-table :data="records" stripe v-loading="recordsLoading">
                <el-table-column prop="inId" label="进货单号" width="180" />
                <el-table-column prop="supplyId" label="供应商号" width="120" />
                <el-table-column prop="goodsId" label="商品号" width="120" />
                <el-table-column prop="inNum" label="进货数量" width="100" />
                <el-table-column prop="inPrice" label="进价" width="100">
                    <template #default="{ row }">¥{{ row.inPrice }}</template>
                </el-table-column>
                <el-table-column prop="inTime" label="进货时间" min-width="160" />
            </el-table>
        </div>

        <!-- 多商品选择弹窗 -->
        <el-dialog v-model="selectDialog.visible" title="请选择商品" width="500px">
            <el-table :data="selectDialog.options" @row-click="selectGoods" highlight-current-row>
                <el-table-column prop="goodsId" label="商品号" width="120" />
                <el-table-column prop="goodsName" label="商品名称" min-width="120" />
                <el-table-column prop="supplyId" label="供应商号" width="120" />
                <el-table-column prop="typeId" label="类别编号" width="100" />
            </el-table>
            <template #footer>
                <el-button @click="selectDialog.visible = false">取消</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import { 
    purchase, getInStockRecords, getAllSuppliers, getTypeList,
    queryGoodsById, queryGoodsByName
} from '../api'

const formRef = ref()
const submitting = ref(false)
const recordsLoading = ref(false)
const records = ref([])
const queryGoodsId = ref('')

// 下拉框数据
const supplierList = ref([])
const typeList = ref([])

// 字段禁用状态（自动填充后禁用，用户可手动清空）
const fieldsDisabled = ref({
    goodsName: false,
    typeId: false,
    supplyId: false
})

// 是否自动填充了预警数量
const autoFilledWarn = ref(false)

// 当前查询模式：'id' 或 'name'
const currentQueryMode = ref(null)

// 多商品选择弹窗
const selectDialog = ref({
    visible: false,
    options: []
})

const purchaseForm = ref({
    goodsId: '',
    goodsName: '',
    typeId: '',
    supplyId: '',
    inNum: 1,
    inPrice: 0.01,
    warnNum: 10
})

const rules = {
    goodsId: [{ required: true, message: '请输入商品号', trigger: 'blur' }],
    goodsName: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
    typeId: [{ required: true, message: '请选择类别', trigger: 'change' }],
    supplyId: [{ required: true, message: '请选择供应商', trigger: 'change' }],
    inNum: [{ required: true, message: '请输入进货数量', trigger: 'blur' }],
    inPrice: [{ required: true, message: '请输入进价', trigger: 'blur' }]
}

// 清空所有字段并重置禁用状态
const clearAllFields = () => {
    purchaseForm.value.goodsId = ''
    purchaseForm.value.goodsName = ''
    purchaseForm.value.typeId = ''
    purchaseForm.value.supplyId = ''
    purchaseForm.value.warnNum = 10
    autoFilledWarn.value = false
    fieldsDisabled.value = {
        goodsName: false,
        typeId: false,
        supplyId: false
    }
    currentQueryMode.value = null
}

// 填充表单数据
const fillFormData = (data, queryMode) => {
    purchaseForm.value.goodsId = data.goodsId
    purchaseForm.value.goodsName = data.goodsName
    purchaseForm.value.typeId = data.typeId
    purchaseForm.value.supplyId = data.supplyId
    purchaseForm.value.warnNum = data.warnNum !== undefined ? data.warnNum : 10
    autoFilledWarn.value = data.warnNum !== undefined
    
    // 根据查询模式禁用对应的输入框
    if (queryMode === 'id') {
        fieldsDisabled.value.goodsName = true
        fieldsDisabled.value.typeId = true
        fieldsDisabled.value.supplyId = true
    } else if (queryMode === 'name') {
        fieldsDisabled.value.goodsId = true
        fieldsDisabled.value.typeId = true
        fieldsDisabled.value.supplyId = true
    }
    
    currentQueryMode.value = queryMode
    ElMessage.info(`已自动填充商品信息，本次进货将只增加库存`)
}

// 按商品号查询
const onGoodsIdInput = () => {
    // 输入时清空名称字段的禁用状态
    if (fieldsDisabled.value.goodsName) {
        fieldsDisabled.value.goodsName = false
    }
    // 如果清空了商品号，清除名称
    if (!purchaseForm.value.goodsId) {
        clearAllFields()
    }
}

const onGoodsIdBlur = async () => {
    const goodsId = purchaseForm.value.goodsId
    if (!goodsId || goodsId.trim() === '') {
        clearAllFields()
        return
    }
    
    // 如果已经有内容且不是通过ID查询的，先清空
    if (currentQueryMode.value !== 'id') {
        clearAllFields()
        purchaseForm.value.goodsId = goodsId
    }
    
    try {
        const res = await queryGoodsById(goodsId)
        if (res.data && res.data.goodsId) {
            fillFormData(res.data, 'id')
        } else {
            // 商品不存在，清空并允许手动输入
            if (currentQueryMode.value === 'id') {
                clearAllFields()
                purchaseForm.value.goodsId = goodsId
            }
            ElMessage.info('商品号不存在，请手动填写商品信息')
        }
    } catch (error) {
        console.error('查询商品失败', error)
    }
}

// 按商品名称查询
const onGoodsNameInput = () => {
    // 输入时清空商品号字段的禁用状态
    if (fieldsDisabled.value.goodsId) {
        fieldsDisabled.value.goodsId = false
    }
    // 如果清空了名称，清除其他字段
    if (!purchaseForm.value.goodsName) {
        clearAllFields()
    }
}

const onGoodsNameBlur = async () => {
    const goodsName = purchaseForm.value.goodsName
    if (!goodsName || goodsName.trim() === '') {
        clearAllFields()
        return
    }
    
    // 如果已经有内容且不是通过名称查询的，先清空
    if (currentQueryMode.value !== 'name') {
        clearAllFields()
        purchaseForm.value.goodsName = goodsName
    }
    
    try {
        const res = await queryGoodsByName(goodsName)
        const dataList = res.data
        
        if (dataList && dataList.length === 1) {
            // 唯一匹配，直接填充
            fillFormData(dataList[0], 'name')
        } else if (dataList && dataList.length > 1) {
            // 多条匹配，弹窗选择
            selectDialog.value.options = dataList
            selectDialog.value.visible = true
        } else {
            // 商品不存在
            if (currentQueryMode.value === 'name') {
                clearAllFields()
                purchaseForm.value.goodsName = goodsName
            }
            ElMessage.info('商品名称不存在，请手动填写商品信息')
        }
    } catch (error) {
        console.error('查询商品失败', error)
    }
}

// 从弹窗选择商品
const selectGoods = (row) => {
    fillFormData(row, 'name')
    selectDialog.value.visible = false
}

// 加载供应商列表
const loadSuppliers = async () => {
    try {
        const res = await getAllSuppliers()
        supplierList.value = res.data || []
    } catch (error) {
        console.error('加载供应商列表失败', error)
    }
}

// 加载类别列表
const loadTypes = async () => {
    try {
        const res = await getTypeList()
        typeList.value = res.data || []
    } catch (error) {
        console.error('加载类别列表失败', error)
    }
}

// 刷新所有选项
const refreshOptions = () => {
    ElMessage.info('正在刷新选项...')
    Promise.all([loadSuppliers(), loadTypes()]).then(() => {
        ElMessage.success('选项已刷新')
    })
}

// 提交进货
const submitPurchase = async () => {
    try {
        await formRef.value.validate()
        
        // 验证：如果商品号存在且名称被手动修改过
        if (currentQueryMode.value === 'id') {
            const res = await queryGoodsById(purchaseForm.value.goodsId)
            if (res.data && res.data.goodsName !== purchaseForm.value.goodsName) {
                ElMessage.error(`商品号 ${purchaseForm.value.goodsId} 已存在，但商品名称不一致。数据库为「${res.data.goodsName}」`)
                return
            }
        }
        
        submitting.value = true
        
        const res = await purchase(purchaseForm.value)
        ElMessage.success(`进货成功！单号：${res.data}`)
        resetForm()
        
        if (queryGoodsId.value) {
            loadRecords()
        }
    } catch (error) {
        console.error('进货失败', error)
    } finally {
        submitting.value = false
    }
}

// 重置表单
const resetForm = () => {
    clearAllFields()
    purchaseForm.value = {
        goodsId: '',
        goodsName: '',
        typeId: '',
        supplyId: '',
        inNum: 1,
        inPrice: 0.01,
        warnNum: 10
    }
    formRef.value?.resetFields()
}

// 加载进货记录
const loadRecords = async () => {
    if (!queryGoodsId.value) {
        ElMessage.warning('请输入商品号')
        return
    }
    recordsLoading.value = true
    try {
        const res = await getInStockRecords(queryGoodsId.value)
        records.value = res.data || []
        if (records.value.length === 0) {
            ElMessage.info('暂无进货记录')
        }
    } catch (error) {
        console.error('加载进货记录失败', error)
    } finally {
        recordsLoading.value = false
    }
}

onMounted(() => {
    refreshOptions()
})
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

:deep(.el-input.is-disabled .el-input__inner) {
    background-color: #f5f7fa;
    color: #606266;
}
</style>