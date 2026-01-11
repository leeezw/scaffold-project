package com.kite.equipmentrental.mapper;

import com.kite.equipmentrental.entity.Customer;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface CustomerMapper {
    
    int insert(Customer customer);
    
    int update(Customer customer);
    
    int deleteById(Long id);
    
    Customer selectById(Long id);
    
    Customer selectByPhone(String phone);
    
    List<Customer> selectPage(@Param("keyword") String keyword,
                              @Param("type") String type,
                              @Param("creditLevel") String creditLevel,
                              @Param("offset") Integer offset,
                              @Param("limit") Integer limit);
    
    long count(@Param("keyword") String keyword,
               @Param("type") String type,
               @Param("creditLevel") String creditLevel);
}

