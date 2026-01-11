package com.kite.equipmentrental.mapper;

import com.kite.equipmentrental.entity.EquipmentStatusLog;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface EquipmentStatusLogMapper {
    
    int insert(EquipmentStatusLog log);
    
    List<EquipmentStatusLog> selectByEquipmentId(Long equipmentId);
    
    List<EquipmentStatusLog> selectByOrderId(Long orderId);
}

