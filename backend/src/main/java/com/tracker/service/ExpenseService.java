package com.tracker.service;

import com.tracker.entity.Expense;
import com.tracker.entity.User;
import com.tracker.exception.ResourceNotFoundException;
import com.tracker.repository.ExpenseRepository;
import com.tracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    public List<Expense> filterExpenses(Long userId, String title, Long categoryId, LocalDate startDate, LocalDate endDate) {
        return expenseRepository.filterExpenses(userId, title, categoryId, startDate, endDate);
    }

    public Expense getExpenseById(Long id) {
        return expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with ID: " + id));
    }

    public Expense createExpense(Expense expense, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));
        expense.setUser(user);
        if (expense.getCategory() != null && expense.getCategory().getName() != null) {
            expense.setCategoryName(expense.getCategory().getName());
        }
        return expenseRepository.save(expense);
    }

    public Expense updateExpense(Long id, Expense expenseDetails, Long userId) {
        Expense existingExpense = getExpenseById(id);
        existingExpense.setTitle(expenseDetails.getTitle());
        existingExpense.setAmount(expenseDetails.getAmount());
        existingExpense.setExpenseDate(expenseDetails.getExpenseDate());
        existingExpense.setDescription(expenseDetails.getDescription());
        existingExpense.setCategory(expenseDetails.getCategory());
        if (expenseDetails.getCategory() != null && expenseDetails.getCategory().getName() != null) {
            existingExpense.setCategoryName(expenseDetails.getCategory().getName());
        }
        return expenseRepository.save(existingExpense);
    }

    public void deleteExpense(Long id) {
        Expense expense = getExpenseById(id);
        expenseRepository.delete(expense);
    }

    public Map<String, Object> getDashboardData(Long userId) {
        BigDecimal total = expenseRepository.getTotalExpenses(userId);
        BigDecimal highest = expenseRepository.getHighestExpense(userId);
        BigDecimal lowest = expenseRepository.getLowestExpense(userId);
        List<Map<String, Object>> rawCategoryWise = expenseRepository.getCategoryWiseExpenses(userId);

        // Normalize key names from SQL query response to prevent casing mismatches in React
        List<Map<String, Object>> categoryWise = new ArrayList<>();
        if (rawCategoryWise != null) {
            for (Map<String, Object> row : rawCategoryWise) {
                Map<String, Object> cleanRow = new HashMap<>();

                Object catName = row.get("categoryName");
                if (catName == null) catName = row.get("CATEGORYNAME");
                if (catName == null) catName = row.get("category_name");
                if (catName == null) catName = "Uncategorized";

                Object totalAmt = row.get("total");
                if (totalAmt == null) totalAmt = row.get("TOTAL");
                if (totalAmt == null) totalAmt = BigDecimal.ZERO;

                cleanRow.put("categoryName", catName.toString());
                cleanRow.put("totalAmount", totalAmt);
                categoryWise.add(cleanRow);
            }
        }

        Map<String, Object> dashboard = new HashMap<>();
        BigDecimal finalTotal = total != null ? total : BigDecimal.ZERO;
        dashboard.put("totalSpending", finalTotal);
        dashboard.put("total", finalTotal); // Fallback key
        dashboard.put("highestExpense", highest != null ? highest : BigDecimal.ZERO);
        dashboard.put("lowestExpense", lowest != null ? lowest : BigDecimal.ZERO);
        dashboard.put("categoryWiseBreakdown", categoryWise);

        return dashboard;
    }

    public List<Map<String, Object>> getMonthlyReport(Long userId) {
        return expenseRepository.getMonthlyReports(userId);
    }
}