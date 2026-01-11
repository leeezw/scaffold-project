package com.kite.equipmentrental.dto;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;

@Data
public class RentalOrderEquipmentDTO implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    private Long id;
    private Long orderId;
    private Long equipmentId;
    private String equipmentName;
    private String equipmentModel;
    private String equipmentSerialNumber;
    private Integer quantity;
    private BigDecimal dailyRate;
}

