<template>
    <div class="page-container">
        <h2 class="page-title">商品管理</h2>

        <!-- 搜索栏 -->
        <div class="card">
            <el-form :inline="true" :model="searchForm">
                <el-form-item label="商品号">
                    <el-input v-model="searchForm.goodsId" placeholder="请输入商品号" clearable />
                </el-form-item>
                <el-form-item label="商品名称">
                    <el-input v-model="searchForm.goodsName" placeholder="请输入商品名称" clearable />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="searchGoods">
                        <el-icon><Search /></el-icon>
                        搜索
                    </el-button>
                    <el-button @click="resetSearch">
                        <el-icon><Refresh /></el-icon>
                        重置
                    </el-button>
                    <el-button type="success" @click="openAddDialog">
                        <el-icon><Plus /></el-icon>
                        新增商品
                    </el-button>
                </el-form-item>
            </el-form>
        </div>

        <!-- 商品列表 -->
        <div class="card">
            <el-table :data="goodsList" stripe v-loading="loading">
                <el-table-column prop="goodsId" label="商品号" width="150" />
                <el-table-column prop="goodsName" label="商品名称" min-width="150" />
                <el-table-column prop="salePrice" label="售价" width="120">
                    <template #default="{ row }">¥{{ row.salePrice }}</template>
                </el-table-column>
                <el-table-column prop="stockNum" label="库存数量" width="100" />
                <el-table-column prop="warnNum" label="预警数量" width="100" />
                <el-table-column label="库存状态" width="100">
                    <template #default="{ row }">
                        <el-tag v-if="row.stockNum <= row.warnNum" type="danger">库存不足</el-tag>
                        <el-tag v-else type="success">正常</el-tag>
                    </template>
                </el-table-column>
                <el-table-column label="操作" width="180" fixed="right">
                    <template #default="{ row }">
                        <el-button link type="primary" @click="viewDetail(row.goodsId)">详情</el-button>
                        <el-button link type="warning" @click="openPriceDialog(row)">改价</el-button>
                        <el-button link type="info" @click="openWarnDialog(row)">改预警</el-button>
                    </template>
                </el-table-column>
            </el-table>

            <!-- 分页 -->
            <el-pagination
                v-model:current-page="pageParams.pageNum"
                v-model:page-size="pageParams.pageSize"
                :total="total"
                :page-sizes="[10, 20, 50, 100]"
                layout="total, sizes, prev, pager, next, jumper"
                @size-change="loadGoodsList"
                @current-change="loadGoodsList"
                style="margin-top: 20px; justify-content: flex-end"
            />
        </div>

        <!-- 修改售价弹窗 -->
        <el-dialog v-model="priceDialog.visible" title="修改售价" width="400px">
            <el-form :model="priceDialog.form" label-width="100px">
                <el-form-item label="商品名称">
                    <span>{{ priceDialog.form.goodsName }}</span>
                </el-form-item>
                <el-form-item label="当前售价">
                    <span>¥{{ priceDialog.form.oldPrice }}</span>
                </el-form-item>
                <el-form-item label="新售价" required>
                    <el-input-number 
                        v-model="priceDialog.form.newPrice" 
                        :precision="2" 
                        :min="0.01" 
                        :step="0.5"
                    />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="priceDialog.visible = false">取消</el-button>
                <el-button type="primary" @click="submitPriceChange">确认修改</el-button>
            </template>
        </el-dialog>

        <!-- 修改预警数弹窗 -->
        <el-dialog v-model="warnDialog.visible" title="修改预警数量" width="400px">
            <el-form :model="warnDialog.form" label-width="100px">
                <el-form-item label="商品名称">
                    <span>{{ warnDialog.form.goodsName }}</span>
                </el-form-item>
                <el-form-item label="当前预警数">
                    <span>{{ warnDialog.form.oldWarnNum }}</span>
                </el-form-item>
                <el-form-item label="新预警数" required>
                    <el-input-number 
                        v-model="warnDialog.form.newWarnNum" 
                        :min="0" 
                        :step="5"
                    />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="warnDialog.visible = false">取消</el-button>
                <el-button type="primary" @click="submitWarnChange">确认修改</el-button>
            </template>
        </el-dialog>

        <!-- 新增商品弹窗 -->
        <el-dialog v-model="addDialogVisible" title="新增商品" width="550px" @opened="refreshOptions">
            <el-form :model="addForm" :rules="addRules" ref="addFormRef" label-width="100px">
                <el-form-item label="商品号" prop="goodsId">
                    <el-input v-model="addForm.goodsId" placeholder="请输入商品号" />
                </el-form-item>
                <el-form-item label="商品名称" prop="goodsName">
                    <el-input v-model="addForm.goodsName" placeholder="请输入商品名称" />
                </el-form-item>
                <el-form-item label="类别编号" prop="typeId">
                    <el-select 
                        v-model="addForm.typeId" 
                        placeholder="请选择类别"
                        filterable
                        clearable
                        style="width: 100%"
                    >
                        <el-option 
                            v-for="item in typeList" 
                            :key="item.typeId" 
                            :label="`${item.typeId} - ${item.typeName}`" 
                            :value="item.typeId"
                        />
                    </el-select>
                </el-form-item>
                <el-form-item label="供应商号" prop="supplyId">
                    <el-select 
                        v-model="addForm.supplyId" 
                        placeholder="请选择供应商"
                        filterable
                        clearable
                        style="width: 100%"
                    >
                        <el-option 
                            v-for="item in supplierList" 
                            :key="item.supplyId" 
                            :label="`${item.supplyId} - ${item.supplyName}`" 
                            :value="item.supplyId"
                        />
                    </el-select>
                </el-form-item>
                <el-form-item label="进价" prop="inPrice">
                    <el-input-number v-model="addForm.inPrice" :precision="2" :min="0.01" :step="0.5" />
                </el-form-item>
                <el-form-item label="售价" prop="salePrice">
                    <el-input-number v-model="addForm.salePrice" :precision="2" :min="0.01" :step="0.5" />
                </el-form-item>
                <el-form-item label="库存数量" prop="stockNum">
                    <el-input-number v-model="addForm.stockNum" :min="0" :step="10" />
                </el-form-item>
                <el-form-item label="预警数量" prop="warnNum">
                    <el-input-number v-model="addForm.warnNum" :min="0" :step="5" />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="addDialogVisible = false">取消</el-button>
                <el-button type="primary" @click="submitAddGoods" :loading="addSubmitting">确认</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Plus } from '@element-plus/icons-vue'
