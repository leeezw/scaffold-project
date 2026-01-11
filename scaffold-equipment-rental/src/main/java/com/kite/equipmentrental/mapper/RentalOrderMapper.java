package com.kite.equipmentrental.mapper;

import com.kite.equipmentrental.entity.RentalOrder;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDate;
import java.util.List;

@Mapper
public interface RentalOrderMapper {
    
    int insert(RentalOrder order);
    
    int update(RentalOrder order);
    
    RentalOrder selectById(Long id);
    
    RentalOrder selectByOrderNo(String orderNo);
    
    List<RentalOrder> selectPage(@Param("keyword") String keyword,
                                 @Param("customerId") Long customerId,
                                 @Param("orderStatus") String orderStatus,
                                 @Param("startDate") LocalDate startDate,
                                 @Param("endDate") LocalDate endDate,
                                 @Param("offset") Integer offset,
                                 @Param("limit") Integer limit);
    
    long count(@Param("keyword") String keyword,
               @Param("customerId") Long customerId,
               @Param("orderStatus") String orderStatus,
               @Param("startDate") LocalDate startDate,
               @Param("endDate") LocalDate endDate);
    
    /**
     * 查询指定日期范围内冲突的订单
     */
    List<RentalOrder> selectConflictingOrders(@Param("equipmentId") Long equipmentId,
                                              @Param("startDate") LocalDate startDate,
                                              @Param("endDate") LocalDate endDate,
                                              @Param("excludeOrderId") Long excludeOrderId);
}

