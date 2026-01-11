package com.kite.equipmentrental.entity;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 租赁订单实体
 */
@Data
public class RentalOrder implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    private Long id;
    private String orderNo;
    private Long customerId;
    private String orderType; // RENTAL, RETURN
    private String orderStatus; // PENDING, CONFIRMED, RENTING, RETURNED, CANCELLED
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDate actualReturnDate;
    private BigDecimal totalAmount;
    private BigDecimal depositAmount;
    private BigDecimal dailyRate;
    private BigDecimal discount;
    private BigDecimal overdueFee;
    private BigDecimal damageFee;
    private BigDecimal finalAmount;
    private String remark;
    private Long createdBy;
    private Long confirmedBy;
    private LocalDateTime confirmedAt;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}

