package com.kite.equipmentrental.controller;

import com.kite.authenticator.annotation.RequiresPermissions;
import com.kite.common.annotation.OperationLog;
import com.kite.common.response.Result;
import com.kite.common.util.PageResult;
import com.kite.equipmentrental.dto.RentalOrderCreateRequest;
import com.kite.equipmentrental.dto.RentalOrderDTO;
import com.kite.equipmentrental.service.RentalOrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.math.BigDecimal;
import java.time.LocalDate;

@Tag(name = "租赁订单管理")
@RestController
@RequestMapping("/api/rental-orders")
@Validated
public class RentalOrderController {
    
    private final RentalOrderService rentalOrderService;
    
    public RentalOrderController(RentalOrderService rentalOrderService) {
        this.rentalOrderService = rentalOrderService;
    }
    
    @Operation(summary = "订单分页查询")
    @RequiresPermissions({"rental:list", "*:*:*"})
    @GetMapping("/page")
    public Result<PageResult<RentalOrderDTO>> pageOrders(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Long customerId,
            @RequestParam(required = false) String orderStatus,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate,
            @RequestParam(defaultValue = "1") Integer page,
            @RequestParam(defaultValue = "10") Integer pageSize) {
        return Result.success(rentalOrderService.pageOrders(keyword, customerId, orderStatus, 
            startDate, endDate, page, pageSize));
    }
    
    @Operation(summary = "订单详情")
    @RequiresPermissions({"rental:list", "*:*:*"})
    @GetMapping("/{id}")
    public Result<RentalOrderDTO> getOrder(@PathVariable Long id) {
        return Result.success(rentalOrderService.getOrderDetail(id));
    }
    
    @Operation(summary = "创建订单")
    @RequiresPermissions({"rental:create", "*:*:*"})
    @PostMapping
    @OperationLog(module = "租赁订单", operationType = "新增", description = "创建租赁订单")
    public Result<RentalOrderDTO> createOrder(@RequestBody @Valid RentalOrderCreateRequest request) {
        return Result.success(rentalOrderService.createOrder(request));
    }
    
    @Operation(summary = "确认订单")
    @RequiresPermissions({"rental:confirm", "*:*:*"})
    @PutMapping("/{id}/confirm")
    @OperationLog(module = "租赁订单", operationType = "修改", description = "确认订单")
    public Result<Void> confirmOrder(@PathVariable Long id) {
        rentalOrderService.confirmOrder(id);
        return Result.success();
    }
    
    @Operation(summary = "归还订单")
    @RequiresPermissions({"rental:return", "*:*:*"})
    @PutMapping("/{id}/return")
    @OperationLog(module = "租赁订单", operationType = "修改", description = "归还订单")
    public Result<Void> returnOrder(@PathVariable Long id,
                                   @RequestParam LocalDate actualReturnDate,
                                   @RequestParam(required = false, defaultValue = "0") BigDecimal damageFee,
                                   @RequestParam(required = false) String remark) {
        rentalOrderService.returnOrder(id, actualReturnDate, damageFee, remark);
        return Result.success();
    }
    
    @Operation(summary = "取消订单")
    @RequiresPermissions({"rental:cancel", "*:*:*"})
    @PutMapping("/{id}/cancel")
    @OperationLog(module = "租赁订单", operationType = "修改", description = "取消订单")
    public Result<Void> cancelOrder(@PathVariable Long id,
                                   @RequestParam(required = false) String reason) {
        rentalOrderService.cancelOrder(id, reason);
        return Result.success();
    }
}

