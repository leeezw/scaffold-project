-- ============================================
-- 大疆设备租赁系统数据库设计
-- ============================================

-- 设备分类表
CREATE TABLE IF NOT EXISTS equipment_category (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    code            VARCHAR(64)  NOT NULL COMMENT '分类编码',
    name            VARCHAR(128) NOT NULL COMMENT '分类名称',
    parent_id       BIGINT UNSIGNED DEFAULT 0 COMMENT '父分类ID',
    description     VARCHAR(255) DEFAULT NULL COMMENT '描述',
    sort            INT          NOT NULL DEFAULT 0 COMMENT '排序',
    status          TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1-启用，0-禁用',
    create_time     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_code (code),
    KEY idx_parent (parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='设备分类表';

-- 设备表
CREATE TABLE IF NOT EXISTS equipment (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    category_id     BIGINT UNSIGNED NOT NULL COMMENT '分类ID',
    name            VARCHAR(128) NOT NULL COMMENT '设备名称',
    model           VARCHAR(128) DEFAULT NULL COMMENT '型号',
    serial_number   VARCHAR(128) DEFAULT NULL COMMENT '序列号',
    brand           VARCHAR(64)  DEFAULT NULL COMMENT '品牌',
    purchase_date   DATE         DEFAULT NULL COMMENT '购买日期',
    purchase_price  DECIMAL(10,2) DEFAULT NULL COMMENT '购买价格',
    daily_rate      DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '日租金',
    current_status  VARCHAR(32)  NOT NULL DEFAULT 'AVAILABLE' COMMENT '当前状态：AVAILABLE-可用，RENTED-租赁中，MAINTENANCE-维修中，DISABLED-已禁用',
    location        VARCHAR(128) DEFAULT NULL COMMENT '存放位置',
    description     TEXT         DEFAULT NULL COMMENT '设备描述',
    images          JSON         DEFAULT NULL COMMENT '设备图片URL数组',
    status          TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1-启用，0-禁用',
    create_time     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    KEY idx_category (category_id),
    KEY idx_status (current_status),
    KEY idx_serial (serial_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='设备表';

-- 客户表
CREATE TABLE IF NOT EXISTS customer (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    name            VARCHAR(128) NOT NULL COMMENT '客户名称',
    type            VARCHAR(32)  NOT NULL DEFAULT 'INDIVIDUAL' COMMENT '客户类型：INDIVIDUAL-个人，COMPANY-企业',
    id_card         VARCHAR(32)  DEFAULT NULL COMMENT '身份证号',
    company_name    VARCHAR(128) DEFAULT NULL COMMENT '公司名称',
    company_code    VARCHAR(64)  DEFAULT NULL COMMENT '统一社会信用代码',
    phone           VARCHAR(32)  NOT NULL COMMENT '手机号',
    email           VARCHAR(128) DEFAULT NULL COMMENT '邮箱',
    address         VARCHAR(255) DEFAULT NULL COMMENT '地址',
    credit_level    VARCHAR(32)  NOT NULL DEFAULT 'NORMAL' COMMENT '信用等级：EXCELLENT-优秀，GOOD-良好，NORMAL-一般，POOR-较差',
    deposit         DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '押金余额',
    remark          VARCHAR(255) DEFAULT NULL COMMENT '备注',
    status          TINYINT      NOT NULL DEFAULT 1 COMMENT '状态：1-启用，0-禁用',
    create_time     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_phone (phone),
    KEY idx_type (type),
    KEY idx_credit (credit_level)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客户表';

-- 租赁订单表
CREATE TABLE IF NOT EXISTS rental_order (
    id                  BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    order_no            VARCHAR(64)  NOT NULL COMMENT '订单号',
    customer_id         BIGINT UNSIGNED NOT NULL COMMENT '客户ID',
    order_type          VARCHAR(32)  NOT NULL DEFAULT 'RENTAL' COMMENT '订单类型：RENTAL-租赁，RETURN-归还',
    order_status        VARCHAR(32)  NOT NULL DEFAULT 'PENDING' COMMENT '订单状态：PENDING-待确认，CONFIRMED-已确认，RENTING-租赁中，RETURNED-已归还，CANCELLED-已取消',
    start_date          DATE         NOT NULL COMMENT '租赁开始日期',
    end_date            DATE         NOT NULL COMMENT '租赁结束日期',
    actual_return_date  DATE         DEFAULT NULL COMMENT '实际归还日期',
    total_amount        DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '总金额',
    deposit_amount      DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '押金',
    daily_rate          DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '日租金',
    discount            DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '折扣金额',
    overdue_fee         DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '超期费用',
    damage_fee          DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '损坏赔偿',
    final_amount        DECIMAL(10,2) NOT NULL DEFAULT 0.00 COMMENT '最终金额',
    remark              TEXT         DEFAULT NULL COMMENT '备注',
    created_by          BIGINT UNSIGNED DEFAULT NULL COMMENT '创建人ID',
    confirmed_by        BIGINT UNSIGNED DEFAULT NULL COMMENT '确认人ID',
    confirmed_at        DATETIME     DEFAULT NULL COMMENT '确认时间',
    create_time         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time         DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    UNIQUE KEY uk_order_no (order_no),
    KEY idx_customer (customer_id),
    KEY idx_status (order_status),
    KEY idx_dates (start_date, end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='租赁订单表';

-- 订单设备关联表
CREATE TABLE IF NOT EXISTS rental_order_equipment (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    order_id        BIGINT UNSIGNED NOT NULL COMMENT '订单ID',
    equipment_id    BIGINT UNSIGNED NOT NULL COMMENT '设备ID',
    quantity        INT            NOT NULL DEFAULT 1 COMMENT '数量',
    daily_rate      DECIMAL(10,2)  NOT NULL DEFAULT 0.00 COMMENT '日租金',
    create_time     DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    KEY idx_order (order_id),
    KEY idx_equipment (equipment_id),
    UNIQUE KEY uk_order_equipment (order_id, equipment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单设备关联表';

-- 设备状态变更记录表
CREATE TABLE IF NOT EXISTS equipment_status_log (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    equipment_id    BIGINT UNSIGNED NOT NULL COMMENT '设备ID',
    old_status      VARCHAR(32)    DEFAULT NULL COMMENT '原状态',
    new_status      VARCHAR(32)    NOT NULL COMMENT '新状态',
    order_id        BIGINT UNSIGNED DEFAULT NULL COMMENT '关联订单ID',
    operator_id     BIGINT UNSIGNED DEFAULT NULL COMMENT '操作人ID',
    remark          VARCHAR(255)   DEFAULT NULL COMMENT '备注',
    create_time     DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    KEY idx_equipment (equipment_id),
    KEY idx_order (order_id),
    KEY idx_time (create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='设备状态变更记录表';

-- 维修记录表
CREATE TABLE IF NOT EXISTS maintenance_record (
    id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '主键',
    equipment_id    BIGINT UNSIGNED NOT NULL COMMENT '设备ID',
    maintenance_type VARCHAR(32)   NOT NULL COMMENT '维修类型：REPAIR-维修，CLEANING-清洁，INSPECTION-检查',
    description     TEXT           DEFAULT NULL COMMENT '维修描述',
    cost            DECIMAL(10,2)  DEFAULT 0.00 COMMENT '维修费用',
    start_date      DATE           NOT NULL COMMENT '开始日期',
    end_date        DATE           DEFAULT NULL COMMENT '结束日期',
    status          VARCHAR(32)    NOT NULL DEFAULT 'IN_PROGRESS' COMMENT '状态：IN_PROGRESS-进行中，COMPLETED-已完成，CANCELLED-已取消',
    operator_id     BIGINT UNSIGNED DEFAULT NULL COMMENT '操作人ID',
    create_time     DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    update_time     DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    KEY idx_equipment (equipment_id),
    KEY idx_status (status),
    KEY idx_dates (start_date, end_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='维修记录表';

-- ============================================
-- 初始化数据
-- ============================================

-- 初始化设备分类
INSERT INTO equipment_category (code, name, parent_id, description, sort, status) VALUES
('DJI_DRONE', '大疆无人机', 0, '大疆无人机系列', 1, 1),
('DJI_CAMERA', '大疆相机', 0, '大疆相机系列', 2, 1),
('DJI_GIMBAL', '大疆云台', 0, '大疆云台系列', 3, 1),
('DJI_ACCESSORY', '大疆配件', 0, '大疆配件系列', 4, 1)
ON DUPLICATE KEY UPDATE code = code;

SET @drone_id = (SELECT id FROM equipment_category WHERE code = 'DJI_DRONE');

INSERT INTO equipment_category (code, name, parent_id, description, sort, status) VALUES
('DJI_MAVIC', 'Mavic系列', @drone_id, 'Mavic系列无人机', 1, 1),
('DJI_PHANTOM', 'Phantom系列', @drone_id, 'Phantom系列无人机', 2, 1),
('DJI_INSPIRE', 'Inspire系列', @drone_id, 'Inspire系列无人机', 3, 1)
ON DUPLICATE KEY UPDATE code = code;

-- 初始化权限数据（需要关联到sys_permission表）
-- 设备分类管理权限
INSERT INTO sys_permission (code, name, type, parent_id, path, method, icon, component, visible, status, sort)
VALUES ('menu:equipment-category', '设备分类', 'menu', 0, '/equipment-categories', NULL, 'AppstoreOutlined', 'EquipmentCategoryList', 1, 1, 49)
ON DUPLICATE KEY UPDATE code = code;

SET @equipment_category_menu_id = (SELECT id FROM sys_permission WHERE code = 'menu:equipment-category');

INSERT INTO sys_permission (code, name, type, parent_id, path, method, status, sort) VALUES
('equipment-category:list', '查看分类', 'api', @equipment_category_menu_id, '/api/equipment-categories/**', 'GET', 1, 491),
('equipment-category:detail', '分类详情', 'api', @equipment_category_menu_id, '/api/equipment-categories/{id}', 'GET', 1, 492),
('equipment-category:create', '新增分类', 'api', @equipment_category_menu_id, '/api/equipment-categories', 'POST', 1, 493),
('equipment-category:update', '更新分类', 'api', @equipment_category_menu_id, '/api/equipment-categories/{id}', 'PUT', 1, 494),
('equipment-category:delete', '删除分类', 'api', @equipment_category_menu_id, '/api/equipment-categories/{id}', 'DELETE', 1, 495),
('equipment-category:status', '修改分类状态', 'api', @equipment_category_menu_id, '/api/equipment-categories/{id}/status', 'PUT', 1, 496)
ON DUPLICATE KEY UPDATE code = code;

-- 设备管理权限
INSERT INTO sys_permission (code, name, type, parent_id, path, method, icon, component, visible, status, sort)
VALUES ('menu:equipment', '设备管理', 'menu', 0, '/equipments', NULL, 'ToolOutlined', 'EquipmentList', 1, 1, 50)
ON DUPLICATE KEY UPDATE code = code;

SET @equipment_menu_id = (SELECT id FROM sys_permission WHERE code = 'menu:equipment');

INSERT INTO sys_permission (code, name, type, parent_id, path, method, status, sort) VALUES
('equipment:list', '查看设备', 'api', @equipment_menu_id, '/api/equipments/**', 'GET', 1, 51),
('equipment:detail', '设备详情', 'api', @equipment_menu_id, '/api/equipments/{id}', 'GET', 1, 52),
('equipment:create', '新增设备', 'api', @equipment_menu_id, '/api/equipments', 'POST', 1, 53),
('equipment:update', '更新设备', 'api', @equipment_menu_id, '/api/equipments/{id}', 'PUT', 1, 54),
('equipment:delete', '删除设备', 'api', @equipment_menu_id, '/api/equipments/{id}', 'DELETE', 1, 55),
('equipment:status', '修改设备状态', 'api', @equipment_menu_id, '/api/equipments/{id}/status', 'PUT', 1, 56)
ON DUPLICATE KEY UPDATE code = code;

-- 订单管理权限
INSERT INTO sys_permission (code, name, type, parent_id, path, method, icon, component, visible, status, sort)
VALUES ('menu:rental', '租赁订单', 'menu', 0, '/rental-orders', NULL, 'ShoppingOutlined', 'RentalOrderList', 1, 1, 60)
ON DUPLICATE KEY UPDATE code = code;

SET @rental_menu_id = (SELECT id FROM sys_permission WHERE code = 'menu:rental');

INSERT INTO sys_permission (code, name, type, parent_id, path, method, status, sort) VALUES
('rental:list', '查看订单', 'api', @rental_menu_id, '/api/rental-orders/**', 'GET', 1, 61),
('rental:create', '创建订单', 'api', @rental_menu_id, '/api/rental-orders', 'POST', 1, 62),
('rental:confirm', '确认订单', 'api', @rental_menu_id, '/api/rental-orders/{id}/confirm', 'PUT', 1, 63),
('rental:return', '归还处理', 'api', @rental_menu_id, '/api/rental-orders/{id}/return', 'PUT', 1, 64),
('rental:cancel', '取消订单', 'api', @rental_menu_id, '/api/rental-orders/{id}/cancel', 'PUT', 1, 65),
('rental:finance', '财务查看', 'api', @rental_menu_id, '/api/rental-orders/{id}/finance', 'GET', 1, 66)
ON DUPLICATE KEY UPDATE code = code;

-- 客户管理权限
INSERT INTO sys_permission (code, name, type, parent_id, path, method, icon, component, visible, status, sort)
VALUES ('menu:customer', '客户管理', 'menu', 0, '/customers', NULL, 'UserOutlined', 'CustomerList', 1, 1, 70)
ON DUPLICATE KEY UPDATE code = code;

SET @customer_menu_id = (SELECT id FROM sys_permission WHERE code = 'menu:customer');

INSERT INTO sys_permission (code, name, type, parent_id, path, method, status, sort) VALUES
('customer:list', '查看客户', 'api', @customer_menu_id, '/api/customers/**', 'GET', 1, 71),
('customer:create', '新增客户', 'api', @customer_menu_id, '/api/customers', 'POST', 1, 72),
('customer:update', '更新客户', 'api', @customer_menu_id, '/api/customers/{id}', 'PUT', 1, 73),
('customer:delete', '删除客户', 'api', @customer_menu_id, '/api/customers/{id}', 'DELETE', 1, 74)
ON DUPLICATE KEY UPDATE code = code;

-- 维修管理权限
INSERT INTO sys_permission (code, name, type, parent_id, path, method, icon, component, visible, status, sort)
VALUES ('menu:maintenance', '维修管理', 'menu', 0, '/maintenance', NULL, 'ToolOutlined', 'MaintenanceList', 1, 1, 80)
ON DUPLICATE KEY UPDATE code = code;

SET @maintenance_menu_id = (SELECT id FROM sys_permission WHERE code = 'menu:maintenance');

INSERT INTO sys_permission (code, name, type, parent_id, path, method, status, sort) VALUES
('maintenance:list', '查看维修', 'api', @maintenance_menu_id, '/api/maintenance/**', 'GET', 1, 81),
('maintenance:create', '新增维修', 'api', @maintenance_menu_id, '/api/maintenance', 'POST', 1, 82),
('maintenance:update', '更新维修', 'api', @maintenance_menu_id, '/api/maintenance/{id}', 'PUT', 1, 83)
ON DUPLICATE KEY UPDATE code = code;

-- 给管理员角色分配所有新权限
INSERT INTO sys_role_permission (role_id, permission_id)
SELECT r.id, p.id FROM sys_role r, sys_permission p
WHERE r.code = 'admin'
  AND p.code IN ('menu:equipment-category', 'equipment-category:list', 'equipment-category:detail', 'equipment-category:create', 'equipment-category:update', 'equipment-category:delete', 'equipment-category:status',
                  'menu:equipment', 'equipment:list', 'equipment:detail', 'equipment:create', 'equipment:update', 'equipment:delete', 'equipment:status',
                  'menu:rental', 'rental:list', 'rental:create', 'rental:confirm', 'rental:return', 'rental:cancel', 'rental:finance',
                  'menu:customer', 'customer:list', 'customer:create', 'customer:update', 'customer:delete',
                  'menu:maintenance', 'maintenance:list', 'maintenance:create', 'maintenance:update')
  AND NOT EXISTS (
    SELECT 1 FROM sys_role_permission WHERE role_id = r.id AND permission_id = p.id
  );

