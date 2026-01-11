package com.kite.equipmentrental.dto;

import lombok.Data;

import java.io.Serializable;

@Data
public class EquipmentPageRequest implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    private Integer page = 1;
    private Integer pageSize = 10;
    private String keyword;
    private Long categoryId;
    private String status;
    private String currentStatus;
}

