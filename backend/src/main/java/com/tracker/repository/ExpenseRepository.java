package com.tracker.repository;

import com.tracker.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    List<Expense> findByUserId(Long userId);

    // PostgreSQL safe filter query using explicit CASTs to prevent untyped parameter errors
    @Query("SELECT e FROM Expense e LEFT JOIN e.category c WHERE e.user.id = :userId " +
            "AND (CAST(:title AS string) IS NULL OR :title = '' OR LOWER(e.title) LIKE LOWER(CONCAT('%', :title, '%'))) " +
            "AND (CAST(:categoryId AS long) IS NULL OR c.id = :categoryId) " +
            "AND (CAST(:startDate AS date) IS NULL OR e.expenseDate >= :startDate) " +
            "AND (CAST(:endDate AS date) IS NULL OR e.expenseDate <= :endDate) " +
            "ORDER BY e.expenseDate DESC, e.id DESC")
    List<Expense> filterExpenses(
            @Param("userId") Long userId,
            @Param("title") String title,
            @Param("categoryId") Long categoryId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate
    );

    @Modifying
    @Query("UPDATE Expense e SET e.categoryName = :categoryName, e.category = null WHERE e.category.id = :categoryId")
    void unsetCategoryByCategoryId(@Param("categoryId") Long categoryId, @Param("categoryName") String categoryName);

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.user.id = :userId")
    BigDecimal getTotalExpenses(@Param("userId") Long userId);

    @Query("SELECT MAX(e.amount) FROM Expense e WHERE e.user.id = :userId")
    BigDecimal getHighestExpense(@Param("userId") Long userId);

    @Query("SELECT MIN(e.amount) FROM Expense e WHERE e.user.id = :userId")
    BigDecimal getLowestExpense(@Param("userId") Long userId);

    @Query("SELECT COALESCE(c.name, e.categoryName, 'Uncategorized') AS categoryName, SUM(e.amount) AS total " +
            "FROM Expense e LEFT JOIN e.category c WHERE e.user.id = :userId " +
            "GROUP BY COALESCE(c.name, e.categoryName, 'Uncategorized')")
    List<Map<String, Object>> getCategoryWiseExpenses(@Param("userId") Long userId);

    @Query(value = "SELECT TO_CHAR(e.expense_date, 'YYYY-MM') as \"month\", COALESCE(SUM(e.amount), 0) as \"total\" " +
            "FROM expense e WHERE e.user_id = :userId " +
            "GROUP BY TO_CHAR(e.expense_date, 'YYYY-MM') ORDER BY \"month\" DESC", nativeQuery = true)
    List<Map<String, Object>> getMonthlyReports(@Param("userId") Long userId);
}