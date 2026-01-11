package com.kite.equipmentrental.dto;

import lombok.Data;

import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class CustomerDTO implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    private Long id;
    private String name;
    private String type;
    private String idCard;
    private String companyName;
    private String companyCode;
    private String phone;
    private String email;
    private String address;
    private String creditLevel;
    private BigDecimal deposit;
    private String remark;
    private Integer status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}

