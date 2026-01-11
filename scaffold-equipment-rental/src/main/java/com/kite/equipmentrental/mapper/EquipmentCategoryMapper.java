package com.kite.equipmentrental.mapper;

import com.kite.equipmentrental.entity.EquipmentCategory;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

@Mapper
public interface EquipmentCategoryMapper {
    
    int insert(EquipmentCategory category);
    
    int update(EquipmentCategory category);
    
    int deleteById(Long id);
    
    EquipmentCategory selectById(Long id);
    
    EquipmentCategory selectByCode(String code);
    
    List<EquipmentCategory> selectAll();
    
    List<EquipmentCategory> selectByParentId(Long parentId);
}

