package com.tracker.repository;

import com.tracker.entity.Expense;
import org.springframework.data.jpa.domain.Specification;
import java.time.LocalDate;

public class ExpenseSpecification {

    public static Specification<Expense> hasTitle(String title) { // [cite: 41]
        return (root, query, cb) -> title == null ? null : cb.like(cb.lower(root.get("title")), "%" + title.toLowerCase() + "%");
    }

    public static Specification<Expense> hasCategory(Long categoryId) { // [cite: 42]
        return (root, query, cb) -> categoryId == null ? null : cb.equal(root.get("category").get("id"), categoryId);
    }

    public static Specification<Expense> isBetween(LocalDate start, LocalDate end) { // [cite: 43, 44]
        return (root, query, cb) -> {
            if (start == null && end == null) return null;
            if (start != null && end == null) return cb.greaterThanOrEqualTo(root.get("expenseDate"), start);
            if (start == null) return cb.lessThanOrEqualTo(root.get("expenseDate"), end);
            return cb.between(root.get("expenseDate"), start, end);
        };
    }
}