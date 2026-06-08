import Joi from 'joi';

export const authValidators = {
  register: Joi.object({
    name: Joi.string().required().messages({
      'any.required': 'Name is required'
    }),
    email: Joi.string().email().required().messages({
      'any.required': 'Email is required',
      'string.email': 'Please provide a valid email address'
    }),
    password: Joi.string().min(6).required().messages({
      'any.required': 'Password is required',
      'string.min': 'Password must be at least 6 characters long'
    }),
    // Farm Details for main farmer registration
    farmName: Joi.string().required().messages({
      'any.required': 'Farm name is required'
    }),
    ownerName: Joi.string().required().messages({
      'any.required': 'Owner name is required'
    }),
    phone: Joi.string().required().messages({
      'any.required': 'Farm phone number is required'
    }),
    village: Joi.string().allow('').optional(),
    district: Joi.string().allow('').optional(),
    state: Joi.string().allow('').optional(),
    acresOwned: Joi.number().min(0).optional(),
    subscriptionPlan: Joi.string().valid('basic', 'premium', 'enterprise').optional()
  }),

  registerEmployee: Joi.object({
    name: Joi.string().required().messages({
      'any.required': 'Name is required'
    }),
    email: Joi.string().email().required().messages({
      'any.required': 'Email is required',
      'string.email': 'Please provide a valid email address'
    }),
    password: Joi.string().min(6).required().messages({
      'any.required': 'Password is required',
      'string.min': 'Password must be at least 6 characters long'
    }),
    role: Joi.string().valid('EMPLOYEE').default('EMPLOYEE')
  }),

  login: Joi.object({
    email: Joi.string().email().required().messages({
      'any.required': 'Email is required',
      'string.email': 'Please provide a valid email address'
    }),
    password: Joi.string().required().messages({
      'any.required': 'Password is required'
    })
  }),

  forgotPassword: Joi.object({
    email: Joi.string().email().required().messages({
      'any.required': 'Email is required',
      'string.email': 'Please provide a valid email address'
    })
  }),

  resetPassword: Joi.object({
    password: Joi.string().min(6).required().messages({
      'any.required': 'Password is required',
      'string.min': 'Password must be at least 6 characters long'
    })
  }),

  updatePassword: Joi.object({
    currentPassword: Joi.string().required().messages({
      'any.required': 'Current password is required'
    }),
    newPassword: Joi.string().min(6).required().messages({
      'any.required': 'New password is required',
      'string.min': 'New password must be at least 6 characters long'
    })
  })
};

export const customerValidators = {
  createOrUpdate: Joi.object({
    name: Joi.string().trim().required().messages({
      'any.required': 'Customer name is required'
    }),
    phone: Joi.string().trim().required().messages({
      'any.required': 'Phone number is required'
    }),
    village: Joi.string().trim().allow('').optional(),
    address: Joi.string().trim().allow('').optional(),
    notes: Joi.string().trim().allow('').optional()
  })
};

export const serviceValidators = {
  createOrUpdate: Joi.object({
    equipmentName: Joi.string().trim().required().messages({
      'any.required': 'Equipment name is required'
    }),
    category: Joi.string().trim().required().messages({
      'any.required': 'Category is required'
    }),
    defaultRate: Joi.number().min(0).required().messages({
      'any.required': 'Default rate is required',
      'number.min': 'Default rate cannot be negative'
    }),
    billingType: Joi.string().valid('Per Hour', 'Per Acre', 'Per Trip', 'Fixed').required().messages({
      'any.required': 'Billing type is required'
    }),
    status: Joi.string().valid('available', 'rented', 'maintenance').optional()
  })
};

export const bookingValidators = {
  create: Joi.object({
    customerId: Joi.string().allow('').optional(),
    // Inline customer details
    inlineCustomer: Joi.object({
      name: Joi.string().trim().required().messages({
        'any.required': 'Inline Customer name is required'
      }),
      phone: Joi.string().trim().required().messages({
        'any.required': 'Inline Phone number is required'
      }),
      village: Joi.string().trim().allow('').optional(),
      address: Joi.string().trim().allow('').optional()
    }).optional(),
    equipmentIds: Joi.array().items(Joi.string()).min(1).required().messages({
      'any.required': 'At least one equipment is required'
    }),
    workDate: Joi.date().required().messages({
      'any.required': 'Work date is required'
    }),
    hours: Joi.number().min(0).optional(),
    acres: Joi.number().min(0).optional(),
    trips: Joi.number().min(0).optional(),
    rate: Joi.number().min(0).required().messages({
      'any.required': 'Rate is required'
    }),
    totalAmount: Joi.number().min(0).required().messages({
      'any.required': 'Total amount is required'
    }),
    notes: Joi.string().trim().allow('').optional(),
    status: Joi.string().valid('Pending', 'In Progress', 'Completed', 'Cancelled').optional()
  }),

  updateStatus: Joi.object({
    status: Joi.string().valid('Pending', 'In Progress', 'Completed', 'Cancelled').required()
  })
};

