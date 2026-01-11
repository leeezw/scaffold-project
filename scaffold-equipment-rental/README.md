# 大疆设备租赁系统

基于 Spring Boot 脚手架开发的大疆设备租赁管理系统。

## 功能模块

### 1. 设备管理
- 设备信息管理（名称、型号、序列号、品牌等）
- 设备分类管理
- 设备状态管理（可用、租赁中、维修中、已禁用）
- 设备可用性检查
- 设备图片管理

### 2. 租赁订单管理
- 订单创建、查询、修改
- 订单状态流转（待确认、已确认、租赁中、已归还、已取消）
- 租赁费用计算（按天计费）
- 超期费用计算
- 损坏赔偿管理
- 押金管理

### 3. 客户管理
- 客户信息管理（个人/企业）
- 客户信用评级
- 客户押金管理

### 4. 维修管理
- 维修记录管理
- 维修类型（维修、清洁、检查）
- 维修费用记录

## 数据库表结构

主要数据表：
- `equipment_category` - 设备分类表
- `equipment` - 设备表
- `customer` - 客户表
- `rental_order` - 租赁订单表
- `rental_order_equipment` - 订单设备关联表
- `equipment_status_log` - 设备状态变更记录表
- `maintenance_record` - 维修记录表

详细表结构请参考：`src/main/resources/db/equipment_rental.sql`

## API 接口

### 设备管理
- `GET /api/equipments/page` - 设备分页查询
- `GET /api/equipments/{id}` - 设备详情
- `POST /api/equipments` - 创建设备
- `PUT /api/equipments/{id}` - 更新设备
- `DELETE /api/equipments/{id}` - 删除设备
- `PUT /api/equipments/{id}/status` - 修改设备状态
- `GET /api/equipments/available` - 获取可用设备列表

### 租赁订单
- `GET /api/rental-orders/page` - 订单分页查询
- `GET /api/rental-orders/{id}` - 订单详情
- `POST /api/rental-orders` - 创建订单
- `PUT /api/rental-orders/{id}/confirm` - 确认订单
- `PUT /api/rental-orders/{id}/return` - 归还订单
- `PUT /api/rental-orders/{id}/cancel` - 取消订单

### 客户管理
- `GET /api/customers/page` - 客户分页查询
- `GET /api/customers/{id}` - 客户详情
- `POST /api/customers` - 创建客户
- `PUT /api/customers/{id}` - 更新客户
- `DELETE /api/customers/{id}` - 删除客户

## 权限配置

系统已自动初始化以下权限：

### 设备管理权限
- `equipment:list` - 查看设备
- `equipment:detail` - 设备详情
- `equipment:create` - 新增设备
- `equipment:update` - 更新设备
- `equipment:delete` - 删除设备
- `equipment:status` - 修改设备状态

### 订单管理权限
- `rental:list` - 查看订单
- `rental:create` - 创建订单
- `rental:confirm` - 确认订单
- `rental:return` - 归还处理
- `rental:cancel` - 取消订单
- `rental:finance` - 财务查看

### 客户管理权限
- `customer:list` - 查看客户
- `customer:create` - 新增客户
- `customer:update` - 更新客户
- `customer:delete` - 删除客户

## 使用说明

### 1. 初始化数据库

执行 SQL 脚本：
```bash
mysql -u your_username -p your_database < scaffold-equipment-rental/src/main/resources/db/equipment_rental.sql
```

### 2. 启动应用

```bash
cd scaffold-app
mvn spring-boot:run
```

### 3. 访问系统

- 应用地址：http://localhost:8080
- API 文档：http://localhost:8080/doc.html

### 4. 前端页面

前端页面已创建：
- `/equipments` - 设备管理页面
- `/rental-orders` - 订单管理页面

## 业务逻辑说明

### 订单创建流程
1. 选择客户
2. 选择租赁日期范围
3. 选择设备（系统会自动检查设备可用性）
4. 系统自动计算费用（日租金 × 天数）
5. 创建订单（状态：待确认）

### 订单确认流程
1. 管理员确认订单
2. 订单状态变为"租赁中"
3. 设备状态自动更新为"租赁中"

### 订单归还流程
1. 输入实际归还日期
2. 系统自动计算超期费用（如有）
3. 输入损坏赔偿金额（如有）
4. 系统计算最终金额
5. 订单状态变为"已归还"
6. 设备状态自动更新为"可用"

## 注意事项

1. 设备可用性检查：创建订单时会自动检查设备在指定日期范围内是否已被租赁
2. 费用计算：按天计费，包含超期费用和损坏赔偿
3. 状态管理：设备状态和订单状态会自动同步
4. 权限控制：所有接口都需要相应的权限才能访问

## 开发说明

### 模块结构
```
scaffold-equipment-rental/
├── entity/          # 实体类
├── mapper/          # MyBatis Mapper 接口
├── service/         # 服务层
├── controller/      # 控制器
└── dto/            # 数据传输对象
```

### 扩展开发

如需扩展功能，可以：
1. 在 `entity` 包下添加新的实体类
2. 在 `mapper` 包下添加 Mapper 接口和 XML
3. 在 `service` 包下添加业务逻辑
4. 在 `controller` 包下添加 REST API
5. 在前端 `pages` 目录下添加新页面

