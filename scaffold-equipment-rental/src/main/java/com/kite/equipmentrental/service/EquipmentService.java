package com.kite.equipmentrental.service;

import com.kite.common.util.PageResult;
import com.kite.equipmentrental.dto.EquipmentCreateRequest;
import com.kite.equipmentrental.dto.EquipmentDTO;
import com.kite.equipmentrental.dto.EquipmentPageRequest;

import java.time.LocalDate;
import java.util.List;

public interface EquipmentService {
    
    PageResult<EquipmentDTO> pageEquipments(EquipmentPageRequest request);
    
    EquipmentDTO getEquipmentDetail(Long id);
    
    void createEquipment(EquipmentCreateRequest request);
    
    void updateEquipment(Long id, EquipmentCreateRequest request);
    
    void deleteEquipment(Long id);
    
    void updateEquipmentStatus(Long id, String status, Long orderId);
    
    /**
     * 检查设备在指定日期范围内是否可用
     */
    boolean checkAvailability(Long equipmentId, LocalDate startDate, LocalDate endDate);
    
    /**
     * 获取可用设备列表
     */
    List<EquipmentDTO> getAvailableEquipments(LocalDate startDate, LocalDate endDate, Long categoryId);
}

