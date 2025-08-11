const mongoose = require('mongoose');

const metricsSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  period: {
    type: String,
    enum: ['hour', 'day', 'week', 'month'],
    required: true
  },
  callMetrics: {
    totalCalls: { type: Number, default: 0 },
    completedCalls: { type: Number, default: 0 },
    failedCalls: { type: Number, default: 0 },
    averageDuration: { type: Number, default: 0 },
    totalDuration: { type: Number, default: 0 },
    costTotal: { type: Number, default: 0 },
    costPerCall: { type: Number, default: 0 }
  },
  leadMetrics: {
    totalLeads: { type: Number, default: 0 },
    qualifiedLeads: { type: Number, default: 0 },
    qualificationRate: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },
    conversionRate: { type: Number, default: 0 }
  },
  systemMetrics: {
    uptime: { type: Number, default: 0 },
    responseTime: { type: Number, default: 0 },
    errorRate: { type: Number, default: 0 },
    concurrentCalls: { type: Number, default: 0 },
    maxConcurrentCalls: { type: Number, default: 0 }
  },
  aiMetrics: {
    totalTokensUsed: { type: Number, default: 0 },
    averageResponseTime: { type: Number, default: 0 },
    successfulInteractions: { type: Number, default: 0 },
    failedInteractions: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

// Compound indexes for efficient querying
metricsSchema.index({ date: -1, period: 1 });
metricsSchema.index({ period: 1, createdAt: -1 });

// Static method to get metrics for date range
metricsSchema.statics.getMetricsForRange = function(startDate, endDate, period = 'day') {
  return this.find({
    date: { $gte: startDate, $lte: endDate },
    period: period
  }).sort({ date: 1 });
};

// Static method to get latest metrics
metricsSchema.statics.getLatestMetrics = function(period = 'hour') {
  return this.findOne({ period }).sort({ date: -1 });
};

module.exports = mongoose.model('Metrics', metricsSchema);