export const paymentValidators = {
  create: Joi.object({
    customerId: Joi.string().required().messages({
      'any.required': 'Customer reference is required'
    }),
    amount: Joi.number().min(0.01).required().messages({
      'any.required': 'Payment amount is required',
      'number.min': 'Payment amount must be positive'
    }),
    paymentDate: Joi.date().optional(),
    paymentMethod: Joi.string().valid('Cash', 'UPI', 'Bank Transfer', 'Other').required().messages({
      'any.required': 'Payment method is required'
    }),
    notes: Joi.string().trim().allow('').optional()
  })
};

export const inventoryValidators = {
  createOrUpdate: Joi.object({
    itemName: Joi.string().trim().required().messages({
      'any.required': 'Item name is required'
    }),
    category: Joi.string().valid('Seeds', 'Fertilizers', 'Pesticides', 'Spare Parts').required().messages({
      'any.required': 'Category is required'
    }),
    stockQuantity: Joi.number().min(0).required().messages({
      'any.required': 'Stock quantity is required'
    }),
    unit: Joi.string().trim().required().messages({
      'any.required': 'Stock unit is required'
    }),
    lowStockThreshold: Joi.number().min(0).optional(),
    notes: Joi.string().trim().allow('').optional()
  })
};

export const loanValidators = {
  create: Joi.object({
    customerId: Joi.string().required().messages({
      'any.required': 'Customer reference is required'
    }),
    principalAmount: Joi.number().min(1).required().messages({
      'any.required': 'Principal amount is required',
      'number.min': 'Principal amount must be at least 1'
    }),
    interestType: Joi.string().valid('Percentage', 'Flat').default('Percentage').optional(),
    interestRate: Joi.number().min(0).when('interestType', {
      is: 'Flat',
      then: Joi.optional(),
      otherwise: Joi.required()
    }).messages({
      'any.required': 'Interest rate is required',
      'number.min': 'Interest rate cannot be negative'
    }),
    flatInterestAmount: Joi.number().min(0).when('interestType', {
      is: 'Flat',
      then: Joi.required(),
      otherwise: Joi.optional()
    }).messages({
      'any.required': 'Flat interest amount is required',
      'number.min': 'Flat interest amount cannot be negative'
    }),
    startDate: Joi.date().required().messages({
      'any.required': 'Start date is required'
    }),
    dueDate: Joi.date().required().messages({
      'any.required': 'Due date is required'
    }),
    notes: Joi.string().trim().allow('').optional()
  }),

  update: Joi.object({
    principalAmount: Joi.number().min(1).optional(),
    interestType: Joi.string().valid('Percentage', 'Flat').optional(),
    interestRate: Joi.number().min(0).optional(),
    flatInterestAmount: Joi.number().min(0).optional(),
    startDate: Joi.date().optional(),
    dueDate: Joi.date().optional(),
    status: Joi.string().valid('active', 'paid', 'overdue').optional(),
    notes: Joi.string().trim().allow('').optional()
  }),

  addPayment: Joi.object({
    amount: Joi.number().min(0.01).required().messages({
      'any.required': 'Payment amount is required',
      'number.min': 'Payment must be greater than zero'
    }),
    date: Joi.date().optional(),
    transactionId: Joi.string().trim().allow('').optional(),
    notes: Joi.string().trim().allow('').optional()
  })
};

export const cropTradeValidators = {
  trade: Joi.object({
    customerId: Joi.string().allow(null).optional(),
    type: Joi.string().valid('purchase', 'sale').required().messages({
      'any.required': 'Trade type is required'
    }),
    cropName: Joi.string().valid('Cotton', 'Chilli', 'Maize', 'Paddy', 'Groundnut', 'Turmeric').required().messages({
      'any.required': 'Crop name is required'
    }),
    quantity: Joi.number().min(0.01).required().messages({
      'any.required': 'Quantity is required'
    }),
    pricePerUnit: Joi.number().min(0.01).required().messages({
      'any.required': 'Price per unit is required'
    }),
    dealerName: Joi.string().trim().required().messages({
      'any.required': 'Dealer name is required'
    }),
    dealerContact: Joi.string().trim().allow('').optional(),
    date: Joi.date().optional(),
    notes: Joi.string().trim().allow('').optional()
  })
};
