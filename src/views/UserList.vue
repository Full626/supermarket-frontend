<template>
    <div class="page-container">
        <h2 class="page-title">用户管理</h2>

        <div class="card">
            <div style="margin-bottom: 16px;">
                <el-button type="success" @click="openAddDialog">
                    <el-icon><Plus /></el-icon>
                    新增用户
                </el-button>
            </div>

            <el-table :data="userList" stripe v-loading="loading">
                <el-table-column prop="userId" label="用户名" width="120" />
                <el-table-column prop="userName" label="姓名" width="120" />
                <el-table-column prop="role" label="角色" width="120">
                    <template #default="{ row }">
                        <el-tag :type="getRoleType(row.role)">
                            {{ getRoleName(row.role) }}
                        </el-tag>
                    </template>
                </el-table-column>
                <el-table-column prop="phone" label="电话" width="150" />
                <el-table-column prop="idCard" label="身份证号" min-width="180" />
                <el-table-column label="操作" width="150" fixed="right">
                    <template #default="{ row }">
                        <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
                        <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
                    </template>
                </el-table-column>
            </el-table>
        </div>

        <!-- 新增/编辑弹窗 -->
        <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
            <el-form :model="formData" :rules="formRules" ref="formRef" label-width="100px">
                <el-form-item label="用户名" prop="userId" v-if="isAdd">
                    <el-input v-model="formData.userId" placeholder="请输入用户名" />
                </el-form-item>
                <el-form-item label="密码" prop="pwd" v-if="isAdd">
                    <el-input v-model="formData.pwd" type="password" placeholder="请输入密码" show-password />
                </el-form-item>
                <el-form-item label="姓名" prop="userName">
                    <el-input v-model="formData.userName" placeholder="请输入姓名" />
                </el-form-item>
                <el-form-item label="角色" prop="role">
                    <el-select v-model="formData.role" placeholder="请选择角色" style="width: 100%">
                        <el-option label="管理员" value="admin" />
                        <el-option label="经理" value="manager" />
                        <el-option label="收银员" value="cashier" />
                    </el-select>
                </el-form-item>
                <el-form-item label="电话" prop="phone">
                    <el-input v-model="formData.phone" placeholder="请输入手机号" />
                </el-form-item>
                <el-form-item label="身份证号" prop="idCard">
                    <el-input v-model="formData.idCard" placeholder="请输入身份证号" />
                </el-form-item>
                <el-form-item label="新密码" prop="newPwd" v-if="!isAdd">
                    <el-input v-model="formData.newPwd" type="password" placeholder="留空则不修改" show-password />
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
import { Plus } from '@element-plus/icons-vue'
import { getUserList, addUser, updateUser, deleteUser } from '../api'

const loading = ref(false)
const submitting = ref(false)
const userList = ref([])
const dialogVisible = ref(false)
const isAdd = ref(true)
const formRef = ref()

const formData = ref({
    userId: '',
    pwd: '',
    newPwd: '',
    userName: '',
    role: 'cashier',
    phone: '',
    idCard: ''
})

const formRules = {
    userId: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
    pwd: [{ required: true, message: '请输入密码', trigger: 'blur' }],
    userName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
    role: [{ required: true, message: '请选择角色', trigger: 'change' }],
    phone: [{ pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }],
    idCard: [{ pattern: /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/, message: '身份证号格式不正确', trigger: 'blur' }]
}

// 获取角色显示名称
const getRoleName = (role) => {
    const roleMap = {
        'admin': '管理员',
        'manager': '经理',
        'cashier': '收银员'
    }
    return roleMap[role] || role
}

// 获取角色标签类型
const getRoleType = (role) => {
    const typeMap = {
        'admin': 'danger',
        'manager': 'warning',
        'cashier': 'info'
    }
    return typeMap[role] || 'info'
}

// 加载用户列表
const loadUsers = async () => {
    loading.value = true
    try {
        const res = await getUserList()
        userList.value = res.data || []
    } catch (error) {
        console.error('加载用户列表失败', error)
    } finally {
        loading.value = false
    }
}

// 打开新增弹窗
const openAddDialog = () => {
    isAdd.value = true
    dialogTitle.value = '新增用户'
    formData.value = { userId: '', pwd: '', userName: '', role: 'cashier', phone: '', idCard: '', newPwd: '' }
    dialogVisible.value = true
}

// 打开编辑弹窗
const openEditDialog = (row) => {
    isAdd.value = false
    dialogTitle.value = '编辑用户'
    formData.value = { ...row, pwd: '', newPwd: '' }
    dialogVisible.value = true
}

// 提交表单
const submitForm = async () => {
    try {
        await formRef.value.validate()
        submitting.value = true
        
        if (isAdd.value) {
            await addUser({
                userId: formData.value.userId,
                pwd: formData.value.pwd,
                userName: formData.value.userName,
                role: formData.value.role,
                phone: formData.value.phone,
                idCard: formData.value.idCard
            })
            ElMessage.success('添加成功')
        } else {
            await updateUser(formData.value.userId, {
                userName: formData.value.userName,
                role: formData.value.role,
                phone: formData.value.phone,
                idCard: formData.value.idCard,
                pwd: formData.value.newPwd
            })
            ElMessage.success('更新成功')
        }
        
        dialogVisible.value = false
        loadUsers()
    } catch (error) {
        console.error('操作失败', error)
    } finally {
        submitting.value = false
    }
}

// 删除用户
const handleDelete = (row) => {
    ElMessageBox.confirm(`确定要删除用户 "${row.userName}" 吗？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
    }).then(async () => {
        try {
            await deleteUser(row.userId)
            ElMessage.success('删除成功')
            loadUsers()
        } catch (error) {
            console.error('删除失败', error)
        }
    }).catch(() => {})
}

const dialogTitle = ref('')

onMounted(() => {
    loadUsers()
})
</script>

<style scoped>
.page-container {
    padding: 20px;
}

.page-title {
    font-size: 20px;
    font-weight: 600;
    margin-bottom: 20px;
    color: #303133;
    border-left: 4px solid #409eff;
    padding-left: 12px;
}

.card {
    background: white;
    border-radius: 8px;
    padding: 20px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}
</style>