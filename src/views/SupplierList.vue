<template>
    <div class="page-container">
        <h2 class="page-title">供应商管理</h2>

        <!-- 搜索栏 -->
        <div class="card">
            <el-form :inline="true" :model="searchForm">
                <el-form-item label="供应商号">
                    <el-input v-model="searchForm.supplyId" placeholder="请输入供应商号" clearable />
                </el-form-item>
                <el-form-item label="供应商名称">
                    <el-input v-model="searchForm.supplyName" placeholder="请输入供应商名称" clearable />
                </el-form-item>
                <el-form-item>
                    <el-button type="primary" @click="searchSuppliers">
                        <el-icon><Search /></el-icon>
                        搜索
                    </el-button>
                    <el-button @click="resetSearch">
                        <el-icon><Refresh /></el-icon>
                        重置
                    </el-button>
                    <el-button type="success" @click="openAddDialog">
                        <el-icon><Plus /></el-icon>
                        新增供应商
                    </el-button>
                </el-form-item>
            </el-form>
        </div>

        <!-- 供应商列表 -->
        <div class="card">
            <el-table :data="supplierList" stripe v-loading="loading">
                <el-table-column prop="supplyId" label="供应商号" width="120" />
                <el-table-column prop="supplyName" label="供应商名称" min-width="150" />
                <el-table-column prop="phone" label="联系电话" width="150" />
                <el-table-column prop="address" label="地址" min-width="200" />
                <el-table-column label="操作" width="150" fixed="right">
                    <template #default="{ row }">
                        <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
                        <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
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
                @size-change="loadSuppliers"
                @current-change="loadSuppliers"
                style="margin-top: 20px; justify-content: flex-end"
            />
        </div>

        <!-- 新增/编辑弹窗 -->
        <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
            <el-form :model="formData" :rules="formRules" ref="formRef" label-width="100px">
                <el-form-item label="供应商号" prop="supplyId" v-if="isAdd">
                    <el-input v-model="formData.supplyId" placeholder="格式：S+3位数字" />
                </el-form-item>
                <el-form-item label="供应商名称" prop="supplyName">
                    <el-input v-model="formData.supplyName" placeholder="请输入供应商名称" />
                </el-form-item>
                <el-form-item label="联系电话" prop="phone">
                    <el-input v-model="formData.phone" placeholder="请输入手机号" />
                </el-form-item>
                <el-form-item label="地址" prop="address">
                    <el-input v-model="formData.address" type="textarea" rows="3" placeholder="请输入地址" />
                </el-form-item>
            </el-form>
            <template #footer>
                <el-button @click="dialogVisible = false">取消</el-button>
                <el-button type="primary" @click="submitForm" :loading="submitting">确认</el-button>
            </template>
        </el-dialog>
    </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh } from '@element-plus/icons-vue'
import { getSupplierList, addSupplier, updateSupplier, deleteSupplier } from '../api'

const loading = ref(false)
const submitting = ref(false)
const supplierList = ref([])
const total = ref(0)
const dialogVisible = ref(false)
const isAdd = ref(true)
const formRef = ref()

const pageParams = reactive({
    pageNum: 1,
    pageSize: 10
})

const searchForm = ref({
    supplyId: '',
    supplyName: '',
    phone: ''
})

const formData = ref({
    supplyId: '',
    supplyName: '',
    phone: '',
    address: ''
})

const formRules = {
    supplyId: [
        { required: true, message: '请输入供应商号', trigger: 'blur' },
        { pattern: /^S\d{3}$/, message: '供应商号格式：S+3位数字', trigger: 'blur' }
    ],
    supplyName: [{ required: true, message: '请输入供应商名称', trigger: 'blur' }],
    phone: [
        { required: true, message: '请输入联系电话', trigger: 'blur' },
        { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
    ]
}

// 加载供应商列表
const loadSuppliers = async () => {
    loading.value = true
    try {
        const res = await getSupplierList({
            ...searchForm.value,
            pageNum: pageParams.pageNum,
            pageSize: pageParams.pageSize
        })
        if (res.data && res.data.list) {
            supplierList.value = res.data.list
            total.value = res.data.total
        } else {
            supplierList.value = res.data || []
            total.value = supplierList.value.length
        }
    } catch (error) {
        console.error('加载供应商列表失败', error)
    } finally {
        loading.value = false
    }
}

// 搜索
const searchSuppliers = () => {
    pageParams.pageNum = 1
    loadSuppliers()
}

// 重置搜索
const resetSearch = () => {
    searchForm.value = { supplyId: '', supplyName: '', phone: '' }
    pageParams.pageNum = 1
    loadSuppliers()
}

// 打开新增弹窗
const openAddDialog = () => {
    isAdd.value = true
    dialogTitle.value = '新增供应商'
    formData.value = { supplyId: '', supplyName: '', phone: '', address: '' }
    dialogVisible.value = true
}

// 打开编辑弹窗
const openEditDialog = (row) => {
    isAdd.value = false
    dialogTitle.value = '编辑供应商'
    formData.value = { ...row }
    dialogVisible.value = true
}

// 提交表单
const submitForm = async () => {
    try {
        await formRef.value.validate()
        submitting.value = true
        
        if (isAdd.value) {
            await addSupplier(formData.value)
            ElMessage.success('添加成功')
        } else {
            await updateSupplier(formData.value)
            ElMessage.success('更新成功')
        }
        
        dialogVisible.value = false
        loadSuppliers()
    } catch (error) {
        console.error('操作失败', error)
    } finally {
        submitting.value = false
    }
}

// 删除供应商
const handleDelete = (row) => {
    ElMessageBox.confirm(`确定要删除供应商 "${row.supplyName}" 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(async () => {
        try {
            await deleteSupplier(row.supplyId)
            ElMessage.success('删除成功')
            loadSuppliers()
        } catch (error) {
            console.error('删除失败', error)
        }
    }).catch(() => {})
}

const dialogTitle = ref('')

onMounted(() => {
    loadSuppliers()
})
</script>