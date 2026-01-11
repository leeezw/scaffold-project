package com.kite.equipmentrental.mapper;

import com.kite.equipmentrental.entity.Equipment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDate;
import java.util.List;

@Mapper
public interface EquipmentMapper {
    
    int insert(Equipment equipment);
    
    int update(Equipment equipment);
    
    int deleteById(Long id);
    
    Equipment selectById(Long id);
    
    List<Equipment> selectPage(@Param("keyword") String keyword,
                              @Param("categoryId") Long categoryId,
                              @Param("status") String status,
                              @Param("currentStatus") String currentStatus,
                              @Param("offset") Integer offset,
                              @Param("limit") Integer limit);
    
    long count(@Param("keyword") String keyword,
               @Param("categoryId") Long categoryId,
               @Param("status") String status,
               @Param("currentStatus") String currentStatus);
    
    /**
     * 检查设备在指定日期范围内是否可用
     */
    List<Equipment> selectAvailableEquipments(@Param("categoryId") Long categoryId,
                                              @Param("startDate") LocalDate startDate,
                                              @Param("endDate") LocalDate endDate);
    
    /**
     * 更新设备状态
     */
    int updateStatus(@Param("id") Long id, @Param("status") String status);
}

