const { promisify } = require('node:util');
const { randomBytes, scrypt: scryptCallback, timingSafeEqual } = require('node:crypto');
const mongoose = require('mongoose');
<<<<<<< HEAD
=======
const roles = require('../constants/roles');
>>>>>>> feat/GA-18

const scrypt = promisify(scryptCallback);

const pointSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (coordinates) =>
          coordinates.length === 2 &&
          coordinates[0] >= -180 &&
          coordinates[0] <= 180 &&
          coordinates[1] >= -90 &&
          coordinates[1] <= 90,
        message: 'A GeoJSON Point requires valid longitude and latitude coordinates'
      }
    }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false
    },
    role: {
      type: String,
<<<<<<< HEAD
      enum: ['user', 'technician', 'admin'],
=======
      enum: roles,
>>>>>>> feat/GA-18
      default: 'user',
      required: true
    },
    isAvailable: {
      type: Boolean,
      default: false
    },
    location: {
      type: pointSchema,
      default: undefined
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_document, value) => {
        delete value.password;
        return value;
      }
    }
  }
);

userSchema.index({ location: '2dsphere' });

userSchema.pre('save', async function hashModifiedPassword() {
  if (!this.isModified('password')) {
    return;
  }

  const salt = randomBytes(16).toString('hex');
  const hash = await scrypt(this.password, salt, 64);
  this.password = `scrypt$${salt}$${hash.toString('hex')}`;
});

userSchema.methods.comparePassword = async function comparePassword(password) {
  const [algorithm, salt, storedHash] = this.password.split('$');
  if (algorithm !== 'scrypt' || !salt || !storedHash) {
    return false;
  }

  const hash = await scrypt(password, salt, 64);
  const expectedHash = Buffer.from(storedHash, 'hex');
  return expectedHash.length === hash.length && timingSafeEqual(expectedHash, hash);
};

module.exports = mongoose.model('User', userSchema);
