package com.kite.equipmentrental.service.impl;

import com.kite.common.exception.BusinessException;
import com.kite.equipmentrental.dto.EquipmentCategoryDTO;
import com.kite.equipmentrental.entity.EquipmentCategory;
import com.kite.equipmentrental.mapper.EquipmentCategoryMapper;
import com.kite.equipmentrental.service.EquipmentCategoryService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class EquipmentCategoryServiceImpl implements EquipmentCategoryService {
    
    @Autowired
    private EquipmentCategoryMapper categoryMapper;
    
    @Override
    public List<EquipmentCategoryDTO> getAllCategories() {
        List<EquipmentCategory> categories = categoryMapper.selectAll();
        List<EquipmentCategoryDTO> dtos = categories.stream().map(this::convertToDTO).collect(Collectors.toList());
        
        // 填充父分类名称
        for (EquipmentCategoryDTO dto : dtos) {
            if (dto.getParentId() != null && dto.getParentId() > 0) {
                EquipmentCategory parent = categoryMapper.selectById(dto.getParentId());
                if (parent != null) {
                    dto.setParentName(parent.getName());
                }
            }
        }
        
        return dtos;
    }
    
    @Override
    public List<EquipmentCategoryDTO> getCategoryTree() {
        List<EquipmentCategory> allCategories = categoryMapper.selectAll();
        List<EquipmentCategoryDTO> dtos = allCategories.stream().map(this::convertToDTO).collect(Collectors.toList());
        
        // 构建树形结构
        Map<Long, EquipmentCategoryDTO> dtoMap = dtos.stream()
            .collect(Collectors.toMap(EquipmentCategoryDTO::getId, dto -> dto));
        
        List<EquipmentCategoryDTO> rootCategories = new ArrayList<>();
        
        for (EquipmentCategoryDTO dto : dtos) {
            if (dto.getParentId() == null || dto.getParentId() == 0) {
                rootCategories.add(dto);
            } else {
                EquipmentCategoryDTO parent = dtoMap.get(dto.getParentId());
                if (parent != null) {
                    if (parent.getChildren() == null) {
                        parent.setChildren(new ArrayList<>());
                    }
                    parent.getChildren().add(dto);
                }
            }
        }
        
        return rootCategories;
    }
    
    @Override
    public EquipmentCategoryDTO getCategoryDetail(Long id) {
        EquipmentCategory category = categoryMapper.selectById(id);
        if (category == null) {
            throw new BusinessException("分类不存在");
        }
        EquipmentCategoryDTO dto = convertToDTO(category);
        
        // 填充父分类名称
        if (category.getParentId() != null && category.getParentId() > 0) {
            EquipmentCategory parent = categoryMapper.selectById(category.getParentId());
            if (parent != null) {
                dto.setParentName(parent.getName());
            }
        }
        
        return dto;
    }
    
    @Override
    @Transactional
    public void createCategory(EquipmentCategoryDTO dto) {
        // 检查编码是否已存在
        EquipmentCategory existing = categoryMapper.selectByCode(dto.getCode());
        if (existing != null) {
            throw new BusinessException("分类编码已存在");
        }
        
        EquipmentCategory category = new EquipmentCategory();
        BeanUtils.copyProperties(dto, category);
        category.setStatus(dto.getStatus() != null ? dto.getStatus() : 1);
        category.setParentId(dto.getParentId() != null ? dto.getParentId() : 0L);
        category.setSort(dto.getSort() != null ? dto.getSort() : 0);
        
        categoryMapper.insert(category);
    }
    
    @Override
    @Transactional
    public void updateCategory(Long id, EquipmentCategoryDTO dto) {
        EquipmentCategory category = categoryMapper.selectById(id);
        if (category == null) {
            throw new BusinessException("分类不存在");
        }
        
        // 检查编码是否被其他分类使用
        EquipmentCategory existing = categoryMapper.selectByCode(dto.getCode());
        if (existing != null && !existing.getId().equals(id)) {
            throw new BusinessException("分类编码已被其他分类使用");
        }
        
        // 检查是否将父分类设置为自己的子分类（防止循环引用）
        if (dto.getParentId() != null && dto.getParentId() > 0 && dto.getParentId().equals(id)) {
            throw new BusinessException("不能将父分类设置为自己");
        }
        
        // 检查是否将父分类设置为自己的子分类（递归检查）
        if (dto.getParentId() != null && dto.getParentId() > 0) {
            checkCircularReference(id, dto.getParentId());
        }
        
        BeanUtils.copyProperties(dto, category, "id");
        categoryMapper.update(category);
    }
    
    @Override
    @Transactional
    public void deleteCategory(Long id) {
        EquipmentCategory category = categoryMapper.selectById(id);
        if (category == null) {
            throw new BusinessException("分类不存在");
        }
        
        // 检查是否有子分类
        List<EquipmentCategory> children = categoryMapper.selectByParentId(id);
        if (children != null && !children.isEmpty()) {
            throw new BusinessException("该分类下存在子分类，无法删除");
        }
        
        categoryMapper.deleteById(id);
    }
    
    @Override
    @Transactional
    public void changeStatus(Long id, Integer status) {
        EquipmentCategory category = categoryMapper.selectById(id);
        if (category == null) {
            throw new BusinessException("分类不存在");
        }
        category.setStatus(status);
        categoryMapper.update(category);
    }
    
    /**
     * 检查循环引用（防止将父分类设置为自己的子分类）
     */
    private void checkCircularReference(Long categoryId, Long parentId) {
        EquipmentCategory parent = categoryMapper.selectById(parentId);
        if (parent == null) {
            return;
        }
        
        // 如果父分类的父分类是当前分类，则形成循环
        if (categoryId.equals(parent.getParentId())) {
            throw new BusinessException("不能将父分类设置为自己的子分类，会造成循环引用");
        }
        
        // 递归检查父分类的父分类
        if (parent.getParentId() != null && parent.getParentId() > 0) {
            checkCircularReference(categoryId, parent.getParentId());
        }
    }
    
    private EquipmentCategoryDTO convertToDTO(EquipmentCategory category) {
        EquipmentCategoryDTO dto = new EquipmentCategoryDTO();
        BeanUtils.copyProperties(category, dto);
        return dto;
    }
}

