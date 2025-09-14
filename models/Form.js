const mongoose = require('mongoose');

const formSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot be more than 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot be more than 50 characters']
  },
  emailAddress: {
    type: String,
    required: [true, 'Email address is required'],
    lowercase: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email'
    ]
  },
  jobTitle: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
    maxlength: [100, 'Job title cannot be more than 100 characters']
  },
  location: {
    type: String,
    required: [true, 'Location is required'],
    trim: true,
    maxlength: [100, 'Location cannot be more than 100 characters']
  },
  phoneNumber: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    maxlength: [20, 'Phone number cannot be more than 20 characters']
  },
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxlength: [100, 'Company name cannot be more than 100 characters']
  },
  companyLocation: {
    type: String,
    required: [true, 'Company location is required'],
    trim: true,
    maxlength: [100, 'Company location cannot be more than 100 characters']
  },
  companyIndustry: {
    type: String,
    required: [true, 'Company industry is required'],
    trim: true,
    maxlength: [100, 'Company industry cannot be more than 100 characters']
  },
  companySize: {
    type: String,
    required: [true, 'Company size is required'],
    trim: true,
    maxlength: [50, 'Company size cannot be more than 50 characters']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Create text index for search functionality
formSchema.index({
  firstName: 'text',
  lastName: 'text',
  emailAddress: 'text',
  jobTitle: 'text',
  location: 'text',
  companyName: 'text',
  companyLocation: 'text',
  companyIndustry: 'text'
});

module.exports = mongoose.model('Form', formSchema);
