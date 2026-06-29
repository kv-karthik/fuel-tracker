export interface ValidationResult {
  isValid: boolean;
  error?: string;
}

// Validate that a number is positive
export function validatePositiveNumber(value: string, fieldName: string): ValidationResult {
  const num = Number(value);
  if (isNaN(num)) {
    return { isValid: false, error: `${fieldName} must be a valid number` };
  }
  if (num <= 0) {
    return { isValid: false, error: `${fieldName} must be positive` };
  }
  return { isValid: true };
}

// Validate date is not in the future
export function validateDate(dateString: string): ValidationResult {
  const selectedDate = new Date(dateString);
  const today = new Date();
  today.setHours(23, 59, 59, 999); // End of today
  
  if (selectedDate > today) {
    return { isValid: false, error: "Date cannot be in the future" };
  }
  return { isValid: true };
}

// Validate cost per liter is reasonable (between ₹80 and ₹150)
export function validateCostPerLiter(liters: string, cost: string): ValidationResult {
  const l = Number(liters);
  const c = Number(cost);
  
  if (l <= 0 || c <= 0) {
    return { isValid: true }; // Skip if values not entered yet
  }
  
  const costPerLiter = c / l;
  
  if (costPerLiter < 80) {
    return { 
      isValid: false, 
      error: `Cost per liter (₹${costPerLiter.toFixed(2)}) seems too low. Please check your values.` 
    };
  }
  
  if (costPerLiter > 150) {
    return { 
      isValid: false, 
      error: `Cost per liter (₹${costPerLiter.toFixed(2)}) seems too high. Please check your values.` 
    };
  }
  
  return { isValid: true };
}

// Validate odometer reading is reasonable
export function validateOdometer(value: string): ValidationResult {
  const num = Number(value);
  
  if (isNaN(num)) {
    return { isValid: false, error: "Odometer reading must be a valid number" };
  }
  
  if (num < 0) {
    return { isValid: false, error: "Odometer reading cannot be negative" };
  }
  
  if (num > 999999) {
    return { isValid: false, error: "Odometer reading seems too high" };
  }
  
  return { isValid: true };
}

// Validate odometer against chronological order
export function validateOdometerChronology(
  newOdometer: number,
  newDate: string,
  existingFills: Array<{ odometer: number; date: string }>
): ValidationResult {
  if (existingFills.length === 0) {
    return { isValid: true };
  }

  // Sort fills by date
  const sortedFills = [...existingFills].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const newDateTime = new Date(newDate).getTime();

  // Find fills that come before and after the new entry
  const fillsBefore = sortedFills.filter((f) => new Date(f.date).getTime() < newDateTime);
  const fillsAfter = sortedFills.filter((f) => new Date(f.date).getTime() > newDateTime);

  // Check if odometer is greater than all previous fills
  if (fillsBefore.length > 0) {
    const maxPreviousOdometer = Math.max(...fillsBefore.map((f) => f.odometer));
    if (newOdometer < maxPreviousOdometer) {
      return {
        isValid: false,
        error: `Odometer cannot be ${newOdometer} km when a previous fill on an earlier date shows ${maxPreviousOdometer} km`,
      };
    }
  }

  // Check if odometer is less than all future fills
  if (fillsAfter.length > 0) {
    const minFutureOdometer = Math.min(...fillsAfter.map((f) => f.odometer));
    if (newOdometer > minFutureOdometer) {
      return {
        isValid: false,
        error: `Odometer cannot be ${newOdometer} km when a later fill shows ${minFutureOdometer} km`,
      };
    }
  }

  return { isValid: true };
}

// Validate liters (typically 0.1 to 25 liters for bikes)
export function validateLiters(value: string): ValidationResult {
  const num = Number(value);
  
  if (isNaN(num)) {
    return { isValid: false, error: "Liters must be a valid number" };
  }
  
  if (num <= 0) {
    return { isValid: false, error: "Liters must be positive" };
  }
  
  if (num > 30) {
    return { isValid: false, error: "Liters seems too high for a bike. Please check." };
  }
  
  return { isValid: true };
}

// Validate cost
export function validateCost(value: string): ValidationResult {
  const num = Number(value);
  
  if (isNaN(num)) {
    return { isValid: false, error: "Cost must be a valid number" };
  }
  
  if (num <= 0) {
    return { isValid: false, error: "Cost must be positive" };
  }
  
  if (num > 5000) {
    return { isValid: false, error: "Cost seems too high. Please check." };
  }
  
  return { isValid: true };
}
