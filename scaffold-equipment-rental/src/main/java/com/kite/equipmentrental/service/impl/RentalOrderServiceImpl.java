package com.kite.equipmentrental.service.impl;

import com.kite.common.exception.BusinessException;
import com.kite.common.util.PageResult;
import com.kite.equipmentrental.dto.RentalOrderCreateRequest;
import com.kite.equipmentrental.dto.RentalOrderDTO;
import com.kite.equipmentrental.dto.RentalOrderEquipmentDTO;
import com.kite.equipmentrental.entity.Customer;
import com.kite.equipmentrental.entity.Equipment;
import com.kite.equipmentrental.entity.RentalOrder;
import com.kite.equipmentrental.entity.RentalOrderEquipment;
import com.kite.equipmentrental.mapper.*;
import com.kite.equipmentrental.service.EquipmentService;
import com.kite.equipmentrental.service.RentalOrderService;
import com.kite.authenticator.context.LoginUserContext;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class RentalOrderServiceImpl implements RentalOrderService {
    
    @Autowired
    private RentalOrderMapper rentalOrderMapper;
    
    @Autowired
    private RentalOrderEquipmentMapper orderEquipmentMapper;
    
    @Autowired
    private EquipmentMapper equipmentMapper;
    
    @Autowired
    private CustomerMapper customerMapper;
    
    @Autowired
    private EquipmentService equipmentService;
    
    @Override
    public PageResult<RentalOrderDTO> pageOrders(String keyword, Long customerId, String orderStatus,
                                                 LocalDate startDate, LocalDate endDate,
                                                 Integer page, Integer pageSize) {
        int pageNum = page != null && page > 0 ? page : 1;
        int pageSizeNum = pageSize != null && pageSize > 0 ? pageSize : 10;
        int offset = (pageNum - 1) * pageSizeNum;
        
        List<RentalOrder> list = rentalOrderMapper.selectPage(
            keyword, customerId, orderStatus, startDate, endDate, offset, pageSizeNum
        );
        
        long total = rentalOrderMapper.count(
            keyword, customerId, orderStatus, startDate, endDate
        );
        
        List<RentalOrderDTO> dtoList = list.stream().map(this::convertToDTO).collect(Collectors.toList());
        
        return PageResult.of(dtoList, total, pageNum, pageSizeNum);
    }
    
    @Override
    public RentalOrderDTO getOrderDetail(Long id) {
        RentalOrder order = rentalOrderMapper.selectById(id);
        if (order == null) {
            throw new BusinessException("订单不存在");
        }
        return convertToDTO(order);
    }
    
    @Override
    @Transactional
    public RentalOrderDTO createOrder(RentalOrderCreateRequest request) {
        // 1. 验证客户
        Customer customer = customerMapper.selectById(request.getCustomerId());
        if (customer == null) {
            throw new BusinessException("客户不存在");
        }
        
        // 2. 验证日期
        if (request.getStartDate().isAfter(request.getEndDate())) {
            throw new BusinessException("开始日期不能晚于结束日期");
        }
        
        // 3. 检查设备可用性
        for (RentalOrderCreateRequest.OrderEquipmentRequest eq : request.getEquipments()) {
            if (!equipmentService.checkAvailability(eq.getEquipmentId(), request.getStartDate(), request.getEndDate())) {
                Equipment equipment = equipmentMapper.selectById(eq.getEquipmentId());
                throw new BusinessException("设备 " + equipment.getName() + " 在指定日期范围内不可用");
            }
        }
        
        // 4. 创建订单
        RentalOrder order = new RentalOrder();
        order.setOrderNo(generateOrderNo());
        order.setCustomerId(request.getCustomerId());
        order.setOrderType("RENTAL");
        order.setOrderStatus("PENDING");
        order.setStartDate(request.getStartDate());
        order.setEndDate(request.getEndDate());
        order.setDiscount(request.getDiscount() != null ? request.getDiscount() : BigDecimal.ZERO);
        order.setRemark(request.getRemark());
        order.setCreatedBy(LoginUserContext.getUserId());
        
        // 5. 计算费用
        BigDecimal totalAmount = BigDecimal.ZERO;
        BigDecimal totalDeposit = BigDecimal.ZERO;
        
        for (RentalOrderCreateRequest.OrderEquipmentRequest eq : request.getEquipments()) {
            Equipment equipment = equipmentMapper.selectById(eq.getEquipmentId());
            if (equipment == null) {
                throw new BusinessException("设备不存在");
            }
            
            long days = ChronoUnit.DAYS.between(request.getStartDate(), request.getEndDate()) + 1;
            BigDecimal amount = equipment.getDailyRate()
                .multiply(BigDecimal.valueOf(eq.getQuantity()))
                .multiply(BigDecimal.valueOf(days));
            
            totalAmount = totalAmount.add(amount);
            totalDeposit = totalDeposit.add(equipment.getPurchasePrice() != null ? 
                equipment.getPurchasePrice().multiply(BigDecimal.valueOf(eq.getQuantity())) : BigDecimal.ZERO);
        }
        
        order.setTotalAmount(totalAmount);
        order.setDepositAmount(totalDeposit);
        order.setDailyRate(totalAmount.divide(BigDecimal.valueOf(
            ChronoUnit.DAYS.between(request.getStartDate(), request.getEndDate()) + 1), 2, RoundingMode.HALF_UP));
        order.setFinalAmount(totalAmount.subtract(order.getDiscount()));
        
        rentalOrderMapper.insert(order);
        
        // 6. 创建订单设备关联
        for (RentalOrderCreateRequest.OrderEquipmentRequest eq : request.getEquipments()) {
            Equipment equipment = equipmentMapper.selectById(eq.getEquipmentId());
            RentalOrderEquipment orderEquipment = new RentalOrderEquipment();
            orderEquipment.setOrderId(order.getId());
            orderEquipment.setEquipmentId(eq.getEquipmentId());
            orderEquipment.setQuantity(eq.getQuantity());
            orderEquipment.setDailyRate(equipment.getDailyRate());
            orderEquipmentMapper.insert(orderEquipment);
        }
        
        return getOrderDetail(order.getId());
    }
    
    @Override
    @Transactional
    public void confirmOrder(Long id) {
        RentalOrder order = rentalOrderMapper.selectById(id);
        if (order == null) {
            throw new BusinessException("订单不存在");
        }
        
        if (!"PENDING".equals(order.getOrderStatus())) {
            throw new BusinessException("订单状态不正确，无法确认");
        }
        
        // 更新订单状态
        order.setOrderStatus("RENTING");
        order.setConfirmedBy(LoginUserContext.getUserId());
        order.setConfirmedAt(java.time.LocalDateTime.now());
        rentalOrderMapper.update(order);
        
        // 更新设备状态
        List<RentalOrderEquipment> orderEquipments = orderEquipmentMapper.selectByOrderId(id);
        for (RentalOrderEquipment oe : orderEquipments) {
            equipmentService.updateEquipmentStatus(oe.getEquipmentId(), "RENTED", id);
        }
    }
    
    @Override
    @Transactional
    public void returnOrder(Long id, LocalDate actualReturnDate, BigDecimal damageFee, String remark) {
        RentalOrder order = rentalOrderMapper.selectById(id);
        if (order == null) {
            throw new BusinessException("订单不存在");
        }
        
        if (!"RENTING".equals(order.getOrderStatus())) {
            throw new BusinessException("订单状态不正确，无法归还");
        }
        
        // 计算超期费用
        BigDecimal overdueFee = BigDecimal.ZERO;
        if (actualReturnDate.isAfter(order.getEndDate())) {
            long overdueDays = ChronoUnit.DAYS.between(order.getEndDate(), actualReturnDate);
            overdueFee = order.getDailyRate().multiply(BigDecimal.valueOf(overdueDays));
        }
        
        // 更新订单
        order.setOrderStatus("RETURNED");
        order.setActualReturnDate(actualReturnDate);
        order.setOverdueFee(overdueFee);
        order.setDamageFee(damageFee != null ? damageFee : BigDecimal.ZERO);
        order.setFinalAmount(order.getTotalAmount()
            .subtract(order.getDiscount())
            .add(overdueFee)
            .add(order.getDamageFee()));
        order.setRemark(remark);
        rentalOrderMapper.update(order);
        
        // 更新设备状态
        List<RentalOrderEquipment> orderEquipments = orderEquipmentMapper.selectByOrderId(id);
        for (RentalOrderEquipment oe : orderEquipments) {
            equipmentService.updateEquipmentStatus(oe.getEquipmentId(), "AVAILABLE", id);
        }
    }
    
    @Override
    @Transactional
    public void cancelOrder(Long id, String reason) {
        RentalOrder order = rentalOrderMapper.selectById(id);
        if (order == null) {
            throw new BusinessException("订单不存在");
        }
        
        if ("RETURNED".equals(order.getOrderStatus()) || "CANCELLED".equals(order.getOrderStatus())) {
            throw new BusinessException("订单状态不正确，无法取消");
        }
        
        order.setOrderStatus("CANCELLED");
        order.setRemark(reason);
        rentalOrderMapper.update(order);
        
        // 如果订单已确认，需要释放设备
        if ("RENTING".equals(order.getOrderStatus())) {
            List<RentalOrderEquipment> orderEquipments = orderEquipmentMapper.selectByOrderId(id);
            for (RentalOrderEquipment oe : orderEquipments) {
                equipmentService.updateEquipmentStatus(oe.getEquipmentId(), "AVAILABLE", id);
            }
        }
    }
    
    private String generateOrderNo() {
        return "RO" + System.currentTimeMillis() + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
    
    private RentalOrderDTO convertToDTO(RentalOrder order) {
        RentalOrderDTO dto = new RentalOrderDTO();
        BeanUtils.copyProperties(order, dto);
        
        // 填充客户信息
        Customer customer = customerMapper.selectById(order.getCustomerId());
        if (customer != null) {
            dto.setCustomerName(customer.getName());
            dto.setCustomerPhone(customer.getPhone());
        }
        
        // 填充订单设备信息
        List<RentalOrderEquipment> orderEquipments = orderEquipmentMapper.selectByOrderId(order.getId());
        List<RentalOrderEquipmentDTO> equipmentDTOs = orderEquipments.stream().map(oe -> {
            RentalOrderEquipmentDTO eDto = new RentalOrderEquipmentDTO();
            BeanUtils.copyProperties(oe, eDto);
            
            Equipment equipment = equipmentMapper.selectById(oe.getEquipmentId());
            if (equipment != null) {
                eDto.setEquipmentName(equipment.getName());
                eDto.setEquipmentModel(equipment.getModel());
                eDto.setEquipmentSerialNumber(equipment.getSerialNumber());
            }
            
            return eDto;
        }).collect(Collectors.toList());
        
        dto.setEquipments(equipmentDTOs);
        
        return dto;
    }
}

