package io.github.aedevrez.ademflix.movie;

import jakarta.validation.Constraint;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import jakarta.validation.Payload;
import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.time.Year;

// A custom Bean Validation rule: @Max needs a fixed number, but "next year" changes every January.
@Target(ElementType.FIELD)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = NotAfterNextYear.Validator.class)
@interface NotAfterNextYear {

    String message() default "must not be later than next year";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};

    class Validator implements ConstraintValidator<NotAfterNextYear, Integer> {

        @Override
        public boolean isValid(Integer year, ConstraintValidatorContext context) {
            // A missing year is @NotNull's job; each rule checks one thing.
            return year == null || year <= Year.now().getValue() + 1;
        }
    }
}
