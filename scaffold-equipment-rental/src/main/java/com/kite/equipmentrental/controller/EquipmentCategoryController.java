package com.kite.equipmentrental.controller;

import com.kite.authenticator.annotation.RequiresPermissions;
import com.kite.common.annotation.OperationLog;
import com.kite.common.response.Result;
import com.kite.equipmentrental.dto.EquipmentCategoryDTO;
import com.kite.equipmentrental.service.EquipmentCategoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.List;

@Tag(name = "设备分类管理")
@RestController
@RequestMapping("/api/equipment-categories")
@Validated
public class EquipmentCategoryController {
    
    private final EquipmentCategoryService categoryService;
    
    public EquipmentCategoryController(EquipmentCategoryService categoryService) {
        this.categoryService = categoryService;
    }
    
    @Operation(summary = "获取所有分类")
    @RequiresPermissions({"equipment-category:list", "*:*:*"})
    @GetMapping("/all")
    public Result<List<EquipmentCategoryDTO>> getAllCategories() {
        return Result.success(categoryService.getAllCategories());
    }
    
    @Operation(summary = "获取分类树")
    @RequiresPermissions({"equipment-category:list", "*:*:*"})
    @GetMapping("/tree")
    public Result<List<EquipmentCategoryDTO>> getCategoryTree() {
        return Result.success(categoryService.getCategoryTree());
    }
    
    @Operation(summary = "分类详情")
    @RequiresPermissions({"equipment-category:detail", "*:*:*"})
    @GetMapping("/{id}")
    public Result<EquipmentCategoryDTO> getCategory(@PathVariable Long id) {
        return Result.success(categoryService.getCategoryDetail(id));
    }
    
    @Operation(summary = "创建分类")
    @RequiresPermissions({"equipment-category:create", "*:*:*"})
    @PostMapping
    @OperationLog(module = "设备分类", operationType = "新增", description = "创建设备分类")
    public Result<Void> createCategory(@RequestBody @Valid EquipmentCategoryDTO category) {
        categoryService.createCategory(category);
        return Result.success();
    }
    
    @Operation(summary = "更新分类")
    @RequiresPermissions({"equipment-category:update", "*:*:*"})
    @PutMapping("/{id}")
    @OperationLog(module = "设备分类", operationType = "修改", description = "更新设备分类")
    public Result<Void> updateCategory(@PathVariable Long id, @RequestBody @Valid EquipmentCategoryDTO category) {
        categoryService.updateCategory(id, category);
        return Result.success();
    }
    
    @Operation(summary = "删除分类")
    @RequiresPermissions({"equipment-category:delete", "*:*:*"})
    @DeleteMapping("/{id}")
    @OperationLog(module = "设备分类", operationType = "删除", description = "删除设备分类")
    public Result<Void> deleteCategory(@PathVariable Long id) {
        categoryService.deleteCategory(id);
        return Result.success();
    }
    
    @Operation(summary = "修改分类状态")
    @RequiresPermissions({"equipment-category:status", "*:*:*"})
    @PutMapping("/{id}/status")
    @OperationLog(module = "设备分类", operationType = "修改", description = "修改分类状态")
    public Result<Void> changeStatus(@PathVariable Long id, @RequestParam Integer status) {
        categoryService.changeStatus(id, status);
        return Result.success();
    }
}

