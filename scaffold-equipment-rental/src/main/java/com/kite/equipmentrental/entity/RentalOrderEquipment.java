package com.kite.equipmentrental.entity;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 订单设备关联实体
 */
@Data
public class RentalOrderEquipment implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    private Long id;
    private Long orderId;
    private Long equipmentId;
    private Integer quantity;
    private BigDecimal dailyRate;
    private LocalDateTime createTime;
}

