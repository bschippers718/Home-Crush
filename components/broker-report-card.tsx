"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { TrendingUp, TrendingDown, Clock, DollarSign, Target, Star } from "lucide-react"

interface BrokerReportCardProps {
  broker: {
    name: string
    marketDate: string
    askingPrice: string
    performanceScore: number
    salesHistory: {
      totalSales: number
      averageDaysOnMarket: number
      averageSalePriceVsAsking: number
      successRate: number
    }
  }
}

export function BrokerReportCard({ broker }: BrokerReportCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600"
    if (score >= 80) return "text-blue-600"
    if (score >= 70) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreBadge = (score: number) => {
    if (score >= 90) return "bg-green-100 text-green-800"
    if (score >= 80) return "bg-blue-100 text-blue-800"
    if (score >= 70) return "bg-yellow-100 text-yellow-800"
    return "bg-red-100 text-red-800"
  }

  const getScoreLabel = (score: number) => {
    if (score >= 90) return "Excellent"
    if (score >= 80) return "Very Good"
    if (score >= 70) return "Good"
    if (score >= 60) return "Fair"
    return "Poor"
  }

  const getPricePrediction = (score: number, averageSaleVsAsking: number) => {
    if (score >= 90 && averageSaleVsAsking >= 100) return "Likely to sell above asking"
    if (score >= 80 && averageSaleVsAsking >= 98) return "Likely to sell at or above asking"
    if (score >= 70) return "Likely to sell close to asking"
    return "May sell below asking"
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "Not specified"
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    })
  }

  return (
    <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold text-blue-900">Broker Report Card</CardTitle>
          <Badge className={`${getScoreBadge(broker.performanceScore)} font-semibold`}>
            {broker.performanceScore}/100
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <Star className="h-4 w-4 text-yellow-500" />
          <span className="text-sm font-medium text-blue-800">{broker.name}</span>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Performance Score */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Performance Score</span>
            <span className={`text-sm font-bold ${getScoreColor(broker.performanceScore)}`}>
              {getScoreLabel(broker.performanceScore)}
            </span>
          </div>
          <Progress 
            value={broker.performanceScore} 
            className="h-2"
          />
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/60 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Target className="h-4 w-4 text-green-600" />
              <span className="text-xs font-medium text-gray-600">Success Rate</span>
            </div>
            <div className="text-lg font-bold text-green-700">
              {broker.salesHistory.successRate}%
            </div>
          </div>
          
          <div className="bg-white/60 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="h-4 w-4 text-blue-600" />
              <span className="text-xs font-medium text-gray-600">Avg Days</span>
            </div>
            <div className="text-lg font-bold text-blue-700">
              {broker.salesHistory.averageDaysOnMarket}
            </div>
          </div>
          
          <div className="bg-white/60 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="h-4 w-4 text-purple-600" />
              <span className="text-xs font-medium text-gray-600">Sale vs Ask</span>
            </div>
            <div className="text-lg font-bold text-purple-700">
              {broker.salesHistory.averageSalePriceVsAsking.toFixed(1)}%
            </div>
          </div>
          
          <div className="bg-white/60 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="h-4 w-4 text-orange-600" />
              <span className="text-xs font-medium text-gray-600">Total Sales</span>
            </div>
            <div className="text-lg font-bold text-orange-700">
              {broker.salesHistory.totalSales}
            </div>
          </div>
        </div>

        {/* Property Details */}
        <div className="bg-white/40 rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Market Date</span>
            <span className="text-sm text-gray-600">{formatDate(broker.marketDate)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">Asking Price</span>
            <span className="text-sm font-semibold text-green-700">{broker.askingPrice}</span>
          </div>
        </div>

        {/* Price Prediction */}
        <div className="bg-gradient-to-r from-green-100 to-blue-100 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            {broker.performanceScore >= 80 ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
            <span className="text-sm font-semibold text-gray-800">Price Prediction</span>
          </div>
          <p className="text-sm text-gray-700">
            {getPricePrediction(broker.performanceScore, broker.salesHistory.averageSalePriceVsAsking)}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
