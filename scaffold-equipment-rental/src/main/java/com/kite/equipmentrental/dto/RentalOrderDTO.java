package com.kite.equipmentrental.dto;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class RentalOrderDTO implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    private Long id;
    private String orderNo;
    private Long customerId;
    private String customerName;
    private String customerPhone;
    private String orderType;
    private String orderStatus;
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
    private String createdByName;
    private Long confirmedBy;
    private String confirmedByName;
    private LocalDateTime confirmedAt;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
    private List<RentalOrderEquipmentDTO> equipments;
}

