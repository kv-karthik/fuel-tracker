"use client";

import { useState, useRef } from "react";
import { useFuelStore } from "@/lib/store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { FUEL_COMPANIES, FUEL_TYPES } from "@/lib/types";
import { 
  validateDate, 
  validateOdometer,
  validateOdometerChronology,
  validateLiters, 
  validateCost, 
  validateCostPerLiter 
} from "@/lib/validations";
import Link from "next/link";
import { ArrowLeft, Save, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function AddFillPage() {
  const router = useRouter();
  const { vehicles, selectedVehicleId, fills, addFill } = useFuelStore();
  const formRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState({
    vehicleId: selectedVehicleId || "",
    date: new Date().toISOString().split('T')[0],
    odometer: "",
    fuelCompany: "",
    fuelType: "",
    liters: "",
    cost: "",
    isFullTank: false,
    notes: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [costPerLiter, setCostPerLiter] = useState<number | null>(null);

  const scrollToError = () => {
    // Scroll to first error field
    const firstErrorField = Object.keys(errors)[0];
    const element = document.getElementById(firstErrorField);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.focus();
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Clear previous errors
    const newErrors: Record<string, string> = {};

    // Check required fields
    if (!formData.vehicleId) {
      newErrors.vehicle = "Please select a vehicle";
    }

    if (!formData.odometer) {
      newErrors.odometer = "Odometer reading is required";
    }

    if (!formData.liters) {
      newErrors.liters = "Liters is required";
    }

    if (!formData.cost) {
      newErrors.cost = "Cost is required";
    }

    // Validate date
    const dateValidation = validateDate(formData.date);
    if (!dateValidation.isValid) {
      newErrors.date = dateValidation.error!;
    }

    // Validate odometer
    if (formData.odometer) {
      const odometerValidation = validateOdometer(formData.odometer);
      if (!odometerValidation.isValid) {
        newErrors.odometer = odometerValidation.error!;
      } else {
        // Validate odometer chronology
        const vehicleFills = fills.filter(f => f.vehicleId === formData.vehicleId);
        const chronologyValidation = validateOdometerChronology(
          Number(formData.odometer),
          formData.date,
          vehicleFills.map(f => ({ odometer: f.odometer, date: f.date }))
        );
        if (!chronologyValidation.isValid) {
          newErrors.odometer = chronologyValidation.error!;
        }
      }
    }

    // Validate liters
    if (formData.liters) {
      const litersValidation = validateLiters(formData.liters);
      if (!litersValidation.isValid) {
        newErrors.liters = litersValidation.error!;
      }
    }

    // Validate cost
    if (formData.cost) {
      const costValidation = validateCost(formData.cost);
      if (!costValidation.isValid) {
        newErrors.cost = costValidation.error!;
      }
    }

    // Validate cost per liter
    if (formData.liters && formData.cost) {
      const costPerLiterValidation = validateCostPerLiter(formData.liters, formData.cost);
      if (!costPerLiterValidation.isValid) {
        newErrors.costPerLiter = costPerLiterValidation.error!;
      }
    }

    // If there are errors, show them and scroll to first error
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setTimeout(scrollToError, 100);
      return;
    }

    addFill({
      vehicleId: formData.vehicleId,
      date: formData.date,
      odometer: Number(formData.odometer),
      fuelCompany: formData.fuelCompany || "Unknown",
      fuelType: formData.fuelType || "Regular",
      liters: Number(formData.liters),
      cost: Number(formData.cost),
      isFullTank: formData.isFullTank,
      notes: formData.notes || undefined,
    });

    router.push("/");
  };

  const updateCostPerLiter = (liters: string, cost: string) => {
    const l = Number(liters);
    const c = Number(cost);
    if (l > 0 && c > 0) {
      setCostPerLiter(c / l);
      
      // Validate cost per liter
      const validation = validateCostPerLiter(liters, cost);
      if (!validation.isValid) {
        setErrors(prev => ({ ...prev, costPerLiter: validation.error! }));
      } else {
        setErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors.costPerLiter;
          return newErrors;
        });
      }
    } else {
      setCostPerLiter(null);
    }
  };

  const handleFieldChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  if (vehicles.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-4 md:p-8">
        <div className="mx-auto max-w-2xl">
          <Card className="bg-orange-100 border-orange-300">
            <CardContent className="pt-6">
              <p className="text-center mb-4 text-gray-700">
                Please add a vehicle first before recording fill entries
              </p>
              <div className="flex justify-center gap-3">
                <Link href="/vehicles">
                  <Button>Add Vehicle</Button>
                </Link>
                <Link href="/">
                  <Button variant="outline">Go Home</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-4 md:p-8">
      <div className="mx-auto max-w-4xl" ref={formRef}>
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Link href="/">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Add Fill Entry</h1>
            <p className="text-sm text-gray-600">Record your fuel fill details</p>
          </div>
        </div>

        {/* Error Summary */}
        {Object.keys(errors).length > 0 && (
          <Card className="mb-6 bg-red-50 border-red-200">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-red-800 mb-2">Please fix the following errors:</p>
                  <ul className="list-disc list-inside space-y-1 text-sm text-red-700">
                    {Object.values(errors).map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Fill Details</CardTitle>
            <CardDescription>
              Only odometer, liters, and cost are required. Other fields are optional.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Vehicle Selection */}
              <div className="space-y-2">
                <Label htmlFor="vehicle">
                  Select Vehicle <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.vehicleId}
                  onValueChange={(value) => handleFieldChange("vehicleId", value)}
                >
                  <SelectTrigger id="vehicle" className={errors.vehicle ? "border-red-500" : ""}>
                    <SelectValue placeholder="Select your bike" />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicles.map((vehicle) => (
                      <SelectItem key={vehicle.id} value={vehicle.id}>
                        {vehicle.nickname}
                        {vehicle.registrationNumber && ` (${vehicle.registrationNumber})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.vehicle && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-3 w-3" />
                    {errors.vehicle}
                  </p>
                )}
              </div>

              {/* Date and Odometer in Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Date */}
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => handleFieldChange("date", e.target.value)}
                    className={errors.date ? "border-red-500" : ""}
                    required
                  />
                  {errors.date && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.date}
                    </p>
                  )}
                </div>

                {/* Odometer Reading - REQUIRED */}
                <div className="space-y-2">
                  <Label htmlFor="odometer">
                    Odometer Reading (km) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="odometer"
                    type="number"
                    step="0.1"
                    placeholder="e.g., 5230"
                    value={formData.odometer}
                    onChange={(e) => handleFieldChange("odometer", e.target.value)}
                    className={errors.odometer ? "border-red-500" : ""}
                  />
                  {errors.odometer && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.odometer}
                    </p>
                  )}
                </div>
              </div>

              {/* Fuel Company and Type in Grid - OPTIONAL */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Fuel Company - OPTIONAL */}
                <div className="space-y-2">
                  <Label htmlFor="fuelCompany">Fuel Company (Optional)</Label>
                  <Select
                    value={formData.fuelCompany}
                    onValueChange={(value) => handleFieldChange("fuelCompany", value)}
                  >
                    <SelectTrigger id="fuelCompany">
                      <SelectValue placeholder="Select fuel company" />
                    </SelectTrigger>
                    <SelectContent>
                      {FUEL_COMPANIES.map((company) => (
                        <SelectItem key={company} value={company}>
                          {company}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Fuel Type - OPTIONAL */}
                <div className="space-y-2">
                  <Label htmlFor="fuelType">Fuel Type (Optional)</Label>
                  <Select
                    value={formData.fuelType}
                    onValueChange={(value) => handleFieldChange("fuelType", value)}
                  >
                    <SelectTrigger id="fuelType">
                      <SelectValue placeholder="Select fuel type" />
                    </SelectTrigger>
                    <SelectContent>
                      {FUEL_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Liters and Cost in Grid - Compact for laptops */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Liters Filled - REQUIRED */}
                <div className="space-y-2">
                  <Label htmlFor="liters">
                    Liters <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="liters"
                    type="number"
                    step="0.01"
                    placeholder="10.5"
                    value={formData.liters}
                    onChange={(e) => {
                      handleFieldChange("liters", e.target.value);
                      updateCostPerLiter(e.target.value, formData.cost);
                    }}
                    className={errors.liters ? "border-red-500" : ""}
                  />
                  {errors.liters && (
                    <p className="text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.liters}
                    </p>
                  )}
                </div>

                {/* Cost - REQUIRED */}
                <div className="space-y-2">
                  <Label htmlFor="cost">
                    Cost (₹) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="cost"
                    type="number"
                    step="0.01"
                    placeholder="1050"
                    value={formData.cost}
                    onChange={(e) => {
                      handleFieldChange("cost", e.target.value);
                      updateCostPerLiter(formData.liters, e.target.value);
                    }}
                    className={errors.cost ? "border-red-500" : ""}
                  />
                  {errors.cost && (
                    <p className="text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.cost}
                    </p>
                  )}
                </div>

                {/* Cost Per Liter Display */}
                <div className="space-y-2">
                  <Label>Price/Liter</Label>
                  <div className={`h-9 flex items-center px-3 bg-gray-50 border rounded-md ${
                    errors.costPerLiter ? "border-red-500" : ""
                  }`}>
                    <span className={`text-sm font-medium ${
                      errors.costPerLiter ? "text-red-600" : "text-gray-700"
                    }`}>
                      {costPerLiter ? `₹${costPerLiter.toFixed(2)}` : "—"}
                    </span>
                  </div>
                  {errors.costPerLiter && (
                    <p className="text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      {errors.costPerLiter}
                    </p>
                  )}
                </div>
              </div>

              {/* Full Tank Checkbox - YOUR IMPORTANT FEATURE */}
              <div className="flex items-start space-x-3 bg-yellow-50 p-4 rounded-lg border-2 border-yellow-300">
                <Checkbox
                  id="isFullTank"
                  checked={formData.isFullTank}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, isFullTank: checked as boolean })
                  }
                />
                <div className="space-y-1">
                  <Label
                    htmlFor="isFullTank"
                    className="text-sm font-semibold cursor-pointer text-gray-800"
                  >
                    🚨 Filled after warning sign
                  </Label>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Check this if you filled the tank after the low fuel warning light appeared.
                    This helps calculate accurate mileage.
                  </p>
                </div>
              </div>

              {/* Optional: Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Input
                  id="notes"
                  type="text"
                  placeholder="Any additional notes"
                  value={formData.notes}
                  onChange={(e) => handleFieldChange("notes", e.target.value)}
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <Button type="submit" className="flex-1">
                  <Save className="mr-2 h-4 w-4" />
                  Save Fill Entry
                </Button>
                <Link href="/" className="flex-1">
                  <Button type="button" variant="outline" className="w-full">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="mt-6 bg-orange-50 border-orange-200">
          <CardHeader>
            <CardTitle className="text-base">💡 Tips for Accurate Tracking</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-gray-700">
            <p>• <strong>Required fields:</strong> Odometer, Liters, and Cost only</p>
            <p>• Check "Filled after warning sign" when tank was nearly empty</p>
            <p>• Odometer readings must increase chronologically</p>
            <p>• Typical fuel price per liter is between ₹80-150</p>
            <p>• Mileage is calculated between consecutive full tank fills</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
