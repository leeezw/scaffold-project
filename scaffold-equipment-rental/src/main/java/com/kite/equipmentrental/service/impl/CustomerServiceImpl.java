package com.kite.equipmentrental.service.impl;

import com.kite.common.exception.BusinessException;
import com.kite.common.util.PageResult;
import com.kite.equipmentrental.dto.CustomerDTO;
import com.kite.equipmentrental.entity.Customer;
import com.kite.equipmentrental.mapper.CustomerMapper;
import com.kite.equipmentrental.service.CustomerService;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CustomerServiceImpl implements CustomerService {
    
    @Autowired
    private CustomerMapper customerMapper;
    
    @Override
    public PageResult<CustomerDTO> pageCustomers(String keyword, String type, String creditLevel,
                                                 Integer page, Integer pageSize) {
        int pageNum = page != null && page > 0 ? page : 1;
        int pageSizeNum = pageSize != null && pageSize > 0 ? pageSize : 10;
        int offset = (pageNum - 1) * pageSizeNum;
        
        List<Customer> list = customerMapper.selectPage(keyword, type, creditLevel, offset, pageSizeNum);
        long total = customerMapper.count(keyword, type, creditLevel);
        
        List<CustomerDTO> dtoList = list.stream().map(this::convertToDTO).collect(Collectors.toList());
        
        return PageResult.of(dtoList, total, pageNum, pageSizeNum);
    }
    
    @Override
    public CustomerDTO getCustomerDetail(Long id) {
        Customer customer = customerMapper.selectById(id);
        if (customer == null) {
            throw new BusinessException("客户不存在");
        }
        return convertToDTO(customer);
    }
    
    @Override
    @Transactional
    public void createCustomer(CustomerDTO dto) {
        // 检查手机号是否已存在
        Customer existing = customerMapper.selectByPhone(dto.getPhone());
        if (existing != null) {
            throw new BusinessException("该手机号已存在");
        }
        
        Customer customer = new Customer();
        BeanUtils.copyProperties(dto, customer);
        customer.setStatus(1);
        customer.setDeposit(dto.getDeposit() != null ? dto.getDeposit() : java.math.BigDecimal.ZERO);
        
        customerMapper.insert(customer);
    }
    
    @Override
    @Transactional
    public void updateCustomer(Long id, CustomerDTO dto) {
        Customer customer = customerMapper.selectById(id);
        if (customer == null) {
            throw new BusinessException("客户不存在");
        }
        
        // 检查手机号是否被其他客户使用
        Customer existing = customerMapper.selectByPhone(dto.getPhone());
        if (existing != null && !existing.getId().equals(id)) {
            throw new BusinessException("该手机号已被其他客户使用");
        }
        
        BeanUtils.copyProperties(dto, customer, "id");
        customerMapper.update(customer);
    }
    
    @Override
    @Transactional
    public void deleteCustomer(Long id) {
        Customer customer = customerMapper.selectById(id);
        if (customer == null) {
            throw new BusinessException("客户不存在");
        }
        customerMapper.deleteById(id);
    }
    
    @Override
    public CustomerDTO getByPhone(String phone) {
        Customer customer = customerMapper.selectByPhone(phone);
        return customer != null ? convertToDTO(customer) : null;
    }
    
    private CustomerDTO convertToDTO(Customer customer) {
        CustomerDTO dto = new CustomerDTO();
        BeanUtils.copyProperties(customer, dto);
        return dto;
    }
}

