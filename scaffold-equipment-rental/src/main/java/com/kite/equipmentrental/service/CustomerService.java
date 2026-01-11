package com.kite.equipmentrental.service;

import com.kite.common.util.PageResult;
import com.kite.equipmentrental.dto.CustomerDTO;

import java.util.List;

public interface CustomerService {
    
    PageResult<CustomerDTO> pageCustomers(String keyword, String type, String creditLevel, 
                                         Integer page, Integer pageSize);
    
    CustomerDTO getCustomerDetail(Long id);
    
    void createCustomer(CustomerDTO customer);
    
    void updateCustomer(Long id, CustomerDTO customer);
    
    void deleteCustomer(Long id);
    
    CustomerDTO getByPhone(String phone);
}

