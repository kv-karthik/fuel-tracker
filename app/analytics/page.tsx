"use client";

import { useFuelStore } from "@/lib/store";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, TrendingUp, AlertCircle } from "lucide-react";
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  Cell
} from 'recharts';

export default function AnalyticsPage() {
  const { fills, selectedVehicleId, getMileageData, getRecommendations } = useFuelStore();
  const vehicleFills = fills.filter((f) => f.vehicleId === selectedVehicleId);
  const mileageData = getMileageData();
  const recommendations = getRecommendations();

  // Group mileage by fuel type
  const mileageByFuelType = mileageData.reduce((acc, calc, index) => {
    const fullTankFills = vehicleFills.filter((f) => f.isFullTank);
    if (fullTankFills[index]) {
      const fuelType = fullTankFills[index].fuelType || "Unknown";
      if (!acc[fuelType]) acc[fuelType] = [];
      if (calc.useForRecommendation) {
        acc[fuelType].push(calc.mileage);
      }
    }
    return acc;
  }, {} as Record<string, number[]>);

  const fuelTypeAverages = Object.entries(mileageByFuelType).map(([type, mileages]) => ({
    type,
    avgMileage: Number((mileages.reduce((a, b) => a + b, 0) / mileages.length).toFixed(2)),
    count: mileages.length,
  }));

  // Group mileage by company
  const mileageByCompany = mileageData.reduce((acc, calc, index) => {
    const fullTankFills = vehicleFills.filter((f) => f.isFullTank);
    if (fullTankFills[index]) {
      const company = fullTankFills[index].fuelCompany || "Unknown";
      if (!acc[company]) acc[company] = [];
      if (calc.useForRecommendation) {
        acc[company].push(calc.mileage);
      }
    }
    return acc;
  }, {} as Record<string, number[]>);

  const companyAverages = Object.entries(mileageByCompany).map(([company, mileages]) => ({
    company: company.split(' ')[0], // Shorten names for mobile
    fullName: company,
    avgMileage: Number((mileages.reduce((a, b) => a + b, 0) / mileages.length).toFixed(2)),
    count: mileages.length,
  }));

  // Mileage trend over time
  const mileageTrend = mileageData
    .filter(m => m.useForRecommendation)
    .map((calc, index) => ({
      session: `#${index + 1}`,
      mileage: Number(calc.mileage.toFixed(2)),
      distance: calc.endOdometer - calc.startOdometer,
    }));

  // Cost per liter trend
  const costTrend = vehicleFills.map((fill, index) => ({
    date: new Date(fill.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    costPerLiter: Number((fill.cost / fill.liters).toFixed(2)),
    fullFill: index,
  })).slice(-10); // Last 10 fills

  // Colors for charts
  const COLORS = ['#f97316', '#fb923c', '#fdba74', '#fed7aa', '#ffedd5', '#ea580c'];

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
          <p className="font-semibold text-gray-800">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value} {entry.name.includes('Mileage') ? 'km/L' : entry.name.includes('Cost') ? '₹/L' : 'km'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Link href="/">
            <Button variant="outline" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Analytics</h1>
            <p className="text-sm text-gray-600">Detailed insights and comparisons</p>
          </div>
        </div>

        {/* Best Recommendations Section */}
        <Card className="mb-6 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Top Recommendations
            </CardTitle>
            <CardDescription>Based on single fuel type sessions only</CardDescription>
          </CardHeader>
          <CardContent>
            {recommendations.bestFuelType ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-lg shadow">
                  <p className="text-sm text-gray-600 mb-1">Best Fuel Type</p>
                  <p className="text-2xl font-bold text-green-700">
                    {recommendations.bestFuelType.type}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {recommendations.bestFuelType.avgMileage.toFixed(2)} km/L
                  </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                  <p className="text-sm text-gray-600 mb-1">Best Company</p>
                  <p className="text-2xl font-bold text-orange-700">
                    {recommendations.bestCompany?.company}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {recommendations.bestCompany?.avgMileage.toFixed(2)} km/L
                  </p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow">
                  <p className="text-sm text-gray-600 mb-1">Best Combination</p>
                  <p className="text-xl font-bold text-purple-700">
                    {recommendations.bestCombination?.company}
                  </p>
                  <p className="text-sm font-semibold text-purple-600">
                    {recommendations.bestCombination?.type}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    {recommendations.bestCombination?.avgMileage.toFixed(2)} km/L
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-6 text-gray-600">
                <AlertCircle className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                <p>Need at least 2 full tank fills for recommendations</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Charts Section */}
        {mileageTrend.length > 0 && (
          <>
            {/* Mileage Trend Line Chart */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>📈 Mileage Trend Over Time</CardTitle>
                <CardDescription>Track your fuel efficiency across fill sessions</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={mileageTrend} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="session" 
                      stroke="#6b7280"
                      style={{ fontSize: '12px' }}
                    />
                    <YAxis 
                      stroke="#6b7280"
                      style={{ fontSize: '12px' }}
                      label={{ value: 'km/L', angle: -90, position: 'insideLeft', style: { fontSize: '12px' } }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line 
                      type="monotone" 
                      dataKey="mileage" 
                      stroke="#f97316" 
                      strokeWidth={2}
                      dot={{ fill: '#f97316', r: 4 }}
                      activeDot={{ r: 6 }}
                      name="Mileage"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Fuel Type Comparison Bar Chart */}
            {fuelTypeAverages.length > 0 && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>⛽ Mileage by Fuel Type</CardTitle>
                  <CardDescription>Compare different fuel types performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={fuelTypeAverages} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis 
                        dataKey="type" 
                        stroke="#6b7280"
                        style={{ fontSize: '12px' }}
                      />
                      <YAxis 
                        stroke="#6b7280"
                        style={{ fontSize: '12px' }}
                        label={{ value: 'km/L', angle: -90, position: 'insideLeft', style: { fontSize: '12px' } }}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar dataKey="avgMileage" name="Avg Mileage" radius={[8, 8, 0, 0]}>
                        {fuelTypeAverages.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>

                  {/* Data Table Below Chart */}
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {fuelTypeAverages.map((item, index) => (
                      <div key={item.type} className="p-3 bg-gray-50 rounded-lg border">
                        <div className="flex items-center gap-2 mb-1">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <p className="font-semibold text-sm">{item.type}</p>
                        </div>
                        <p className="text-lg font-bold text-orange-600">{item.avgMileage} km/L</p>
                        <p className="text-xs text-gray-600">{item.count} session{item.count > 1 ? 's' : ''}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Company Comparison Bar Chart */}
            {companyAverages.length > 0 && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>🏢 Mileage by Company</CardTitle>
                  <CardDescription>Compare fuel companies performance</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={companyAverages} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis 
                        dataKey="company" 
                        stroke="#6b7280"
                        style={{ fontSize: '11px' }}
                        angle={-15}
                        textAnchor="end"
                        height={60}
                      />
                      <YAxis 
                        stroke="#6b7280"
                        style={{ fontSize: '12px' }}
                        label={{ value: 'km/L', angle: -90, position: 'insideLeft', style: { fontSize: '12px' } }}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar dataKey="avgMileage" name="Avg Mileage" fill="#10b981" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>

                  {/* Data Table Below Chart */}
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {companyAverages.map((item) => (
                      <div key={item.fullName} className="p-3 bg-gray-50 rounded-lg border">
                        <p className="font-semibold text-sm mb-1">{item.fullName}</p>
                        <p className="text-lg font-bold text-green-600">{item.avgMileage} km/L</p>
                        <p className="text-xs text-gray-600">{item.count} session{item.count > 1 ? 's' : ''}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Cost Per Liter Trend */}
            {costTrend.length > 0 && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>💰 Fuel Cost Trend (Last 10 Fills)</CardTitle>
                  <CardDescription>Track fuel price changes over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={costTrend} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis 
                        dataKey="date" 
                        stroke="#6b7280"
                        style={{ fontSize: '11px' }}
                        angle={-15}
                        textAnchor="end"
                        height={60}
                      />
                      <YAxis 
                        stroke="#6b7280"
                        style={{ fontSize: '12px' }}
                        label={{ value: '₹/L', angle: -90, position: 'insideLeft', style: { fontSize: '12px' } }}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Line 
                        type="monotone" 
                        dataKey="costPerLiter" 
                        stroke="#8b5cf6" 
                        strokeWidth={2}
                        dot={{ fill: '#8b5cf6', r: 4 }}
                        activeDot={{ r: 6 }}
                        name="Cost per Liter"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {/* Mileage Calculation Details */}
        <Card>
          <CardHeader>
            <CardTitle>📊 Mileage Calculation History</CardTitle>
            <CardDescription>All mileage calculations between full tanks</CardDescription>
          </CardHeader>
          <CardContent>
            {mileageData.length > 0 ? (
              <div className="space-y-3">
                {mileageData.map((calc, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg border ${
                      calc.isMixedFuel
                        ? "bg-orange-50 border-orange-200"
                        : "bg-green-50 border-green-200"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                      <div>
                        <p className="font-semibold text-gray-800">
                          Session #{index + 1}
                        </p>
                        <p className="text-sm text-gray-600">
                          {calc.startOdometer} km → {calc.endOdometer} km
                        </p>
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="text-2xl font-bold text-gray-800">
                          {calc.mileage.toFixed(2)} km/L
                        </p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2 text-sm mt-3">
                      <div>
                        <p className="text-gray-600">Distance</p>
                        <p className="font-semibold">
                          {calc.endOdometer - calc.startOdometer} km
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-600">Fuel Used</p>
                        <p className="font-semibold">{calc.totalLiters.toFixed(2)}L</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-gray-600">Fuel Type(s)</p>
                        <p className="font-semibold">
                          {calc.fuelTypes.join(", ")}
                          {calc.isMixedFuel && " ⚠️ Mixed"}
                        </p>
                      </div>
                    </div>
                    
                    {calc.isMixedFuel && (
                      <p className="text-xs text-orange-700 mt-2 font-medium">
                        ⚠️ This session used mixed fuel types and won't be used for recommendations
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center py-6 text-gray-500">
                No mileage calculations yet. Add at least 2 full tank fills.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
