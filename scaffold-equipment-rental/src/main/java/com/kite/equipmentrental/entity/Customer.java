package com.kite.equipmentrental.entity;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 客户实体
 */
@Data
public class Customer implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    private Long id;
    private String name;
    private String type; // INDIVIDUAL, COMPANY
    private String idCard;
    private String companyName;
    private String companyCode;
    private String phone;
    private String email;
    private String address;
    private String creditLevel; // EXCELLENT, GOOD, NORMAL, POOR
    private BigDecimal deposit;
    private String remark;
    private Integer status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}

