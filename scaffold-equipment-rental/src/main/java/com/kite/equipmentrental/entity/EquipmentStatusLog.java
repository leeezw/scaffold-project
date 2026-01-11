package com.kite.equipmentrental.entity;

import lombok.Data;

import java.io.Serializable;
import java.time.LocalDateTime;

/**
 * 设备状态变更记录实体
 */
@Data
public class EquipmentStatusLog implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    private Long id;
    private Long equipmentId;
    private String oldStatus;
    private String newStatus;
    private Long orderId;
    private Long operatorId;
    private String remark;
    private LocalDateTime createTime;
}

