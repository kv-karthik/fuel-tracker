"use client";

import { useFuelStore } from "@/lib/store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Fuel, TrendingUp, DollarSign, Navigation, Plus, Settings } from "lucide-react";
import Link from "next/link";

export default function Home() {
  const { vehicles, fills, selectedVehicleId, setSelectedVehicle, getMileageData, getRecommendations } = useFuelStore();
  
  const selectedVehicle = vehicles.find((v) => v.id === selectedVehicleId);
  const vehicleFills = fills.filter((f) => f.vehicleId === selectedVehicleId);
  const mileageData = getMileageData();
  const recommendations = getRecommendations();

  // Calculate statistics for selected vehicle
  const totalDistance = vehicleFills.length > 1
    ? vehicleFills[vehicleFills.length - 1].odometer - vehicleFills[0].odometer
    : 0;

  const totalSpent = vehicleFills.reduce((sum, fill) => sum + fill.cost, 0);

  const avgMileage = mileageData.length > 0
    ? mileageData.reduce((sum, m) => sum + m.mileage, 0) / mileageData.length
    : 0;

  const recentFills = vehicleFills.slice(-5).reverse();

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
            ⛽ Fuel Tracker
          </h1>
          <p className="text-gray-600">Track your bike's fuel efficiency and find the best fuel</p>
        </header>

        {/* Vehicle Selector */}
        {vehicles.length > 0 ? (
          <div className="mb-6 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <div className="flex-1 w-full sm:w-auto">
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Select Vehicle
              </label>
              <Select value={selectedVehicleId || ""} onValueChange={setSelectedVehicle}>
                <SelectTrigger className="bg-white w-full sm:w-80">
                  <SelectValue placeholder="Select a vehicle" />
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
            </div>
            <Link href="/vehicles" className="mt-6">
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Manage Vehicles
              </Button>
            </Link>
          </div>
        ) : (
          <Card className="mb-6 bg-orange-100 border-orange-300">
            <CardContent className="pt-6">
              <p className="text-center mb-4 text-gray-700">
                👋 Welcome! Please add your first vehicle to get started
              </p>
              <div className="flex justify-center">
                <Link href="/vehicles">
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Vehicle
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {selectedVehicle && (
          <>
            {/* Navigation */}
            <nav className="mb-8 flex flex-wrap gap-3">
              <Link href="/add-fill">
                <Button className="w-full sm:w-auto">
                  <Fuel className="mr-2 h-4 w-4" />
                  Add Fill Entry
                </Button>
              </Link>
              <Link href="/history">
                <Button variant="outline" className="w-full sm:w-auto">
                  View History
                </Button>
              </Link>
              <Link href="/analytics">
                <Button variant="outline" className="w-full sm:w-auto">
                  Analytics
                </Button>
              </Link>
            </nav>

            {/* Stats Grid - Responsive */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg Mileage</CardTitle>
                  <TrendingUp className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {avgMileage > 0 ? `${avgMileage.toFixed(2)} km/L` : "N/A"}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Based on {mileageData.length} calculations
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Distance</CardTitle>
                  <Navigation className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalDistance} km</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Across {vehicleFills.length} fills
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
                  <DollarSign className="h-4 w-4 text-amber-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">₹{totalSpent.toFixed(0)}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Lifetime spending
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Fills</CardTitle>
                  <Fuel className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{vehicleFills.length}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Fuel entries recorded
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recommendations & Recent Fills - Responsive Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle>🏆 Best Recommendations</CardTitle>
                  <CardDescription>
                    Based on your full tank fills (excluding mixed fuel data)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {recommendations.bestFuelType ? (
                    <>
                      <div className="p-4 bg-green-50 rounded-lg">
                        <p className="text-sm font-medium text-gray-700">Best Fuel Type</p>
                        <p className="text-xl font-bold text-green-700">
                          {recommendations.bestFuelType.type}
                        </p>
                        <p className="text-sm text-gray-600">
                          Avg: {recommendations.bestFuelType.avgMileage.toFixed(2)} km/L
                        </p>
                      </div>

                      <div className="p-4 bg-orange-50 rounded-lg">
                        <p className="text-sm font-medium text-gray-700">Best Company</p>
                        <p className="text-xl font-bold text-orange-700">
                          {recommendations.bestCompany?.company}
                        </p>
                        <p className="text-sm text-gray-600">
                          Avg: {recommendations.bestCompany?.avgMileage.toFixed(2)} km/L
                        </p>
                      </div>

                      <div className="p-4 bg-purple-50 rounded-lg">
                        <p className="text-sm font-medium text-gray-700">Best Combination</p>
                        <p className="text-xl font-bold text-purple-700">
                          {recommendations.bestCombination?.company} - {recommendations.bestCombination?.type}
                        </p>
                        <p className="text-sm text-gray-600">
                          Avg: {recommendations.bestCombination?.avgMileage.toFixed(2)} km/L
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <p>Add at least 2 full tank fills to see recommendations</p>
                      <p className="text-sm mt-2">Make sure to check "Filled after warning sign"</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Fills */}
              <Card>
                <CardHeader>
                  <CardTitle>📝 Recent Fills</CardTitle>
                  <CardDescription>Your last 5 fuel entries</CardDescription>
                </CardHeader>
                <CardContent>
                  {recentFills.length > 0 ? (
                    <div className="space-y-3">
                      {recentFills.map((fill) => (
                        <div key={fill.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-gray-50 rounded-lg gap-2">
                          <div className="flex-1">
                            <p className="font-medium text-sm">
                              {fill.fuelCompany} - {fill.fuelType}
                              {fill.isFullTank && " 🚨"}
                            </p>
                            <p className="text-xs text-gray-600">
                              {new Date(fill.date).toLocaleDateString()} • {fill.liters}L
                            </p>
                          </div>
                          <div className="text-right sm:text-left">
                            <p className="font-bold text-sm">₹{fill.cost}</p>
                            <p className="text-xs text-gray-600">{fill.odometer} km</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      <p>No fills recorded yet</p>
                      <Link href="/add-fill">
                        <Button className="mt-4" size="sm">
                          Add Your First Fill
                        </Button>
                      </Link>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Getting Started Guide */}
            {vehicleFills.length === 0 && (
              <Card className="bg-orange-50 border-orange-200">
                <CardHeader>
                  <CardTitle>🚀 Getting Started</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="bg-orange-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      1
                    </div>
                    <p className="text-sm">Add your first fill entry by clicking "Add Fill Entry" above</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="bg-orange-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      2
                    </div>
                    <p className="text-sm">
                      <strong>Check "Filled after warning sign"</strong> when you fill the tank after the low fuel warning appears
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="bg-orange-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      3
                    </div>
                    <p className="text-sm">Add at least 2 full tank fills to start seeing mileage calculations and recommendations</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
}
