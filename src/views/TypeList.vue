<template>
    <div class="page-container">
        <h2 class="page-title">商品类别管理</h2>

        <div class="card">
            <div style="margin-bottom: 16px;">
                <el-button type="success" @click="openAddDialog">
                    <el-icon><Plus /></el-icon>
                    新增类别
                </el-button>
            </div>

            <el-table :data="typeList" stripe v-loading="loading">
                <el-table-column prop="typeId" label="类别编号" width="150" />
                <el-table-column prop="typeName" label="类别名称" min-width="200" />
                <el-table-column label="操作" width="150">
                    <template #default="{ row }">
                        <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </div>

        <!-- 新增弹窗 -->
        <el-dialog v-model="dialogVisible" title="新增类别" width="400px">
            <el-form :model="formData" :rules="formRules" ref="formRef" label-width="100px">
                <el-form-item label="类别编号" prop="typeId">
                    <el-input v-model="formData.typeId" placeholder="请输入类别编号" />
                </el-form-item>
                <el-form-item label="类别名称" prop="typeName">
                    <el-input v-model="formData.typeName" placeholder="请输入类别名称" />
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
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getTypeList, addType, deleteType } from '../api'

const loading = ref(false)
const submitting = ref(false)
const typeList = ref([])
const dialogVisible = ref(false)
const formRef = ref()

const formData = ref({
    typeId: '',
    typeName: ''
})

const formRules = {
    typeId: [{ required: true, message: '请输入类别编号', trigger: 'blur' }],
    typeName: [{ required: true, message: '请输入类别名称', trigger: 'blur' }]
}

// 加载类别列表
const loadTypes = async () => {
    loading.value = true
    try {
        const res = await getTypeList()
        typeList.value = res.data || []
    } catch (error) {
        console.error('加载类别列表失败', error)
    } finally {
        loading.value = false
    }
}

// 打开新增弹窗
const openAddDialog = () => {
    formData.value = { typeId: '', typeName: '' }
    dialogVisible.value = true
}

// 提交表单
const submitForm = async () => {
    try {
        await formRef.value.validate()
        submitting.value = true
        await addType(formData.value)
        ElMessage.success('添加成功')
        dialogVisible.value = false
        loadTypes()
    } catch (error) {
        console.error('添加失败', error)
    } finally {
        submitting.value = false
    }
}

// 删除类别
const handleDelete = (row) => {
    ElMessageBox.confirm(`确定要删除类别 "${row.typeName}" 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(async () => {
        try {
            await deleteType(row.typeId)
            ElMessage.success('删除成功')
            loadTypes()
        } catch (error) {
            console.error('删除失败', error)
        }
    }).catch(() => {})
}

onMounted(() => {
    loadTypes()
})
</script>