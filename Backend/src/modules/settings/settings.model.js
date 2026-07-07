import { DataTypes } from 'sequelize';
import { sequelize } from '../../config/db.js';

const SystemSettings = sequelize.define('SystemSettings', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  canteenName: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'Canteen Insight',
  },
  ownerName: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  gstNumber: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  logo: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  businessSettings: {
    type: DataTypes.JSONB,
    defaultValue: {
      currency: 'INR',
      taxPercentage: 0,
      serviceChargePercentage: 0,
      defaultOrderStatus: 'Waiting',
      kitchenAutoRefresh: 30
    }
  },
  receiptSettings: {
    type: DataTypes.JSONB,
    defaultValue: {
      header: '',
      footer: 'Thank You!',
      showLogo: true,
      showGST: true,
      showQR: false,
      paperWidth: '80mm'
    }
  },
  tokenSettings: {
    type: DataTypes.JSONB,
    defaultValue: {
      startNumber: 1,
      autoResetDaily: true,
      prefix: 'T-',
      maxActiveTokens: 100,
      soundEnabled: true,
      announcementEnabled: false
    }
  },
  notificationSettings: {
    type: DataTypes.JSONB,
    defaultValue: {
      email: true,
      sms: false,
      browser: true,
      lowStock: true,
      paymentAlerts: true,
      orderAlerts: true
    }
  },
  securitySettings: {
    type: DataTypes.JSONB,
    defaultValue: {
      minPasswordLength: 8,
      sessionTimeout: 120,
      rememberLogin: true,
      strongPassword: false,
      twoFactor: false
    }
  },
  theme: {
    type: DataTypes.JSONB,
    defaultValue: {
      mode: 'Light',
      primaryColor: '#F15A37',
      fontSize: 'Medium'
    }
  }
}, {
  timestamps: true,
  tableName: 'system_settings'
});

export default SystemSettings;
