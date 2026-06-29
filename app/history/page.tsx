"use client";

import { useFuelStore } from "@/lib/store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Trash2 } from "lucide-react";

export default function HistoryPage() {
  const { fills, selectedVehicleId, deleteFill } = useFuelStore();
  const vehicleFills = fills.filter((f) => f.vehicleId === selectedVehicleId);

  const handleDelete = (id: string, odometer: number) => {
    if (confirm(`Delete fill entry at ${odometer} km?`)) {
      deleteFill(id);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Link href="/">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Fill History</h1>
            <p className="text-sm text-gray-600">All your fuel fill records</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>All Fill Entries ({vehicleFills.length})</CardTitle>
            <CardDescription>View and manage your fuel fill history</CardDescription>
          </CardHeader>
          <CardContent>
            {vehicleFills.length > 0 ? (
              <div className="space-y-3">
                {/* Desktop Table View */}
                <div className="hidden lg:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b text-left text-sm font-medium text-gray-700">
                        <th className="pb-3 pr-4">Date</th>
                        <th className="pb-3 pr-4">Odometer</th>
                        <th className="pb-3 pr-4">Company</th>
                        <th className="pb-3 pr-4">Type</th>
                        <th className="pb-3 pr-4">Liters</th>
                        <th className="pb-3 pr-4">Cost</th>
                        <th className="pb-3 pr-4">₹/L</th>
                        <th className="pb-3 pr-4">Full Tank</th>
                        <th className="pb-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vehicleFills.map((fill) => (
                        <tr key={fill.id} className="border-b text-sm hover:bg-gray-50">
                          <td className="py-3 pr-4">
                            {new Date(fill.date).toLocaleDateString()}
                          </td>
                          <td className="py-3 pr-4 font-medium">{fill.odometer} km</td>
                          <td className="py-3 pr-4">{fill.fuelCompany}</td>
                          <td className="py-3 pr-4">
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                              {fill.fuelType}
                            </span>
                          </td>
                          <td className="py-3 pr-4">{fill.liters}L</td>
                          <td className="py-3 pr-4">₹{fill.cost.toFixed(2)}</td>
                          <td className="py-3 pr-4 text-gray-600">
                            ₹{(fill.cost / fill.liters).toFixed(2)}
                          </td>
                          <td className="py-3 pr-4">
                            {fill.isFullTank ? (
                              <span className="text-green-600 font-semibold">✓ Yes</span>
                            ) : (
                              <span className="text-gray-400">No</span>
                            )}
                          </td>
                          <td className="py-3">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(fill.id, fill.odometer)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card View */}
                <div className="lg:hidden space-y-3">
                  {vehicleFills.map((fill) => (
                    <div key={fill.id} className="p-4 bg-white border rounded-lg shadow-sm">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-semibold text-gray-800">
                            {fill.fuelCompany} - {fill.fuelType}
                            {fill.isFullTank && " 🚨"}
                          </p>
                          <p className="text-sm text-gray-600">
                            {new Date(fill.date).toLocaleDateString()}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(fill.id, fill.odometer)}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <p className="text-gray-600">Odometer</p>
                          <p className="font-semibold">{fill.odometer} km</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Liters</p>
                          <p className="font-semibold">{fill.liters}L</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Total Cost</p>
                          <p className="font-semibold">₹{fill.cost.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Price/L</p>
                          <p className="font-semibold">₹{(fill.cost / fill.liters).toFixed(2)}</p>
                        </div>
                      </div>

                      {fill.notes && (
                        <div className="mt-3 pt-3 border-t">
                          <p className="text-xs text-gray-600">Notes: {fill.notes}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <p className="mb-4">No fill entries yet</p>
                <Link href="/add-fill">
                  <Button>Add Your First Fill</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
