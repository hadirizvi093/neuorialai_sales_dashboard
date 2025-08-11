const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Lead name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    match: [/^\+?[\d\s\-\(\)]+$/, 'Please enter a valid phone number']
  },
  company: {
    type: String,
    trim: true,
    maxlength: [200, 'Company name cannot exceed 200 characters']
  },
  industry: {
    type: String,
    enum: ['technology', 'healthcare', 'finance', 'retail', 'manufacturing', 'education', 'real_estate', 'other'],
    default: 'other'
  },
  status: {
    type: String,
    enum: ['new', 'contacted', 'qualified', 'not_qualified', 'callback_requested', 'converted', 'do_not_call'],
    default: 'new'
  },
  qualificationScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  timeToCall: {
    type: Date,
    default: Date.now
  },
  tags: [{
    type: String,
    trim: true
  }],
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  source: {
    type: String,
    enum: ['manual', 'import', 'api', 'referral', 'website'],
    default: 'manual'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  budget: {
    amount: { type: Number, min: 0 },
    currency: { type: String, default: 'USD' },
    timeline: { type: String }
  },
  painPoints: {
    type: String,
    maxlength: [500, 'Pain points cannot exceed 500 characters']
  },
  decisionMaker: {
    type: Boolean,
    default: false
  },
  lastContactDate: {
    type: Date
  },
  nextFollowUpDate: {
    type: Date
  },
  callHistory: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Call'
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
leadSchema.index({ phone: 1 });
leadSchema.index({ email: 1 });
leadSchema.index({ status: 1 });
leadSchema.index({ qualificationScore: -1 });
leadSchema.index({ timeToCall: 1 });
leadSchema.index({ assignedTo: 1 });
leadSchema.index({ createdBy: 1 });
leadSchema.index({ isActive: 1 });
leadSchema.index({ createdAt: -1 });

// Virtual for call count
leadSchema.virtual('callCount').get(function() {
  return this.callHistory ? this.callHistory.length : 0;
});

// Method to update qualification score
leadSchema.methods.updateQualificationScore = function(score) {
  this.qualificationScore = Math.max(0, Math.min(100, score));
  
  // Auto-update status based on score
  if (score >= 60) {
    this.status = 'qualified';
  } else if (score >= 40) {
    this.status = 'contacted';
  }
  
  return this.save();
};

// Method to schedule next call
leadSchema.methods.scheduleNextCall = function(date) {
  this.timeToCall = date;
  this.nextFollowUpDate = date;
  return this.save();
};

// Static method to get leads due for calling
leadSchema.statics.getDueForCalling = function() {
  return this.find({
    timeToCall: { $lte: new Date() },
    status: { $in: ['new', 'contacted', 'callback_requested'] },
    isActive: true
  }).populate('assignedTo', 'name email');
};

module.exports = mongoose.model('Lead', leadSchema);