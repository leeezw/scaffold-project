package com.kite.equipmentrental.service;

import com.kite.common.util.PageResult;
import com.kite.equipmentrental.dto.RentalOrderCreateRequest;
import com.kite.equipmentrental.dto.RentalOrderDTO;

import java.time.LocalDate;

public interface RentalOrderService {
    
    PageResult<RentalOrderDTO> pageOrders(String keyword, Long customerId, String orderStatus, 
                                         LocalDate startDate, LocalDate endDate, 
                                         Integer page, Integer pageSize);
    
    RentalOrderDTO getOrderDetail(Long id);
    
    RentalOrderDTO createOrder(RentalOrderCreateRequest request);
    
    void confirmOrder(Long id);
    
    void returnOrder(Long id, LocalDate actualReturnDate, java.math.BigDecimal damageFee, String remark);
    
    void cancelOrder(Long id, String reason);
}

