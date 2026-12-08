package com.chickenfun.order.repository;

import com.chickenfun.order.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, String> {
    List<Expense> findAllByOrderByExpenseDateDescCreatedAtDesc();
}
