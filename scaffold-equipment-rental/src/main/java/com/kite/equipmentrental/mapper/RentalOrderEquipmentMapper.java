package com.kite.equipmentrental.mapper;

import com.kite.equipmentrental.entity.RentalOrderEquipment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface RentalOrderEquipmentMapper {
    
    int insert(RentalOrderEquipment orderEquipment);
    
    int deleteByOrderId(Long orderId);
    
    List<RentalOrderEquipment> selectByOrderId(Long orderId);
    
    List<RentalOrderEquipment> selectByEquipmentId(Long equipmentId);
}

