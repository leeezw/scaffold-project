package com.kite.equipmentrental.dto;

import lombok.Data;

import javax.validation.constraints.NotEmpty;
import javax.validation.constraints.NotNull;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
public class RentalOrderCreateRequest implements Serializable {
    
    private static final long serialVersionUID = 1L;
    
    @NotNull(message = "客户ID不能为空")
    private Long customerId;
    
    @NotNull(message = "开始日期不能为空")
    private LocalDate startDate;
    
    @NotNull(message = "结束日期不能为空")
    private LocalDate endDate;
    
    @NotEmpty(message = "设备列表不能为空")
    private List<OrderEquipmentRequest> equipments;
    
    private BigDecimal discount;
    private String remark;
    
    @Data
    public static class OrderEquipmentRequest implements Serializable {
        private static final long serialVersionUID = 1L;
        
        @NotNull(message = "设备ID不能为空")
        private Long equipmentId;
        
        @NotNull(message = "数量不能为空")
        private Integer quantity;
    }
}

