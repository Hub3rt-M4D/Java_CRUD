package com.accredea.todo.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;


public record TodoRequest(
        @NotBlank(message = "title must not be blank")
        @Size(max = 255, message = "title must be at most 255 characters")
        String title,

        @Size(max = 2000, message = "description must be at most 2000 characters")
        String description,

        boolean completed
) {
}
