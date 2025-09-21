import mongoose from "mongoose";

const contactSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  email: { 
    type: String, 
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: { 
    type: String,
    trim: true,
    maxlength: [20, 'Phone number cannot be more than 20 characters']
  },
  service: { 
    type: String, 
    required: [true, 'Service type is required'],
    enum: {
      values: ['wedding', 'portrait', 'commercial', 'event', 'other'],
      message: 'Service must be one of: wedding, portrait, commercial, event, other'
    }
  },
  date: { 
    type: Date,
    validate: {
      validator: function(v) {
        return !v || v >= new Date();
      },
      message: 'Date cannot be in the past'
    }
  },
  message: { 
    type: String, 
    required: [true, 'Message is required'],
    trim: true,
    maxlength: [1000, 'Message cannot be more than 1000 characters']
  },
  status: {
    type: String,
    enum: ['new', 'contacted', 'completed', 'cancelled'],
    default: 'new'
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true // This will automatically manage createdAt and updatedAt
});

// Index for better query performance
contactSchema.index({ email: 1, createdAt: -1 });
contactSchema.index({ status: 1, createdAt: -1 });

// Virtual for formatted date
contactSchema.virtual('formattedDate').get(function() {
  return this.date ? this.date.toLocaleDateString() : 'Not specified';
});

// Method to get service display name
contactSchema.methods.getServiceDisplayName = function() {
  const serviceNames = {
    wedding: 'Wedding Photography',
    portrait: 'Portrait Session',
    commercial: 'Commercial Photography',
    event: 'Event Photography',
    other: 'Other/Custom'
  };
  return serviceNames[this.service] || this.service;
};

// Static method to get recent contacts
contactSchema.statics.getRecentContacts = function(limit = 10) {
  return this.find().sort({ createdAt: -1 }).limit(limit);
};

// Pre-save middleware to update the updatedAt field
contactSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.model("Contact", contactSchema);