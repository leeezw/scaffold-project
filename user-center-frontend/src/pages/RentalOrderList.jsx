import { useState, useRef, useCallback, useEffect } from 'react';
import { Card, Statistic, Button, Space, Tag, Modal, Form, message, Input, DatePicker, InputNumber } from 'antd';
import { 
  ShoppingOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  PlusOutlined,
  RollbackOutlined,
  CloseCircleOutlined,
  DollarOutlined,
} from '@ant-design/icons';
import request from '../api/index.js';
import TableSearchForm from '../components/TableSearchForm.jsx';
import ProTableV2 from '../components/ProTableV2.jsx';
import { usePageToolbar } from '../components/AppLayout.jsx';
import dayjs from 'dayjs';
import './RentalOrderList.css';

const { RangePicker } = DatePicker;

export default function RentalOrderList() {
  const actionRef = useRef();
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    renting: 0,
    returned: 0,
  });
  const [form] = Form.useForm();
  const [filterForm] = Form.useForm();
  const [returnForm] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [returnModalVisible, setReturnModalVisible] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [filterParams, setFilterParams] = useState({ orderStatus: 'all' });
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
  const fetchOrders = async (params) => {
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
      
      const res = await request.get('/rental-orders/page', { params: requestParams });
      if (res.code === 200 && res.data) {
        const list = res.data.list || [];
        const total = res.data.total || 0;
        
        // 计算统计数据（基于当前页数据，实际应该从后端获取）
        const pending = list.filter(item => item.orderStatus === 'PENDING').length;
        const renting = list.filter(item => item.orderStatus === 'RENTING').length;
        const returned = list.filter(item => item.orderStatus === 'RETURNED').length;
        
        setStats({
          total: total,
          pending: pending,
          renting: renting,
          returned: returned,
        });
        
        return {
          code: 200,
          data: { list, total }
        };
      }
      return res;
    } catch (error) {
      console.error('fetchOrders error:', error);
      message.error('加载订单列表失败');
      return {
        code: 500,
        data: { list: [], total: 0 }
      };
    }
  };

  const handleRefresh = () => {
    actionRef.current?.reload();
  };

  const handleConfirm = async (id) => {
    Modal.confirm({
      title: '确认订单',
      content: '确定要确认该订单吗？确认后设备状态将变为租赁中。',
      okText: '确认',
      cancelText: '取消',
      onOk: async () => {
        try {
          const res = await request.put(`/rental-orders/${id}/confirm`);
          if (res.code === 200) {
            message.success('订单确认成功');
            handleRefresh();
          } else {
            message.error(res.message || '确认失败');
          }
        } catch (error) {
          message.error(error.message || '确认失败');
        }
      },
    });
  };

  const handleReturn = (record) => {
    setCurrentOrder(record);
    returnForm.setFieldsValue({
      actualReturnDate: dayjs(),
      damageFee: 0,
      remark: '',
    });
    setReturnModalVisible(true);
  };

  const handleReturnSubmit = async () => {
    try {
      const values = await returnForm.validateFields();
      setSubmitLoading(true);
      
      const res = await request.put(`/rental-orders/${currentOrder.id}/return`, null, {
        params: {
          actualReturnDate: values.actualReturnDate.format('YYYY-MM-DD'),
          damageFee: values.damageFee || 0,
          remark: values.remark || '',
        },
      });
      
      if (res.code === 200) {
        message.success('归还成功');
        setReturnModalVisible(false);
        returnForm.resetFields();
        setCurrentOrder(null);
        handleRefresh();
      } else {
        message.error(res.message || '归还失败');
      }
    } catch (error) {
      if (error.errorFields) {
        return;
      }
      message.error(error.message || '归还失败');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleReturnCancel = () => {
    setReturnModalVisible(false);
    returnForm.resetFields();
    setCurrentOrder(null);
  };

  const handleCancel = async (id) => {
    Modal.confirm({
      title: '取消订单',
      content: '确定要取消该订单吗？',
      okText: '确认取消',
      cancelText: '取消',
      okType: 'danger',
      onOk: async () => {
        try {
          const res = await request.put(`/rental-orders/${id}/cancel`, null, {
            params: { reason: '用户取消' },
          });
          if (res.code === 200) {
            message.success('订单已取消');
            handleRefresh();
          } else {
            message.error(res.message || '取消失败');
          }
        } catch (error) {
          message.error(error.message || '取消失败');
        }
      },
    });
  };

  const getStatusTag = (status) => {
    const statusMap = {
      PENDING: { color: 'warning', text: '待确认' },
      CONFIRMED: { color: 'processing', text: '已确认' },
      RENTING: { color: 'success', text: '租赁中' },
      RETURNED: { color: 'default', text: '已归还' },
      CANCELLED: { color: 'error', text: '已取消' },
    };
    const config = statusMap[status] || { color: 'default', text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const columns = [
    {
      title: '订单号',
      dataIndex: 'orderNo',
      key: 'orderNo',
      width: 180,
      ellipsis: true,
      sorter: true,
    },
    {
      title: '客户',
      dataIndex: 'customerName',
      key: 'customerName',
      width: 120,
      ellipsis: true,
      hideInSearch: true,
      render: (text) => text || '-',
    },
    {
      title: '客户电话',
      dataIndex: 'customerPhone',
      key: 'customerPhone',
      width: 120,
      hideInSearch: true,
      render: (text) => text || '-',
    },
    {
      title: '开始日期',
      dataIndex: 'startDate',
      key: 'startDate',
      width: 120,
      valueType: 'date',
      hideInSearch: true,
      render: (date) => date || '-',
      sorter: true,
    },
    {
      title: '结束日期',
      dataIndex: 'endDate',
      key: 'endDate',
      width: 120,
      valueType: 'date',
      hideInSearch: true,
      render: (date) => date || '-',
      sorter: true,
    },
    {
      title: '总金额',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 100,
      hideInSearch: true,
      render: (value) => value ? `¥${value}` : '-',
      sorter: true,
    },
    {
      title: '状态',
      dataIndex: 'orderStatus',
      key: 'orderStatus',
      width: 100,
      valueType: 'select',
      valueEnum: {
        PENDING: { text: '待确认', status: 'Warning' },
        CONFIRMED: { text: '已确认', status: 'Processing' },
        RENTING: { text: '租赁中', status: 'Success' },
        RETURNED: { text: '已归还', status: 'Default' },
        CANCELLED: { text: '已取消', status: 'Error' },
      },
      render: (_, record) => getStatusTag(record.orderStatus),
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
      render: (_, record) => {
        const actions = [];
        
        if (record.orderStatus === 'PENDING') {
          actions.push(
            <Button
              key="confirm"
              type="text"
              size="small"
              icon={<CheckCircleOutlined />}
              title="确认"
              onClick={() => handleConfirm(record.id)}
            >
              确认
            </Button>
          );
        }
        
        if (record.orderStatus === 'RENTING') {
          actions.push(
            <Button
              key="return"
              type="text"
              size="small"
              icon={<RollbackOutlined />}
              title="归还"
              onClick={() => handleReturn(record)}
            >
              归还
            </Button>
          );
        }
        
        if (['PENDING', 'CONFIRMED', 'RENTING'].includes(record.orderStatus)) {
          actions.push(
            <Button
              key="cancel"
              type="text"
              size="small"
              danger
              icon={<CloseCircleOutlined />}
              title="取消"
              onClick={() => handleCancel(record.id)}
            >
              取消
            </Button>
          );
        }
        
        return <Space size={4} wrap>{actions}</Space>;
      },
    },
  ];

  return (
    <div className="rental-order-list-page">
      {/* 统计卡片 */}
      {statsVisible && (
        <div className="stats-grid">
          <Card className="stat-card">
            <Statistic
              title="订单总数"
              value={stats.total}
              prefix={<ShoppingOutlined style={{ color: '#3f8cff' }} />}
              styles={{ content: { color: '#0a1629' } }}
            />
          </Card>
          <Card className="stat-card">
            <Statistic
              title="待确认"
              value={stats.pending}
              prefix={<ClockCircleOutlined style={{ color: '#fb923c' }} />}
              styles={{ content: { color: '#0a1629' } }}
            />
          </Card>
          <Card className="stat-card">
            <Statistic
              title="租赁中"
              value={stats.renting}
              prefix={<CheckCircleOutlined style={{ color: '#22c55e' }} />}
              styles={{ content: { color: '#0a1629' } }}
            />
          </Card>
          <Card className="stat-card">
            <Statistic
              title="已归还"
              value={stats.returned}
              prefix={<DollarOutlined style={{ color: '#a855f7' }} />}
              styles={{ content: { color: '#0a1629' } }}
            />
          </Card>
        </div>
      )}

      {/* 搜索表单区域 */}
      <div className="search-section">
        <TableSearchForm
          form={filterForm}
          initialValues={{ orderStatus: 'all' }}
          onFinish={async (values) => {
            const newFilterParams = { ...values };
            if (newFilterParams.orderStatus === 'all') {
              delete newFilterParams.orderStatus;
            }
            setFilterParams(newFilterParams);
            actionRef.current?.reload();
          }}
          onKeywordChange={handleFilterChange}
          config={{
            showKeyword: true,
            keywordPlaceholder: '搜索订单号、客户名称或电话',
            showStatus: true,
            statusOptions: [
              { label: '全部', value: 'all' },
              { label: '待确认', value: 'PENDING' },
              { label: '已确认', value: 'CONFIRMED' },
              { label: '租赁中', value: 'RENTING' },
              { label: '已归还', value: 'RETURNED' },
              { label: '已取消', value: 'CANCELLED' },
            ],
            statusName: 'orderStatus',
            showDateRange: true,
            dateRangePlaceholder: ['创建开始时间', '创建结束时间'],
            dateRangeStartName: 'startTime',
            dateRangeEndName: 'endTime',
          }}
        />
      </div>

      {/* 数据表格 */}
      <ProTableV2
        actionRef={actionRef}
        headerTitle="租赁订单列表"
        columns={columns}
        request={fetchOrders}
        rowKey="id"
        search={false}
        defaultSort={{
          createTime: 'desc',
        }}
        toolbar={{
          actions: [],
        }}
        params={filterParams}
      />

      {/* 归还订单弹窗 */}
      <Modal
        title="归还订单"
        open={returnModalVisible}
        onCancel={handleReturnCancel}
        footer={null}
        width={600}
        className="return-order-modal"
        centered
        destroyOnClose
      >
        <Form form={returnForm} layout="vertical">
          <Form.Item
            name="actualReturnDate"
            label="实际归还日期"
            rules={[{ required: true, message: '请选择归还日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item
            name="damageFee"
            label="损坏赔偿"
            rules={[{ required: true, message: '请输入损坏赔偿金额' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              addonBefore="¥"
              min={0}
              step={0.01}
              placeholder="0"
            />
          </Form.Item>
          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={4} placeholder="请输入备注" />
          </Form.Item>
        </Form>
        <div className="modal-footer">
          <Button onClick={handleReturnCancel}>
            取消
          </Button>
          <Button 
            type="primary" 
            onClick={handleReturnSubmit}
            loading={submitLoading}
          >
            确认归还
          </Button>
        </div>
      </Modal>
    </div>
  );
}