import { 
    getGoodsList, updateSalePrice, updateWarnNum, addGoods,
    getAllSuppliers, getTypeList
} from '../api'

const router = useRouter()
const loading = ref(false)
const goodsList = ref([])
const total = ref(0)

// 下拉框数据
const supplierList = ref([])
const typeList = ref([])

const searchForm = ref({
    goodsId: '',
    goodsName: ''
})

const pageParams = reactive({
    pageNum: 1,
    pageSize: 10
})

// 售价弹窗
const priceDialog = ref({
    visible: false,
    form: {
        goodsId: '',
        goodsName: '',
        oldPrice: 0,
        newPrice: 0
    }
})

// 预警弹窗
const warnDialog = ref({
    visible: false,
    form: {
        goodsId: '',
        goodsName: '',
        oldWarnNum: 0,
        newWarnNum: 0
    }
})

// 新增商品弹窗
const addDialogVisible = ref(false)
const addSubmitting = ref(false)
const addFormRef = ref()

const addForm = ref({
    goodsId: '',
    goodsName: '',
    typeId: '',
    supplyId: '',
    inPrice: 0.01,
    salePrice: 0.01,
    stockNum: 0,
    warnNum: 10
})

const addRules = {
    goodsId: [{ required: true, message: '请输入商品号', trigger: 'blur' }],
    goodsName: [{ required: true, message: '请输入商品名称', trigger: 'blur' }],
    typeId: [{ required: true, message: '请选择类别', trigger: 'change' }],
    supplyId: [{ required: true, message: '请选择供应商', trigger: 'change' }],
    inPrice: [{ required: true, message: '请输入进价', trigger: 'blur' }],
    salePrice: [{ required: true, message: '请输入售价', trigger: 'blur' }]
}

