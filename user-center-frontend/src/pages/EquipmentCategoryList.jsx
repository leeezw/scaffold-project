import { useState, useRef, useCallback, useEffect } from 'react';
import { Card, Statistic, Button, Space, Tag, Modal, Form, message, Input, InputNumber, TreeSelect, Select } from 'antd';
import { 
  AppstoreOutlined,
  CheckCircleOutlined,
  StopOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  PoweroffOutlined,
} from '@ant-design/icons';
import request from '../api/index.js';
import TableSearchForm from '../components/TableSearchForm.jsx';
import ProTableV2 from '../components/ProTableV2.jsx';
import { usePageToolbar } from '../components/AppLayout.jsx';
import './EquipmentCategoryList.css';

const { TextArea } = Input;

export default function EquipmentCategoryList() {
  const actionRef = useRef();
  const [stats, setStats] = useState({
    total: 0,
    enabled: 0,
    disabled: 0,
  });
  const [form] = Form.useForm();
  const [filterForm] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [filterParams, setFilterParams] = useState({ status: 'all' });
  const [categoryTree, setCategoryTree] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const { statsVisible, setStatsVisible, setShowStatsToggle } = usePageToolbar();
  const debounceTimerRef = useRef(null);

  // 组件挂载时显示统计切换按钮
  useEffect(() => {
    setShowStatsToggle(true);
    return () => {
      setShowStatsToggle(false);
    };
  }, [setShowStatsToggle]);

  // 加载分类树（用于下拉选择）
  useEffect(() => {
    loadCategoryTree();
  }, []);

  const loadCategoryTree = async () => {
    try {
      const res = await request.get('/equipment-categories/tree');
      if (res.code === 200 && res.data) {
        setCategoryTree(res.data || []);
        // 转换为下拉选项（扁平化）
        const options = flattenTree(res.data || []);
        setCategoryOptions(options);
      }
    } catch (error) {
      console.error('loadCategoryTree error:', error);
    }
  };

  // 将树形结构扁平化为选项
  const flattenTree = (tree, parentName = '') => {
    const options = [];
    tree.forEach(item => {
      const label = parentName ? `${parentName} / ${item.name}` : item.name;
      options.push({
        label: label,
        value: item.id,
        title: item.name,
      });
      if (item.children && item.children.length > 0) {
        options.push(...flattenTree(item.children, label));
      }
    });
    return options;
  };

  // 防抖处理筛选
  const handleFilterChange = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    debounceTimerRef.current = setTimeout(() => {
      filterForm.submit();
    }, 500);
  }, [filterForm]);

  // 组件卸载时清理定时器
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // 请求函数 - 适配 ProTableV2
  const fetchCategories = async (params) => {
    try {
      const requestParams = { ...params };
      
      if (params.dateRange) {
        requestParams.startTime = params.startTime;
        requestParams.endTime = params.endTime;
        delete requestParams.dateRange;
      }
      
      const res = await request.get('/equipment-categories/all');
      if (res.code === 200 && res.data) {
        let list = Array.isArray(res.data) ? res.data : [];
        
        // 应用筛选条件
        if (requestParams.keyword) {
          const keyword = requestParams.keyword.toLowerCase();
          list = list.filter(item => 
            (item.code && item.code.toLowerCase().includes(keyword)) ||
            (item.name && item.name.toLowerCase().includes(keyword))
          );
        }
        
        if (requestParams.status !== undefined && requestParams.status !== 'all') {
          list = list.filter(item => item.status === requestParams.status);
        }
        
        // 计算统计数据
        const enabled = list.filter(item => item.status === 1).length;
        const disabled = list.filter(item => item.status === 0).length;
        
        setStats({
          total: list.length,
          enabled: enabled,
          disabled: disabled,
        });
        
        return {
          code: 200,
          data: { list, total: list.length }
        };
      }
      return res;
    } catch (error) {
      console.error('fetchCategories error:', error);
      message.error('加载分类列表失败');
      return {
        code: 500,
        data: { list: [], total: 0 }
      };
    }
  };

  const handleRefresh = () => {
    actionRef.current?.reload();
    loadCategoryTree();
  };

  const handleCreate = () => {
    setEditingCategory(null);
    form.resetFields();
    form.setFieldsValue({
      status: 1,
      parentId: 0,
      sort: 0,
    });
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingCategory(record);
    form.setFieldsValue({
      ...record,
      parentId: record.parentId || 0,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除该分类吗？此操作不可恢复。',
      okText: '确认删除',
      cancelText: '取消',
      okType: 'danger',
      onOk: async () => {
        try {
          const res = await request.delete(`/equipment-categories/${id}`);
          if (res.code === 200) {
            message.success('删除成功');
            handleRefresh();
          } else {
            message.error(res.message || '删除失败');
          }
        } catch (error) {
          message.error(error.message || '删除失败');
        }
      }
    });
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitLoading(true);
      
      if (editingCategory) {
        const res = await request.put(`/equipment-categories/${editingCategory.id}`, values);
        if (res.code === 200) {
          message.success('分类更新成功');
          setModalVisible(false);
          form.resetFields();
          setEditingCategory(null);
          handleRefresh();
        } else {
          message.error(res.message || '更新失败');
        }
      } else {
        const res = await request.post('/equipment-categories', values);
        if (res.code === 200) {
          message.success('分类创建成功');
          setModalVisible(false);
          form.resetFields();
          setEditingCategory(null);
          handleRefresh();
        } else {
          message.error(res.message || '创建失败');
        }
      }
    } catch (error) {
      if (error.errorFields) {
        return;
      }
      message.error(error.message || (editingCategory ? '更新失败' : '创建失败'));
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleCancel = () => {
    setModalVisible(false);
    form.resetFields();
    form.setFieldsValue({
      code: undefined,
      name: undefined,
      status: 1,
      parentId: 0,
      sort: 0,
      description: undefined,
    });
    setEditingCategory(null);
  };

  // 修改分类状态
  const handleChangeStatus = async (record) => {
    const newStatus = record.status === 1 ? 0 : 1;
    const statusText = newStatus === 1 ? '启用' : '禁用';
    
    Modal.confirm({
      title: `确认${statusText}分类`,
      content: `确定要${statusText}分类 "${record.name}" 吗？`,
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        try {
          const res = await request.put(`/equipment-categories/${record.id}/status`, null, {
            params: { status: newStatus }
          });
          if (res.code === 200) {
            message.success(`分类已${statusText}`);
            handleRefresh();
          } else {
            message.error(res.message || `${statusText}失败`);
          }
        } catch (error) {
          message.error(error.message || `${statusText}失败`);
        }
      }
    });
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      hideInSearch: true,
      sorter: true,
    },
    {
      title: '分类编码',
      dataIndex: 'code',
      key: 'code',
      width: 150,
      ellipsis: true,
      sorter: true,
    },
    {
      title: '分类名称',
      dataIndex: 'name',
      key: 'name',
      width: 200,
      ellipsis: true,
      sorter: true,
    },
    {
      title: '父分类',
      dataIndex: 'parentName',
      key: 'parentName',
      width: 150,
      hideInSearch: true,
      render: (text) => text || '根分类',
    },
    {
      title: '排序',
      dataIndex: 'sort',
      key: 'sort',
      width: 80,
      hideInSearch: true,
      sorter: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      valueType: 'select',
      valueEnum: {
        1: { text: '启用', status: 'Success' },
        0: { text: '禁用', status: 'Error' },
      },
      render: (_, record) => (
        <Tag color={record.status === 1 ? 'success' : 'error'}>
          {record.status === 1 ? '启用' : '禁用'}
        </Tag>
      ),
      sorter: true,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      key: 'createTime',
      valueType: 'dateTime',
      hideInSearch: true,
      sorter: true,
      width: 180,
    },
    {
      title: '操作',
      key: 'action',
      valueType: 'option',
      width: 180,
      fixed: 'right',
      render: (_, record) => (
        <Space size={4} wrap>
          <Button 
            type="text" 
            icon={<EditOutlined />} 
            size="small"
            title="编辑"
            onClick={() => handleEdit(record)}
          />
          <Button 
            type="text" 
            icon={<PoweroffOutlined />}
            size="small"
            title={record.status === 1 ? '禁用' : '启用'}
            danger={record.status === 1}
            onClick={() => handleChangeStatus(record)}
          />
          <Button 
            type="text" 
            icon={<DeleteOutlined />} 
            size="small"
            title="删除"
            danger
            onClick={() => handleDelete(record.id)}
          />
        </Space>
      ),
    },
  ];

  return (
    <div className="equipment-category-list-page">
      {/* 统计卡片 */}
      {statsVisible && (
        <div className="stats-grid">
          <Card className="stat-card">
            <Statistic
              title="分类总数"
              value={stats.total}
              prefix={<AppstoreOutlined style={{ color: '#3f8cff' }} />}
              styles={{ content: { color: '#0a1629' } }}
            />
          </Card>
          <Card className="stat-card">
            <Statistic
              title="已启用"
              value={stats.enabled}
              prefix={<CheckCircleOutlined style={{ color: '#22c55e' }} />}
              styles={{ content: { color: '#0a1629' } }}
            />
          </Card>
          <Card className="stat-card">
            <Statistic
              title="已禁用"
              value={stats.disabled}
              prefix={<StopOutlined style={{ color: '#fb923c' }} />}
              styles={{ content: { color: '#0a1629' } }}
            />
          </Card>
        </div>
      )}

      {/* 搜索表单区域 */}
      <div className="search-section">
        <TableSearchForm
          form={filterForm}
          initialValues={{ status: 'all' }}
          onFinish={async (values) => {
            const newFilterParams = { ...values };
            if (newFilterParams.status === 'all') {
              delete newFilterParams.status;
            }
            setFilterParams(newFilterParams);
            actionRef.current?.reload();
          }}
          onKeywordChange={handleFilterChange}
          config={{
            showKeyword: true,
            keywordPlaceholder: '搜索分类编码或名称',
            showStatus: true,
            statusOptions: [
              { label: '全部', value: 'all' },
              { label: '启用', value: 1 },
              { label: '禁用', value: 0 },
            ],
            showDateRange: false,
          }}
        />
      </div>

      {/* 数据表格 */}
      <ProTableV2
        actionRef={actionRef}
        headerTitle="设备分类列表"
        columns={columns}
        request={fetchCategories}
        rowKey="id"
        search={false}
        defaultSort={{
          sort: 'asc',
        }}
        toolbar={{
          actions: [
            <Button 
              key="add" 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={handleCreate}
            >
              新增分类
            </Button>,
          ],
        }}
        params={filterParams}
      />

      {/* 新增/编辑分类弹窗 */}
      <Modal
        title={editingCategory ? '编辑分类' : '新增分类'}
        open={modalVisible}
        onCancel={handleCancel}
        footer={null}
        width={600}
        className="category-form-modal"
        centered
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="code"
            label="分类编码"
            rules={[
              { required: true, message: '请输入分类编码' },
              { pattern: /^[A-Z_][A-Z0-9_]*$/, message: '编码只能包含大写字母、数字和下划线，且以字母或下划线开头' }
            ]}
          >
            <Input placeholder="请输入分类编码，如：DJI_DRONE" />
          </Form.Item>
          <Form.Item
            name="name"
            label="分类名称"
            rules={[{ required: true, message: '请输入分类名称' }]}
          >
            <Input placeholder="请输入分类名称" />
          </Form.Item>
          <Form.Item
            name="parentId"
            label="父分类"
            rules={[{ required: true, message: '请选择父分类' }]}
          >
            <TreeSelect
              placeholder="请选择父分类（根分类表示顶级分类）"
              allowClear
              treeData={[
                { title: '根分类', value: 0, key: 0 },
                ...categoryOptions
                  .filter(opt => !editingCategory || opt.value !== editingCategory.id) // 编辑时过滤掉自己
                  .map(opt => ({
                    title: opt.label,
                    value: opt.value,
                    key: opt.value,
                  }))
              ]}
              treeDefaultExpandAll
              showSearch
              treeNodeFilterProp="title"
            />
          </Form.Item>
          <Form.Item
            name="sort"
            label="排序"
            rules={[{ required: true, message: '请输入排序值' }]}
          >
            <InputNumber min={0} placeholder="0" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <TextArea rows={4} placeholder="请输入分类描述" />
          </Form.Item>
          <Form.Item
            name="status"
            label="状态"
            rules={[{ required: true, message: '请选择状态' }]}
          >
            <Select placeholder="请选择状态">
              <Select.Option value={1}>启用</Select.Option>
              <Select.Option value={0}>禁用</Select.Option>
            </Select>
          </Form.Item>
        </Form>
        <div className="modal-footer">
          <Button onClick={handleCancel}>
            取消
          </Button>
          <Button 
            type="primary" 
            onClick={handleSubmit}
            loading={submitLoading}
          >
            {editingCategory ? '更新' : '创建'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

