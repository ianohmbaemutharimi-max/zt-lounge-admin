import { describe, it, expect } from "vitest";
import { ServiceSchema } from "@/lib/validation/schemas/services";

describe("ServiceSchema", () => {
  it("should validate positive numeric prices", () => {
    // Valid cases
    expect(ServiceSchema.parse({ 
      name: "Test", 
      description: "Test description",
      price: "0",
      duration_minutes: 60
    })).toEqual({
      name: "Test",
      description: "Test description",
      price: 0,
      duration_minutes: 60,
      is_active: true,
      is_featured: false,
      display_order: 0,
    });
    
    expect(ServiceSchema.parse({ 
      name: "Test", 
      description: "Test description",
      price: "10.50",
      duration_minutes: 30
    })).toEqual({
      name: "Test",
      description: "Test description",
      price: 10.5,
      duration_minutes: 30,
      is_active: true,
      is_featured: false,
      display_order: 0,
    });
    
    expect(ServiceSchema.parse({ 
      name: "Test", 
      description: "Test description",
      price: "100",
      duration_minutes: 120
    })).toEqual({
      name: "Test",
      description: "Test description",
      price: 100,
      duration_minutes: 120,
      is_active: true,
      is_featured: false,
      display_order: 0,
    });
  });
  
  it("should reject negative prices", () => {
    expect(() => ServiceSchema.parse({ 
      name: "Test", 
      description: "Test description",
      price: "-10",
      duration_minutes: 60
    })).toThrow();
  });
  
  it("should reject non-numeric prices", () => {
    expect(() => ServiceSchema.parse({ 
      name: "Test", 
      description: "Test description",
      price: "abc",
      duration_minutes: 60
    })).toThrow();
    expect(() => ServiceSchema.parse({ 
      name: "Test", 
      description: "Test description",
      price: "10.50.25",
      duration_minutes: 60
    })).toThrow();
  });
});