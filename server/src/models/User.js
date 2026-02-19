const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, trim: true },
  password: { type: String, required: true, minlength: 6 },
  role: {
    type: String,
    required: true,
    enum: ['admin', 'ops_lead', 'hub_supervisor', 'dispatcher', 'quality_manager', 'finance_admin'],
    default: 'hub_supervisor'
  },
  hubAccess: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Hub' }],
  avatar: String,
  isActive: { type: Boolean, default: true },
  lastLogin: Date,
  preferences: {
    darkMode: { type: Boolean, default: false },
    defaultView: { type: String, default: 'overview' },
    savedFilters: [{ name: String, config: mongoose.Schema.Types.Mixed }]
  }
}, {
  timestamps: true
});

userSchema.index({ email: 1 });
userSchema.index({ role: 1 });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
