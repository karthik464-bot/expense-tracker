package com.tracker.service;

import com.tracker.entity.Category;
import com.tracker.entity.User;
import com.tracker.exception.ResourceNotFoundException;
import com.tracker.repository.CategoryRepository;
import com.tracker.repository.ExpenseRepository;
import com.tracker.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final ExpenseRepository expenseRepository;

    public List<Category> getAllCategories(Long userId) {
        return categoryRepository.findByUserIdOrderByIdAsc(userId);
    }

    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + id));
    }

    public Category createCategory(Category category, Long userId) {
        if (categoryRepository.existsByNameAndUserId(category.getName(), userId)) {
            throw new IllegalArgumentException("Category '" + category.getName() + "' already exists in your account.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with ID: " + userId));

        category.setUser(user);
        return categoryRepository.save(category);
    }

    public Category updateCategory(Long id, Category categoryDetails, Long userId) {
        Category category = getCategoryById(id);

        if (categoryRepository.existsByNameAndUserIdAndIdNot(categoryDetails.getName(), userId, id)) {
            throw new IllegalArgumentException("Category '" + categoryDetails.getName() + "' already exists in your account.");
        }

        category.setName(categoryDetails.getName());
        return categoryRepository.save(category);
    }

    @Transactional
    public void deleteCategory(Long id) {
        Category category = getCategoryById(id);

        // 1. Snapshot the category name and set category_id to NULL on all expenses
        expenseRepository.unsetCategoryByCategoryId(id, category.getName());

        // 2. Delete only the category entity
        categoryRepository.delete(category);
    }
}