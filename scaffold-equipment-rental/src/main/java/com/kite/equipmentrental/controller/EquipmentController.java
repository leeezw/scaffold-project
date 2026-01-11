package com.kite.equipmentrental.controller;

import com.kite.authenticator.annotation.RequiresPermissions;
import com.kite.common.annotation.OperationLog;
import com.kite.common.response.Result;
import com.kite.common.util.PageResult;
import com.kite.equipmentrental.dto.EquipmentCreateRequest;
import com.kite.equipmentrental.dto.EquipmentDTO;
import com.kite.equipmentrental.dto.EquipmentPageRequest;
import com.kite.equipmentrental.service.EquipmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.time.LocalDate;
import java.util.List;

@Tag(name = "设备管理")
@RestController
@RequestMapping("/api/equipments")
@Validated
public class EquipmentController {
    
    private final EquipmentService equipmentService;
    
    public EquipmentController(EquipmentService equipmentService) {
        this.equipmentService = equipmentService;
    }
    
    @Operation(summary = "设备分页查询")
    @RequiresPermissions({"equipment:list", "*:*:*"})
    @GetMapping("/page")
    public Result<PageResult<EquipmentDTO>> pageEquipments(EquipmentPageRequest request) {
        return Result.success(equipmentService.pageEquipments(request));
    }
    
    @Operation(summary = "设备详情")
    @RequiresPermissions({"equipment:detail", "*:*:*"})
    @GetMapping("/{id}")
    public Result<EquipmentDTO> getEquipment(@PathVariable Long id) {
        return Result.success(equipmentService.getEquipmentDetail(id));
    }
    
    @Operation(summary = "创建设备")
    @RequiresPermissions({"equipment:create", "*:*:*"})
    @PostMapping
    @OperationLog(module = "设备管理", operationType = "新增", description = "创建设备")
    public Result<Void> createEquipment(@RequestBody @Valid EquipmentCreateRequest request) {
        equipmentService.createEquipment(request);
        return Result.success();
    }
    
    @Operation(summary = "更新设备")
    @RequiresPermissions({"equipment:update", "*:*:*"})
    @PutMapping("/{id}")
    @OperationLog(module = "设备管理", operationType = "修改", description = "更新设备")
    public Result<Void> updateEquipment(@PathVariable Long id, 
                                       @RequestBody @Valid EquipmentCreateRequest request) {
        equipmentService.updateEquipment(id, request);
        return Result.success();
    }
    
    @Operation(summary = "删除设备")
    @RequiresPermissions({"equipment:delete", "*:*:*"})
    @DeleteMapping("/{id}")
    @OperationLog(module = "设备管理", operationType = "删除", description = "删除设备")
    public Result<Void> deleteEquipment(@PathVariable Long id) {
        equipmentService.deleteEquipment(id);
        return Result.success();
    }
    
    @Operation(summary = "修改设备状态")
    @RequiresPermissions({"equipment:status", "*:*:*"})
    @PutMapping("/{id}/status")
    @OperationLog(module = "设备管理", operationType = "修改", description = "修改设备状态")
    public Result<Void> updateEquipmentStatus(@PathVariable Long id,
                                             @RequestParam String status,
                                             @RequestParam(required = false) Long orderId) {
        equipmentService.updateEquipmentStatus(id, status, orderId);
        return Result.success();
    }
    
    @Operation(summary = "检查设备可用性")
    @RequiresPermissions({"equipment:list", "*:*:*"})
    @GetMapping("/{id}/availability")
    public Result<Boolean> checkAvailability(@PathVariable Long id,
                                             @RequestParam LocalDate startDate,
                                             @RequestParam LocalDate endDate) {
        return Result.success(equipmentService.checkAvailability(id, startDate, endDate));
    }
    
    @Operation(summary = "获取可用设备列表")
    @RequiresPermissions({"equipment:list", "*:*:*"})
    @GetMapping("/available")
    public Result<List<EquipmentDTO>> getAvailableEquipments(@RequestParam LocalDate startDate,
                                                              @RequestParam LocalDate endDate,
                                                              @RequestParam(required = false) Long categoryId) {
        return Result.success(equipmentService.getAvailableEquipments(startDate, endDate, categoryId));
    }
}

