const mongoose = require('mongoose');

const callSchema = new mongoose.Schema({
  leadId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lead',
    required: true
  },
  twilioCallSid: {
    type: String,
    unique: true,
    sparse: true
  },
  status: {
    type: String,
    enum: ['initiated', 'ringing', 'in_progress', 'completed', 'failed', 'no_answer', 'busy'],
    default: 'initiated'
  },
  direction: {
    type: String,
    enum: ['inbound', 'outbound'],
    default: 'outbound'
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: {
    type: Date
  },
  duration: {
    type: Number, // in seconds
    default: 0
  },
  recordingUrl: {
    type: String
  },
  transcriptUrl: {
    type: String
  },
  conversation: [{
    speaker: {
      type: String,
      enum: ['ai', 'prospect'],
      required: true
    },
    message: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1
    }
  }],
  qualificationData: {
    score: { type: Number, min: 0, max: 100, default: 0 },
    budgetDiscussed: { type: Boolean, default: false },
    timelineDiscussed: { type: Boolean, default: false },
    painPointsIdentified: { type: Boolean, default: false },
    decisionMakerConfirmed: { type: Boolean, default: false },
    nextSteps: { type: String }
  },
  sentiment: {
    overall: {
      type: String,
      enum: ['positive', 'neutral', 'negative'],
      default: 'neutral'
    },
    score: {
      type: Number,
      min: -1,
      max: 1,
      default: 0
    }
  },
  outcome: {
    type: String,
    enum: ['qualified', 'not_qualified', 'callback_requested', 'no_answer', 'voicemail', 'wrong_number'],
    default: 'not_qualified'
  },
  cost: {
    type: Number,
    default: 0
  },
  initiatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  notes: {
    type: String,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  metadata: {
    userAgent: String,
    ipAddress: String,
    twilioData: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
callSchema.index({ leadId: 1 });
callSchema.index({ twilioCallSid: 1 });
callSchema.index({ status: 1 });
callSchema.index({ startTime: -1 });
callSchema.index({ initiatedBy: 1 });
callSchema.index({ 'qualificationData.score': -1 });

// Virtual for call duration in formatted string
callSchema.virtual('durationFormatted').get(function() {
  if (!this.duration) return '00:00';
  const minutes = Math.floor(this.duration / 60);
  const seconds = this.duration % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
});

// Method to add conversation message
callSchema.methods.addMessage = function(speaker, message, confidence = null) {
  this.conversation.push({
    speaker,
    message,
    timestamp: new Date(),
    confidence
  });
  return this.save();
};

// Method to update qualification score
callSchema.methods.updateQualificationScore = function(score) {
  this.qualificationData.score = Math.max(0, Math.min(100, score));
  
  // Update outcome based on score
  if (score >= 60) {
    this.outcome = 'qualified';
  } else if (score >= 40) {
    this.outcome = 'callback_requested';
  } else {
    this.outcome = 'not_qualified';
  }
  
  return this.save();
};

// Method to end call
callSchema.methods.endCall = function() {
  this.endTime = new Date();
  this.status = 'completed';
  
  if (this.startTime) {
    this.duration = Math.floor((this.endTime - this.startTime) / 1000);
  }
  
  return this.save();
};

// Static method to get active calls
callSchema.statics.getActiveCalls = function() {
  return this.find({
    status: { $in: ['initiated', 'ringing', 'in_progress'] }
  }).populate('leadId', 'name company phone')
    .populate('initiatedBy', 'name email')
    .sort({ startTime: -1 });
};

module.exports = mongoose.model('Call', callSchema);