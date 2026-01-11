package com.kite.equipmentrental.service.impl;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.kite.common.exception.BusinessException;
import com.kite.common.util.PageResult;
import com.kite.equipmentrental.dto.EquipmentCreateRequest;
import com.kite.equipmentrental.dto.EquipmentDTO;
import com.kite.equipmentrental.dto.EquipmentPageRequest;
import com.kite.equipmentrental.entity.Equipment;
import com.kite.equipmentrental.entity.EquipmentCategory;
import com.kite.equipmentrental.mapper.EquipmentMapper;
import com.kite.equipmentrental.mapper.EquipmentCategoryMapper;
import com.kite.equipmentrental.mapper.EquipmentStatusLogMapper;
import com.kite.equipmentrental.mapper.RentalOrderMapper;
import com.kite.equipmentrental.service.EquipmentService;
import com.kite.authenticator.context.LoginUserContext;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EquipmentServiceImpl implements EquipmentService {
    
    @Autowired
    private EquipmentMapper equipmentMapper;
    
    @Autowired
    private EquipmentCategoryMapper categoryMapper;
    
    @Autowired
    private EquipmentStatusLogMapper statusLogMapper;
    
    @Autowired
    private RentalOrderMapper rentalOrderMapper;
    
    @Override
    public PageResult<EquipmentDTO> pageEquipments(EquipmentPageRequest request) {
        int page = request.getPage() != null && request.getPage() > 0 ? request.getPage() : 1;
        int pageSize = request.getPageSize() != null && request.getPageSize() > 0 ? request.getPageSize() : 10;
        int offset = (page - 1) * pageSize;
        
        List<Equipment> list = equipmentMapper.selectPage(
            request.getKeyword(),
            request.getCategoryId(),
            request.getStatus(),
            request.getCurrentStatus(),
            offset,
            pageSize
        );
        
        long total = equipmentMapper.count(
            request.getKeyword(),
            request.getCategoryId(),
            request.getStatus(),
            request.getCurrentStatus()
        );
        
        List<EquipmentDTO> dtoList = list.stream().map(this::convertToDTO).collect(Collectors.toList());
        
        return PageResult.of(dtoList, total, page, pageSize);
    }
    
    @Override
    public EquipmentDTO getEquipmentDetail(Long id) {
        Equipment equipment = equipmentMapper.selectById(id);
        if (equipment == null) {
            throw new BusinessException("设备不存在");
        }
        return convertToDTO(equipment);
    }
    
    @Override
    @Transactional
    public void createEquipment(EquipmentCreateRequest request) {
        Equipment equipment = new Equipment();
        BeanUtils.copyProperties(request, equipment);
        equipment.setCurrentStatus("AVAILABLE");
        equipment.setStatus(1);
        
        if (request.getImages() != null && !request.getImages().isEmpty()) {
            try {
                ObjectMapper objectMapper = new ObjectMapper();
                equipment.setImages(objectMapper.writeValueAsString(request.getImages()));
            } catch (Exception e) {
                // 忽略JSON序列化错误
            }
        }
        
        equipmentMapper.insert(equipment);
    }
    
    @Override
    @Transactional
    public void updateEquipment(Long id, EquipmentCreateRequest request) {
        Equipment equipment = equipmentMapper.selectById(id);
        if (equipment == null) {
            throw new BusinessException("设备不存在");
        }
        
        BeanUtils.copyProperties(request, equipment, "id", "currentStatus", "status");
        
        if (request.getImages() != null) {
            try {
                ObjectMapper objectMapper = new ObjectMapper();
                equipment.setImages(objectMapper.writeValueAsString(request.getImages()));
            } catch (Exception e) {
                // 忽略JSON序列化错误
            }
        }
        
        equipmentMapper.update(equipment);
    }
    
    @Override
    @Transactional
    public void deleteEquipment(Long id) {
        Equipment equipment = equipmentMapper.selectById(id);
        if (equipment == null) {
            throw new BusinessException("设备不存在");
        }
        
        if ("RENTED".equals(equipment.getCurrentStatus())) {
            throw new BusinessException("设备正在租赁中，无法删除");
        }
        
        equipmentMapper.deleteById(id);
    }
    
    @Override
    @Transactional
    public void updateEquipmentStatus(Long id, String status, Long orderId) {
        Equipment equipment = equipmentMapper.selectById(id);
        if (equipment == null) {
            throw new BusinessException("设备不存在");
        }
        
        String oldStatus = equipment.getCurrentStatus();
        equipment.setCurrentStatus(status);
        equipmentMapper.updateStatus(id, status);
        
        // 记录状态变更日志
        // EquipmentStatusLog log = new EquipmentStatusLog();
        // log.setEquipmentId(id);
        // log.setOldStatus(oldStatus);
        // log.setNewStatus(status);
        // log.setOrderId(orderId);
        // log.setOperatorId(LoginUserContext.getUserId());
        // statusLogMapper.insert(log);
    }
    
    @Override
    public boolean checkAvailability(Long equipmentId, LocalDate startDate, LocalDate endDate) {
        List<com.kite.equipmentrental.entity.RentalOrder> conflictingOrders = 
            rentalOrderMapper.selectConflictingOrders(equipmentId, startDate, endDate, null);
        
        return conflictingOrders.isEmpty();
    }
    
    @Override
    public List<EquipmentDTO> getAvailableEquipments(LocalDate startDate, LocalDate endDate, Long categoryId) {
        List<Equipment> equipments = equipmentMapper.selectAvailableEquipments(categoryId, startDate, endDate);
        return equipments.stream().map(this::convertToDTO).collect(Collectors.toList());
    }
    
    private EquipmentDTO convertToDTO(Equipment equipment) {
        EquipmentDTO dto = new EquipmentDTO();
        BeanUtils.copyProperties(equipment, dto);
        
        if (equipment.getCategoryId() != null) {
            EquipmentCategory category = categoryMapper.selectById(equipment.getCategoryId());
            if (category != null) {
                dto.setCategoryName(category.getName());
            }
        }
        
        if (equipment.getImages() != null && !equipment.getImages().isEmpty()) {
            try {
                ObjectMapper objectMapper = new ObjectMapper();
                dto.setImages(objectMapper.readValue(equipment.getImages(), new TypeReference<List<String>>() {}));
            } catch (Exception e) {
                // 忽略解析错误
            }
        }
        
        return dto;
    }
}

