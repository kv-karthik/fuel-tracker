"use client";

import { useState, useEffect } from "react";
import { useFuelStore } from "@/lib/store";
import { BIKE_DATA, MANUFACTURERS } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Fuel } from "lucide-react";
import { useRouter } from "next/navigation";

export default function VehiclesPage() {
  const router = useRouter();
  const { vehicles, addVehicle, deleteVehicle, setSelectedVehicle } = useFuelStore();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    nickname: "", // Required - user-friendly name
    manufacturer: "",
    model: "",
    customModel: "", // For "Other" option
    registrationNumber: "",
    yearOfPurchase: "",
    notes: "",
  });
  
  const [availableModels, setAvailableModels] = useState<readonly string[]>([]);

  // Update available models when manufacturer changes
  useEffect(() => {
    if (formData.manufacturer && formData.manufacturer !== "Other") {
      setAvailableModels(BIKE_DATA[formData.manufacturer as keyof typeof BIKE_DATA] || []);
      setFormData(prev => ({ ...prev, model: "" })); // Reset model when manufacturer changes
    } else if (formData.manufacturer === "Other") {
      setAvailableModels(["Other"]);
      setFormData(prev => ({ ...prev, model: "Other" }));
    }
  }, [formData.manufacturer]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.nickname) {
      // Scroll to top to show error
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Get final model (use custom if "Other" selected)
    const finalModel = formData.model === "Other" && formData.customModel
      ? formData.customModel
      : formData.model;

    addVehicle({
      nickname: formData.nickname,
      manufacturer: formData.manufacturer || undefined,
      model: finalModel || undefined,
      registrationNumber: formData.registrationNumber || undefined,
      yearOfPurchase: formData.yearOfPurchase || undefined,
      notes: formData.notes || undefined,
    });

    // Reset form
    setFormData({
      nickname: "",
      manufacturer: "",
      model: "",
      customModel: "",
      registrationNumber: "",
      yearOfPurchase: "",
      notes: "",
    });
    setShowForm(false);
  };

  const handleDelete = (e: React.MouseEvent, id: string, nickname: string) => {
    e.stopPropagation(); // Prevent card click when deleting
    if (confirm(`Delete vehicle "${nickname}"? This will also delete all associated fill entries.`)) {
      deleteVehicle(id);
    }
  };

  const handleVehicleClick = (vehicleId: string) => {
    setSelectedVehicle(vehicleId);
    router.push("/add-fill");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-4 md:p-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Link href="/">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Manage Vehicles</h1>
            <p className="text-sm text-gray-600">Add and manage your bikes</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4 mr-2" />
            Add Vehicle
          </Button>
        </div>

        {/* Add Vehicle Form */}
        {showForm && (
          <Card className="mb-6 border-orange-200">
            <CardHeader>
              <CardTitle>Add New Vehicle</CardTitle>
              <CardDescription>Enter your bike details</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Bike Nickname - REQUIRED */}
                <div className="space-y-2">
                  <Label htmlFor="nickname">
                    Bike Name/Nickname <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="nickname"
                    placeholder="e.g., My Daily Ride, Office Bike, Red Beast"
                    value={formData.nickname}
                    onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
                    required
                  />
                  <p className="text-xs text-gray-600">
                    Give your bike a friendly name for easy identification
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Manufacturer Dropdown - OPTIONAL */}
                  <div className="space-y-2">
                    <Label htmlFor="manufacturer">Manufacturer (Optional)</Label>
                    <Select
                      value={formData.manufacturer}
                      onValueChange={(value) => setFormData({ ...formData, manufacturer: value })}
                    >
                      <SelectTrigger id="manufacturer">
                        <SelectValue placeholder="Select manufacturer" />
                      </SelectTrigger>
                      <SelectContent>
                        {MANUFACTURERS.map((manufacturer) => (
                          <SelectItem key={manufacturer} value={manufacturer}>
                            {manufacturer}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Model Dropdown (appears after manufacturer is selected) - OPTIONAL */}
                  {formData.manufacturer && formData.manufacturer !== "Other" && (
                    <div className="space-y-2">
                      <Label htmlFor="model">Model (Optional)</Label>
                      <Select
                        value={formData.model}
                        onValueChange={(value) => setFormData({ ...formData, model: value })}
                      >
                        <SelectTrigger id="model">
                          <SelectValue placeholder="Select model" />
                        </SelectTrigger>
                        <SelectContent>
                          {availableModels.map((model) => (
                            <SelectItem key={model} value={model}>
                              {model}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Custom Model Input (if "Other" is selected) - OPTIONAL */}
                  {(formData.model === "Other" || formData.manufacturer === "Other") && (
                    <div className="space-y-2">
                      <Label htmlFor="customModel">Model Name (Optional)</Label>
                      <Input
                        id="customModel"
                        placeholder="Enter model name"
                        value={formData.customModel}
                        onChange={(e) => setFormData({ ...formData, customModel: e.target.value })}
                      />
                    </div>
                  )}

                  {/* Registration Number - OPTIONAL */}
                  <div className="space-y-2">
                    <Label htmlFor="registrationNumber">Registration Number (Optional)</Label>
                    <Input
                      id="registrationNumber"
                      placeholder="e.g., KA01AB1234"
                      value={formData.registrationNumber}
                      onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value.toUpperCase() })}
                    />
                  </div>

                  {/* Year of Purchase */}
                  <div className="space-y-2">
                    <Label htmlFor="yearOfPurchase">Year of Purchase (Optional)</Label>
                    <Input
                      id="yearOfPurchase"
                      type="number"
                      placeholder="e.g., 2020"
                      min="1900"
                      max={new Date().getFullYear()}
                      value={formData.yearOfPurchase}
                      onChange={(e) => setFormData({ ...formData, yearOfPurchase: e.target.value })}
                    />
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes (Optional)</Label>
                  <Input
                    id="notes"
                    placeholder="Any additional information"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-3">
                  <Button type="submit">Save Vehicle</Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Vehicle List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Vehicles ({vehicles.length})</CardTitle>
            <CardDescription>Click on any vehicle to add a fuel fill entry</CardDescription>
          </CardHeader>
          <CardContent>
            {vehicles.length > 0 ? (
              <div className="space-y-4">
                {vehicles.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    onClick={() => handleVehicleClick(vehicle.id)}
                    className="p-4 border rounded-lg bg-white hover:shadow-md hover:border-orange-300 transition-all cursor-pointer"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-800">
                          {vehicle.nickname}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {vehicle.manufacturer && vehicle.model 
                            ? `${vehicle.manufacturer} ${vehicle.model}` 
                            : vehicle.manufacturer || vehicle.model || ""}
                        </p>
                        <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                          {vehicle.registrationNumber && (
                            <div>
                              <span className="text-gray-600">Reg No:</span>
                              <span className="ml-2 font-medium">{vehicle.registrationNumber}</span>
                            </div>
                          )}
                          {vehicle.yearOfPurchase && (
                            <div>
                              <span className="text-gray-600">Year:</span>
                              <span className="ml-2 font-medium">{vehicle.yearOfPurchase}</span>
                            </div>
                          )}
                        </div>
                        {vehicle.notes && (
                          <p className="mt-2 text-sm text-gray-600">{vehicle.notes}</p>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleVehicleClick(vehicle.id);
                          }}
                          className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                        >
                          <Fuel className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => handleDelete(e, vehicle.id, vehicle.nickname)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <p className="mb-4">No vehicles added yet</p>
                <Button onClick={() => setShowForm(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Vehicle
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
