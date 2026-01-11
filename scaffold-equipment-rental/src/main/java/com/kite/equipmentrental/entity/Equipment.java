package com.kite.equipmentrental.entity;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * 设备实体
 */
@Data
public class Equipment implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    private Long id;
    private Long categoryId;
    private String name;
    private String model;
    private String serialNumber;
    private String brand;
    private LocalDate purchaseDate;
    private BigDecimal purchasePrice;
    private BigDecimal dailyRate;
    private String currentStatus; // AVAILABLE, RENTED, MAINTENANCE, DISABLED
    private String location;
    private String description;
    private String images; // JSON格式存储图片URL数组
    private Integer status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}

