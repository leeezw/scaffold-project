package com.kite.equipmentrental.dto;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class EquipmentDTO implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    private Long id;
    private Long categoryId;
    private String categoryName;
    private String name;
    private String model;
    private String serialNumber;
    private String brand;
    private LocalDate purchaseDate;
    private BigDecimal purchasePrice;
    private BigDecimal dailyRate;
    private String currentStatus;
    private String location;
    private String description;
    private List<String> images;
    private Integer status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}

