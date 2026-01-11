import { useState, useRef, useCallback, useEffect } from 'react';
import { Card, Statistic, Button, Space, Tag, Modal, Form, message, Input, Select } from 'antd';
import { 
  ToolOutlined,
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
import './EquipmentList.css';

export default function EquipmentList() {
  const actionRef = useRef();
  const [stats, setStats] = useState({
    total: 0,
    available: 0,
    rented: 0,
    maintenance: 0,
  });
  const [form] = Form.useForm();
  const [filterForm] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [filterParams, setFilterParams] = useState({});
  const [categories, setCategories] = useState([]);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const { statsVisible, setStatsVisible, setShowStatsToggle } = usePageToolbar();
  const debounceTimerRef = useRef(null);

  // 组件挂载时显示统计切换按钮
  useEffect(() => {
    setShowStatsToggle(true);
    return () => {
      setShowStatsToggle(false);
    };
  }, [setShowStatsToggle]);

  // 加载分类
  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const res = await request.get('/equipment-categories/all');
      if (res.code === 200 && res.data) {
        setCategories(res.data || []);
      }
    } catch (error) {
      console.error('加载分类失败:', error);
      setCategories([]);
    }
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

  // 组件挂载时触发一次数据加载
  useEffect(() => {
    // 确保ProTable在挂载时自动加载数据
    if (actionRef.current) {
      actionRef.current.reload();
    }
  }, []);

  // 请求函数 - 适配 ProTableV2
  const fetchEquipments = async (params) => {
    try {
      const requestParams = { ...params };
      
      // 处理日期范围参数
      if (params.dateRange) {
        requestParams.startTime = params.startTime;
        requestParams.endTime = params.endTime;
        delete requestParams.dateRange;
      }
      
      // 处理分页参数
      if (params.current) {
        requestParams.page = params.current;
        delete requestParams.current;
      }
      if (params.pageSize) {
        requestParams.pageSize = params.pageSize;
      }
      
      const res = await request.get('/equipments/page', { params: requestParams });
      if (res.code === 200 && res.data) {
        const list = res.data.list || [];
        const total = res.data.total || 0;
        
        // 计算统计数据（基于当前页数据，实际应该从后端获取）
        const available = list.filter(item => item.currentStatus === 'AVAILABLE').length;
        const rented = list.filter(item => item.currentStatus === 'RENTED').length;
        const maintenance = list.filter(item => item.currentStatus === 'MAINTENANCE').length;
        
        setStats({
          total: total,
          available: available,
          rented: rented,
          maintenance: maintenance,
        });
        
        return {
          code: 200,
          data: { list, total }
        };
      }
      return res;
    } catch (error) {
      console.error('fetchEquipments error:', error);
      message.error('加载设备列表失败');
      return {
        code: 500,
        data: { list: [], total: 0 }
      };
    }
  };

  const handleRefresh = () => {
    actionRef.current?.reload();
  };

  const handleCreate = () => {
    setEditingEquipment(null);
    form.resetFields();
    form.setFieldsValue({
      status: 1,
      currentStatus: 'AVAILABLE',
    });
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingEquipment(record);
    form.setFieldsValue({
      ...record,
      images: record.images || [],
    });
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除该设备吗？此操作不可恢复。',
      okText: '确认删除',
      cancelText: '取消',
      okType: 'danger',
      onOk: async () => {
        try {
          const res = await request.delete(`/equipments/${id}`);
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
      
      if (editingEquipment) {
        const res = await request.put(`/equipments/${editingEquipment.id}`, values);
        if (res.code === 200) {
          message.success('设备更新成功');
          setModalVisible(false);
          form.resetFields();
          setEditingEquipment(null);
          handleRefresh();
        } else {
          message.error(res.message || '更新失败');
        }
      } else {
        const res = await request.post('/equipments', values);
        if (res.code === 200) {
          message.success('设备创建成功');
          setModalVisible(false);
          form.resetFields();
          setEditingEquipment(null);
          handleRefresh();
        } else {
          message.error(res.message || '创建失败');
        }
      }
    } catch (error) {
      if (error.errorFields) {
        return;
      }
      message.error(error.message || (editingEquipment ? '更新失败' : '创建失败'));
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleCancel = () => {
    setModalVisible(false);
    form.resetFields();
    setEditingEquipment(null);
  };

  // 修改设备状态
  const handleChangeStatus = async (record, newStatus) => {
    const statusMap = {
      'AVAILABLE': '可用',
      'RENTED': '租赁中',
      'MAINTENANCE': '维修中',
      'DISABLED': '已禁用',
    };
    const statusText = statusMap[newStatus] || newStatus;
    
    Modal.confirm({
      title: `确认修改状态`,
      content: `确定要将设备 "${record.name}" 的状态修改为"${statusText}"吗？`,
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        try {
          const res = await request.put(`/equipments/${record.id}/status`, null, {
            params: { status: newStatus }
          });
          if (res.code === 200) {
            message.success('状态修改成功');
            handleRefresh();
          } else {
            message.error(res.message || '状态修改失败');
          }
        } catch (error) {
          message.error(error.message || '状态修改失败');
        }
      }
    });
  };

  // 批量操作 - 批量删除
  const handleBatchDelete = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先选择要删除的设备');
      return;
    }
    
    Modal.confirm({
      title: '确认批量删除',
      content: `确定要删除选中的 ${selectedRowKeys.length} 个设备吗？此操作不可恢复。`,
      okText: '确认删除',
      cancelText: '取消',
      okType: 'danger',
      onOk: async () => {
        try {
          // TODO: 实现批量删除接口
          message.info('批量删除功能开发中');
          setSelectedRowKeys([]);
        } catch (error) {
          message.error(error.message || '批量删除失败');
        }
      }
    });
  };

  // 行选择配置
  const rowSelection = {
    selectedRowKeys,
    onChange: (keys) => {
      setSelectedRowKeys(keys);
    },
  };

  const getStatusTag = (status) => {
    const statusMap = {
      AVAILABLE: { color: 'success', text: '可用' },
      RENTED: { color: 'processing', text: '租赁中' },
      MAINTENANCE: { color: 'warning', text: '维修中' },
      DISABLED: { color: 'error', text: '已禁用' },
    };
    const config = statusMap[status] || { color: 'default', text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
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
      title: '设备名称',
      dataIndex: 'name',
      key: 'name',
      ellipsis: true,
      sorter: true,
    },
    {
      title: '型号',
      dataIndex: 'model',
      key: 'model',
      ellipsis: true,
      hideInSearch: true,
      render: (text) => text || '-',
    },
    {
      title: '序列号',
      dataIndex: 'serialNumber',
      key: 'serialNumber',
      ellipsis: true,
      hideInSearch: true,
      render: (text) => text || '-',
    },
    {
      title: '分类',
      dataIndex: 'categoryName',
      key: 'categoryName',
      ellipsis: true,
      hideInSearch: true,
      render: (text) => text || '-',
    },
    {
      title: '品牌',
      dataIndex: 'brand',
      key: 'brand',
      ellipsis: true,
      hideInSearch: true,
      render: (text) => text || '-',
    },
    {
      title: '日租金',
      dataIndex: 'dailyRate',
      key: 'dailyRate',
      width: 100,
      hideInSearch: true,
      render: (value) => value ? `¥${value}` : '-',
      sorter: true,
    },
    {
      title: '状态',
      dataIndex: 'currentStatus',
      key: 'currentStatus',
      valueType: 'select',
      valueEnum: {
        AVAILABLE: { text: '可用', status: 'Success' },
        RENTED: { text: '租赁中', status: 'Processing' },
        MAINTENANCE: { text: '维修中', status: 'Warning' },
        DISABLED: { text: '已禁用', status: 'Error' },
      },
      render: (_, record) => getStatusTag(record.currentStatus),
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
      width: 200,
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
          {record.currentStatus === 'AVAILABLE' && (
            <Button 
              type="text" 
              icon={<PoweroffOutlined />}
              size="small"
              title="禁用"
              danger
              onClick={() => handleChangeStatus(record, 'DISABLED')}
            />
          )}
          {record.currentStatus === 'DISABLED' && (
            <Button 
              type="text" 
              icon={<CheckCircleOutlined />}
              size="small"
              title="启用"
              onClick={() => handleChangeStatus(record, 'AVAILABLE')}
            />
          )}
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
    <div className="equipment-list-page">
      {/* 统计卡片 */}
      {statsVisible && (
        <div className="stats-grid">
          <Card className="stat-card">
            <Statistic
              title="设备总数"
              value={stats.total}
              prefix={<ToolOutlined style={{ color: '#3f8cff' }} />}
              styles={{ content: { color: '#0a1629' } }}
            />
          </Card>
          <Card className="stat-card">
            <Statistic
              title="可用设备"
              value={stats.available}
              prefix={<CheckCircleOutlined style={{ color: '#22c55e' }} />}
              styles={{ content: { color: '#0a1629' } }}
            />
          </Card>
          <Card className="stat-card">
            <Statistic
              title="租赁中"
              value={stats.rented}
              prefix={<StopOutlined style={{ color: '#3b82f6' }} />}
              styles={{ content: { color: '#0a1629' } }}
            />
          </Card>
          <Card className="stat-card">
            <Statistic
              title="维修中"
              value={stats.maintenance}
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
          initialValues={{ currentStatus: 'all' }}
          onFinish={async (values) => {
            const newFilterParams = { ...values };
            if (newFilterParams.currentStatus === 'all') {
              delete newFilterParams.currentStatus;
            }
            setFilterParams(newFilterParams);
            actionRef.current?.reload();
          }}
          onKeywordChange={handleFilterChange}
          config={{
            showKeyword: true,
            keywordPlaceholder: '搜索设备名称、型号或序列号',
            showStatus: true,
            statusOptions: [
              { label: '全部', value: 'all' },
              { label: '可用', value: 'AVAILABLE' },
              { label: '租赁中', value: 'RENTED' },
              { label: '维修中', value: 'MAINTENANCE' },
              { label: '已禁用', value: 'DISABLED' },
            ],
            statusName: 'currentStatus',
            showDateRange: true,
            dateRangePlaceholder: ['创建开始时间', '创建结束时间'],
            dateRangeStartName: 'startTime',
            dateRangeEndName: 'endTime',
          }}
        />
      </div>

      {/* 批量操作区域 */}
      {selectedRowKeys.length > 0 && (
        <div className="batch-actions-section">
          <div className="batch-actions-info">
            <span className="selected-count">已选择 {selectedRowKeys.length} 项</span>
          </div>
          <div className="batch-actions-buttons">
            <Space>
              <Button
                danger
                icon={<DeleteOutlined />}
                onClick={handleBatchDelete}
              >
                批量删除
              </Button>
              <Button
                type="text"
                onClick={() => setSelectedRowKeys([])}
              >
                取消选择
              </Button>
            </Space>
          </div>
        </div>
      )}

      {/* 数据表格 */}
      <ProTableV2
        actionRef={actionRef}
        headerTitle="设备列表"
        columns={columns}
        request={fetchEquipments}
        rowKey="id"
        search={false}
        defaultSort={{
          createTime: 'desc',
        }}
        rowSelection={rowSelection}
        toolbar={{
          actions: [
            <Button 
              key="add" 
              type="primary" 
              icon={<PlusOutlined />} 
              onClick={handleCreate}
            >
              新增设备
            </Button>,
          ],
        }}
        params={filterParams}
      />

      {/* 新增/编辑设备弹窗 */}
      <Modal
        title={editingEquipment ? '编辑设备' : '新增设备'}
        open={modalVisible}
        onCancel={handleCancel}
        footer={null}
        width={800}
        className="equipment-form-modal"
        centered
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="categoryId"
            label="分类"
            rules={[{ required: true, message: '请选择分类' }]}
          >
            <Select placeholder="请选择分类" allowClear>
              {categories.map(cat => (
                <Select.Option key={cat.id} value={cat.id}>{cat.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="name"
            label="设备名称"
            rules={[{ required: true, message: '请输入设备名称' }]}
          >
            <Input placeholder="请输入设备名称" />
          </Form.Item>
          <Form.Item name="model" label="型号">
            <Input placeholder="请输入型号" />
          </Form.Item>
          <Form.Item name="serialNumber" label="序列号">
            <Input placeholder="请输入序列号" />
          </Form.Item>
          <Form.Item name="brand" label="品牌">
            <Input placeholder="请输入品牌" />
          </Form.Item>
          <Form.Item
            name="dailyRate"
            label="日租金"
            rules={[{ required: true, message: '请输入日租金' }]}
          >
            <Input type="number" placeholder="请输入日租金" addonBefore="¥" min={0} step={0.01} />
          </Form.Item>
          <Form.Item name="location" label="存放位置">
            <Input placeholder="请输入存放位置" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={4} placeholder="请输入设备描述" />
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
            {editingEquipment ? '更新' : '创建'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
