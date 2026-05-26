const mongoose = require('../config/mongoose');
const { calculateAgeMinutes, isSlaBreached } = require('../utils/slaCalculator');

const ticketSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: [true, 'Subject is required'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  customerEmail: {
    type: String,
    required: [true, 'Customer email is required'],
    trim: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
  },
  priority: {
    type: String,
    enum: {
      values: ['low', 'medium', 'high', 'urgent'],
      message: 'Priority must be low, medium, high, or urgent'
    },
    required: [true, 'Priority is required']
  },
  status: {
    type: String,
    enum: {
      values: ['open', 'in_progress', 'resolved', 'closed'],
      message: 'Status must be open, in_progress, resolved, or closed'
    },
    default: 'open'
  },
  resolvedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true // Auto-generates createdAt and updatedAt
});

// Configure Schema Virtuals to compute ageMinutes and slaBreached
ticketSchema.virtual('ageMinutes').get(function() {
  return calculateAgeMinutes(this.createdAt, this.resolvedAt);
});

ticketSchema.virtual('slaBreached').get(function() {
  return isSlaBreached(this.createdAt, this.resolvedAt, this.priority);
});

// Ensure virtuals are serialized in JSON and Object formats
ticketSchema.set('toJSON', {
  virtuals: true,
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  }
});

ticketSchema.set('toObject', {
  virtuals: true
});

module.exports = mongoose.model('Ticket', ticketSchema);