// 加载商品列表
const loadGoodsList = async () => {
    loading.value = true
    try {
        const res = await getGoodsList({
            ...searchForm.value,
            pageNum: pageParams.pageNum,
            pageSize: pageParams.pageSize
        })
        if (res.data && res.data.list) {
            goodsList.value = res.data.list
            total.value = res.data.total
        } else {
            goodsList.value = res.data || []
            total.value = goodsList.value.length
        }
    } catch (error) {
        console.error('加载商品列表失败', error)
    } finally {
        loading.value = false
    }
}

// 搜索商品
const searchGoods = () => {
    pageParams.pageNum = 1
    loadGoodsList()
}

// 重置搜索
const resetSearch = () => {
    searchForm.value = { goodsId: '', goodsName: '' }
    pageParams.pageNum = 1
    loadGoodsList()
}

// 查看详情
const viewDetail = (goodsId) => {
    router.push(`/goods/${goodsId}`)
}

// 打开改价弹窗
const openPriceDialog = (row) => {
    priceDialog.value.form = {
        goodsId: row.goodsId,
        goodsName: row.goodsName,
        oldPrice: row.salePrice,
        newPrice: row.salePrice
    }
    priceDialog.value.visible = true
}

// 提交改价
const submitPriceChange = async () => {
    const { goodsId, newPrice } = priceDialog.value.form
    try {
        await updateSalePrice(goodsId, newPrice)
        ElMessage.success('修改售价成功')
        priceDialog.value.visible = false
        loadGoodsList()
    } catch (error) {
        console.error('修改售价失败', error)
    }
}

// 打开改预警弹窗
const openWarnDialog = (row) => {
    warnDialog.value.form = {
        goodsId: row.goodsId,
        goodsName: row.goodsName,
        oldWarnNum: row.warnNum,
        newWarnNum: row.warnNum
    }
    warnDialog.value.visible = true
}

// 提交改预警
const submitWarnChange = async () => {
    const { goodsId, newWarnNum } = warnDialog.value.form
    try {
        await updateWarnNum(goodsId, newWarnNum)
        ElMessage.success('修改预警数量成功')
        warnDialog.value.visible = false
        loadGoodsList()
    } catch (error) {
        console.error('修改预警数量失败', error)
    }
}

// ========== 新增商品相关 ==========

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

// 刷新选项
const refreshOptions = () => {
    loadSuppliers()
    loadTypes()
}

// 打开新增弹窗
const openAddDialog = () => {
    addForm.value = {
        goodsId: '',
        goodsName: '',
        typeId: '',
        supplyId: '',
        inPrice: 0.01,
        salePrice: 0.01,
        stockNum: 0,
        warnNum: 10
    }
    addDialogVisible.value = true
}

// 提交新增商品
const submitAddGoods = async () => {
    try {
        await addFormRef.value.validate()
        addSubmitting.value = true
        await addGoods(addForm.value)
        ElMessage.success('添加商品成功')
        addDialogVisible.value = false
        loadGoodsList()
    } catch (error) {
        console.error('添加商品失败', error)
    } finally {
        addSubmitting.value = false
    }
}

onMounted(() => {
    loadGoodsList()
    loadSuppliers()
    loadTypes()
})
</script>

<style scoped>
.card {
    background: white;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
    margin-bottom: 20px;
}

.page-title {
    font-size: 20px;
    font-weight: 600;
    margin-bottom: 20px;
    color: #303133;
    border-left: 4px solid #409eff;
    padding-left: 12px;
}
</style>