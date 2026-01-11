package com.kite.equipmentrental.entity;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 维修记录实体
 */
@Data
public class MaintenanceRecord implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    private Long id;
    private Long equipmentId;
    private String maintenanceType; // REPAIR, CLEANING, INSPECTION
    private String description;
    private BigDecimal cost;
    private LocalDate startDate;
    private LocalDate endDate;
    private String status; // IN_PROGRESS, COMPLETED, CANCELLED
    private Long operatorId;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}

