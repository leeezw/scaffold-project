package com.kite.equipmentrental.service;

import com.kite.equipmentrental.dto.EquipmentCategoryDTO;

import java.util.List;

public interface EquipmentCategoryService {
    
    List<EquipmentCategoryDTO> getAllCategories();
    
    List<EquipmentCategoryDTO> getCategoryTree();
    
    EquipmentCategoryDTO getCategoryDetail(Long id);
    
    void createCategory(EquipmentCategoryDTO category);
    
    void updateCategory(Long id, EquipmentCategoryDTO category);
    
    void deleteCategory(Long id);
    
    void changeStatus(Long id, Integer status);
}

