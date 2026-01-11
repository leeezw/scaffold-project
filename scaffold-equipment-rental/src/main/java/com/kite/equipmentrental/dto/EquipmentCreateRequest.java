package com.kite.equipmentrental.dto;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class EquipmentCreateRequest implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    @NotNull(message = "分类ID不能为空")
    private Long categoryId;
    
    @NotBlank(message = "设备名称不能为空")
    private String name;
    
    private String model;
    private String serialNumber;
    private String brand;
    private LocalDate purchaseDate;
    private BigDecimal purchasePrice;
    
    @NotNull(message = "日租金不能为空")
    private BigDecimal dailyRate;
    
    private String location;
    private String description;
    private List<String> images;
}

