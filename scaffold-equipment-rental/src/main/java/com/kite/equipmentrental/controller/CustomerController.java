package com.kite.equipmentrental.controller;

import com.kite.authenticator.annotation.RequiresPermissions;
import com.kite.common.annotation.OperationLog;
import com.kite.common.response.Result;
import com.kite.common.util.PageResult;
import com.kite.equipmentrental.dto.CustomerDTO;
import com.kite.equipmentrental.service.CustomerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;

@Tag(name = "客户管理")
@RestController
@RequestMapping("/api/customers")
@Validated
public class CustomerController {
    
    private final CustomerService customerService;
    
    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }
    
    @Operation(summary = "客户分页查询")
    @RequiresPermissions({"customer:list", "*:*:*"})
    @GetMapping("/page")
    public Result<PageResult<CustomerDTO>> pageCustomers(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String creditLevel,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize) {
        return Result.success(customerService.pageCustomers(keyword, type, creditLevel, page, pageSize));
    }
    
    @Operation(summary = "客户详情")
    @RequiresPermissions({"customer:list", "*:*:*"})
    @GetMapping("/{id}")
    public Result<CustomerDTO> getCustomer(@PathVariable Long id) {
        return Result.success(customerService.getCustomerDetail(id));
    }
    
    @Operation(summary = "创建客户")
    @RequiresPermissions({"customer:create", "*:*:*"})
    @PostMapping
    @OperationLog(module = "客户管理", operationType = "新增", description = "创建客户")
    public Result<Void> createCustomer(@RequestBody @Valid CustomerDTO customer) {
        customerService.createCustomer(customer);
        return Result.success();
    }
    
    @Operation(summary = "更新客户")
    @RequiresPermissions({"customer:update", "*:*:*"})
    @PutMapping("/{id}")
    @OperationLog(module = "客户管理", operationType = "修改", description = "更新客户")
    public Result<Void> updateCustomer(@PathVariable Long id, @RequestBody @Valid CustomerDTO customer) {
        customerService.updateCustomer(id, customer);
        return Result.success();
    }
    
    @Operation(summary = "删除客户")
    @RequiresPermissions({"customer:delete", "*:*:*"})
    @DeleteMapping("/{id}")
    @OperationLog(module = "客户管理", operationType = "删除", description = "删除客户")
    public Result<Void> deleteCustomer(@PathVariable Long id) {
        customerService.deleteCustomer(id);
        return Result.success();
    }
}

