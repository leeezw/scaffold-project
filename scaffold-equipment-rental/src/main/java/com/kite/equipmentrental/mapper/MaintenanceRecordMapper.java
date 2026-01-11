package com.kite.equipmentrental.mapper;

import com.kite.equipmentrental.entity.MaintenanceRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface MaintenanceRecordMapper {
    
    int insert(MaintenanceRecord record);
    
    int update(MaintenanceRecord record);
    
    MaintenanceRecord selectById(Long id);
    
    List<MaintenanceRecord> selectPage(@Param("equipmentId") Long equipmentId,
                                        @Param("status") String status,
                                        @Param("offset") Integer offset,
                                        @Param("limit") Integer limit);
    
    long count(@Param("equipmentId") Long equipmentId,
               @Param("status") String status);
}

