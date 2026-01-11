import { useState, useRef, useCallback, useEffect } from 'react';
import { Card, Statistic, Button, Space, Tag, Modal, Form, message, Input, Select, InputNumber } from 'antd';
import { 
  UserOutlined, 
  CheckCircleOutlined, 
  StopOutlined, 
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  PoweroffOutlined,
  SearchOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import request from '../api/index.js';
import ProTableV2 from '../components/ProTableV2.jsx';
import { usePageToolbar } from '../components/AppLayout.jsx';
import '../components/TableSearchForm.css';
import './CustomerList.css';

const { TextArea } = Input;

export default function CustomerList() {
  const actionRef = useRef();
  const [stats, setStats] = useState({
    total: 0,
    individual: 0,
    company: 0,
    enabled: 0,
  });
  const [form] = Form.useForm();
  const [filterForm] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [filterParams, setFilterParams] = useState({ status: 'all' });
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
  const fetchCustomers = async (params) => {
    try {
      const requestParams = { ...params };
      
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
      
      const res = await request.get('/customers/page', { params: requestParams });
      if (res.code === 200 && res.data) {
        const list = res.data.list || [];
        const total = res.data.total || 0;
        
        // 计算统计数据（基于当前页数据，实际应该从后端获取）
        // 注意：这里只是当前页的统计，不是全量统计
        const individual = list.filter(item => item.type === 'INDIVIDUAL').length;
        const company = list.filter(item => item.type === 'COMPANY').length;
        const enabled = list.filter(item => item.status === 1).length;
        
        // 只在首次加载或筛选条件为空时更新统计（避免筛选时统计不准确）
        if (!requestParams.keyword && !requestParams.type && !requestParams.creditLevel && (!requestParams.status || requestParams.status === 'all')) {
          setStats({
            total: total,
            individual: individual,
            company: company,
            enabled: enabled,
          });
        }
        
        return {
          code: 200,
          data: { list, total }
        };
      }
      return res;
    } catch (error) {
      console.error('fetchCustomers error:', error);
      message.error('加载客户列表失败');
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
    setEditingCustomer(null);
    form.resetFields();
    form.setFieldsValue({
      type: 'INDIVIDUAL',
      status: 1,
      creditLevel: 'NORMAL',
      deposit: 0,
    });
    setModalVisible(true);
  };

  const handleEdit = (record) => {
    setEditingCustomer(record);
    form.setFieldsValue({
      ...record,
    });
    setModalVisible(true);
  };

  const handleDelete = async (id) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除该客户吗？此操作不可恢复。',
      okText: '确认删除',
      cancelText: '取消',
      okType: 'danger',
      onOk: async () => {
        try {
          const res = await request.delete(`/customers/${id}`);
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
      
      if (editingCustomer) {
        const res = await request.put(`/customers/${editingCustomer.id}`, values);
        if (res.code === 200) {
          message.success('客户更新成功');
          setModalVisible(false);
          form.resetFields();
          setEditingCustomer(null);
          handleRefresh();
        } else {
          message.error(res.message || '更新失败');
        }
      } else {
        const res = await request.post('/customers', values);
        if (res.code === 200) {
          message.success('客户创建成功');
          setModalVisible(false);
          form.resetFields();
          setEditingCustomer(null);
          handleRefresh();
        } else {
          message.error(res.message || '创建失败');
        }
      }
    } catch (error) {
      if (error.errorFields) {
        return;
      }
      message.error(error.message || (editingCustomer ? '更新失败' : '创建失败'));
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleCancel = () => {
    setModalVisible(false);
    form.resetFields();
    setEditingCustomer(null);
  };

  // 修改客户状态
  const handleChangeStatus = async (record) => {
    const newStatus = record.status === 1 ? 0 : 1;
    const statusText = newStatus === 1 ? '启用' : '禁用';
    
    Modal.confirm({
      title: `确认${statusText}客户`,
      content: `确定要${statusText}客户 "${record.name}" 吗？`,
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        try {
          // 通过更新接口修改状态
          const res = await request.put(`/customers/${record.id}`, {
            ...record,
            status: newStatus
          });
          if (res.code === 200) {
            message.success(`客户已${statusText}`);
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

  // 批量操作 - 批量删除
  const handleBatchDelete = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请先选择要删除的客户');
      return;
    }
    
    Modal.confirm({
      title: '确认批量删除',
      content: `确定要删除选中的 ${selectedRowKeys.length} 个客户吗？此操作不可恢复。`,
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

  const getTypeTag = (type) => {
    const typeMap = {
      INDIVIDUAL: { color: 'blue', text: '个人' },
      COMPANY: { color: 'green', text: '企业' },
    };
    const config = typeMap[type] || { color: 'default', text: type };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const getCreditLevelTag = (level) => {
    const levelMap = {
      EXCELLENT: { color: 'success', text: '优秀' },
      GOOD: { color: 'processing', text: '良好' },
      NORMAL: { color: 'default', text: '一般' },
      POOR: { color: 'error', text: '较差' },
    };
    const config = levelMap[level] || { color: 'default', text: level };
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
      title: '客户名称',
      dataIndex: 'name',
      key: 'name',
      width: 150,
      ellipsis: true,
      sorter: true,
    },
    {
      title: '客户类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      valueType: 'select',
      valueEnum: {
        INDIVIDUAL: { text: '个人' },
        COMPANY: { text: '企业' },
      },
      render: (_, record) => getTypeTag(record.type),
      sorter: true,
    },
    {
      title: '手机号',
      dataIndex: 'phone',
      key: 'phone',
      width: 120,
      ellipsis: true,
      sorter: true,
    },
    {
      title: '身份证号',
      dataIndex: 'idCard',
      key: 'idCard',
      width: 150,
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '公司名称',
      dataIndex: 'companyName',
      key: 'companyName',
      width: 200,
      hideInSearch: true,
      ellipsis: true,
    },
    {
      title: '信用等级',
      dataIndex: 'creditLevel',
      key: 'creditLevel',
      width: 100,
      valueType: 'select',
      valueEnum: {
        EXCELLENT: { text: '优秀' },
        GOOD: { text: '良好' },
        NORMAL: { text: '一般' },
        POOR: { text: '较差' },
      },
      render: (_, record) => getCreditLevelTag(record.creditLevel),
      sorter: true,
    },
    {
      title: '押金余额',
      dataIndex: 'deposit',
      key: 'deposit',
      width: 120,
      hideInSearch: true,
      render: (value) => value ? `¥${Number(value).toFixed(2)}` : '¥0.00',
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
    <div className="customer-list-page">
      {/* 统计卡片 */}
      {statsVisible && (
        <div className="stats-grid">
          <Card className="stat-card">
            <Statistic
              title="客户总数"
              value={stats.total}
              prefix={<UserOutlined style={{ color: '#3f8cff' }} />}
              styles={{ content: { color: '#0a1629' } }}
            />
          </Card>
          <Card className="stat-card">
            <Statistic
              title="个人客户"
              value={stats.individual}
              prefix={<UserOutlined style={{ color: '#22c55e' }} />}
              styles={{ content: { color: '#0a1629' } }}
            />
          </Card>
          <Card className="stat-card">
            <Statistic
              title="企业客户"
              value={stats.company}
              prefix={<UserOutlined style={{ color: '#fb923c' }} />}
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
        </div>
      )}

      {/* 搜索表单区域 */}
      <div className="search-section">
        <div className="table-search-form">
          <Form 
            form={filterForm} 
            layout="inline" 
            className="search-form"
            onFinish={async (values) => {
              const newFilterParams = { ...values };
              if (newFilterParams.status === 'all') {
                delete newFilterParams.status;
              }
              setFilterParams(newFilterParams);
              actionRef.current?.reload();
            }}
          >
            <div className="search-form-content">
              <Form.Item name="keyword" className="search-form-item search-form-keyword">
                <Input
                  placeholder="搜索客户名称或手机号"
                  allowClear
                  prefix={<SearchOutlined />}
                  onChange={handleFilterChange}
                  onPressEnter={() => filterForm.submit()}
                  className="search-input"
                />
              </Form.Item>
              <Form.Item name="type" className="search-form-item search-form-status">
                <Select
                  placeholder="客户类型"
                  allowClear
                  onChange={() => filterForm.submit()}
                  className="search-select"
                >
                  <Select.Option value="INDIVIDUAL">个人</Select.Option>
                  <Select.Option value="COMPANY">企业</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item name="creditLevel" className="search-form-item search-form-status">
                <Select
                  placeholder="信用等级"
                  allowClear
                  onChange={() => filterForm.submit()}
                  className="search-select"
                >
                  <Select.Option value="EXCELLENT">优秀</Select.Option>
                  <Select.Option value="GOOD">良好</Select.Option>
                  <Select.Option value="NORMAL">一般</Select.Option>
                  <Select.Option value="POOR">较差</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item name="status" className="search-form-item search-form-status">
                <Select
                  placeholder="状态"
                  allowClear
                  onChange={() => filterForm.submit()}
                  className="search-select"
                >
                  <Select.Option value="all">全部</Select.Option>
                  <Select.Option value={1}>启用</Select.Option>
                  <Select.Option value={0}>禁用</Select.Option>
                </Select>
              </Form.Item>
            </div>
            <div className="search-form-actions">
              <Button
                type="default"
                icon={<ReloadOutlined />}
                onClick={() => {
                  filterForm.resetFields();
                  filterForm.setFieldsValue({ status: 'all' });
                  setTimeout(() => filterForm.submit(), 100);
                }}
                className="search-reset-btn"
              >
                重置
              </Button>
            </div>
          </Form>
        </div>
      </div>

      {/* 批量操作区域 */}
      {selectedRowKeys.length > 0 && (
        <div className="batch-actions-section">
          <div className="batch-actions-info">
            <span className="selected-count">已选择 {selectedRowKeys.length} 项</span>
          </div>
          <div className="batch-actions-buttons">
            <Button 
              danger
              icon={<DeleteOutlined />}
              onClick={handleBatchDelete}
            >
              批量删除
            </Button>
            <Button onClick={() => setSelectedRowKeys([])}>
              取消选择
            </Button>
          </div>
        </div>
      )}

      {/* 数据表格 */}
      <ProTableV2
        actionRef={actionRef}
        headerTitle="客户列表"
        columns={columns}
        request={fetchCustomers}
        rowKey="id"
        search={false}
        rowSelection={rowSelection}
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
              新增客户
            </Button>,
          ],
        }}
        params={filterParams}
      />

      {/* 新增/编辑客户弹窗 */}
      <Modal
        title={editingCustomer ? '编辑客户' : '新增客户'}
        open={modalVisible}
        onCancel={handleCancel}
        footer={null}
        width={700}
        className="customer-form-modal"
        centered
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="客户名称"
            rules={[{ required: true, message: '请输入客户名称' }]}
          >
            <Input placeholder="请输入客户名称" />
          </Form.Item>
          
          <Form.Item
            name="type"
            label="客户类型"
            rules={[{ required: true, message: '请选择客户类型' }]}
          >
            <Select placeholder="请选择客户类型" onChange={(value) => {
              // 切换类型时清空相关字段
              if (value === 'INDIVIDUAL') {
                form.setFieldsValue({ companyName: undefined, companyCode: undefined });
              } else {
                form.setFieldsValue({ idCard: undefined });
              }
            }}>
              <Select.Option value="INDIVIDUAL">个人</Select.Option>
              <Select.Option value="COMPANY">企业</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) => prevValues.type !== currentValues.type}
          >
            {({ getFieldValue }) => {
              const type = getFieldValue('type');
              if (type === 'INDIVIDUAL') {
                return (
                  <Form.Item
                    name="idCard"
                    label="身份证号"
                    rules={[
                      { pattern: /^[1-9]\d{5}(18|19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dXx]$/, message: '请输入正确的身份证号' }
                    ]}
                  >
                    <Input placeholder="请输入身份证号" />
                  </Form.Item>
                );
              }
              return null;
            }}
          </Form.Item>

          <Form.Item
            noStyle
            shouldUpdate={(prevValues, currentValues) => prevValues.type !== currentValues.type}
          >
            {({ getFieldValue }) => {
              const type = getFieldValue('type');
              if (type === 'COMPANY') {
                return (
                  <>
                    <Form.Item
                      name="companyName"
                      label="公司名称"
                      rules={[{ required: true, message: '请输入公司名称' }]}
                    >
                      <Input placeholder="请输入公司名称" />
                    </Form.Item>
                    <Form.Item
                      name="companyCode"
                      label="统一社会信用代码"
                      rules={[
                        { pattern: /^[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}$/, message: '请输入正确的统一社会信用代码' }
                      ]}
                    >
                      <Input placeholder="请输入统一社会信用代码" />
                    </Form.Item>
                  </>
                );
              }
              return null;
            }}
          </Form.Item>

          <Form.Item
            name="phone"
            label="手机号"
            rules={[
              { required: true, message: '请输入手机号' },
              { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号' }
            ]}
          >
            <Input placeholder="请输入手机号" />
          </Form.Item>

          <Form.Item
            name="email"
            label="邮箱"
            rules={[
              { type: 'email', message: '请输入正确的邮箱地址' }
            ]}
          >
            <Input placeholder="请输入邮箱" />
          </Form.Item>

          <Form.Item name="address" label="地址">
            <Input placeholder="请输入地址" />
          </Form.Item>

          <Form.Item
            name="creditLevel"
            label="信用等级"
            rules={[{ required: true, message: '请选择信用等级' }]}
          >
            <Select placeholder="请选择信用等级">
              <Select.Option value="EXCELLENT">优秀</Select.Option>
              <Select.Option value="GOOD">良好</Select.Option>
              <Select.Option value="NORMAL">一般</Select.Option>
              <Select.Option value="POOR">较差</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="deposit"
            label="押金余额"
            rules={[{ required: true, message: '请输入押金余额' }]}
          >
            <InputNumber 
              min={0} 
              precision={2}
              placeholder="0.00" 
              style={{ width: '100%' }}
              formatter={value => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={value => value.replace(/¥\s?|(,*)/g, '')}
            />
          </Form.Item>

          <Form.Item name="remark" label="备注">
            <TextArea rows={4} placeholder="请输入备注" />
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
            {editingCustomer ? '更新' : '创建'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}

