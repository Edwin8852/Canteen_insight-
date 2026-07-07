import User from '../modules/auth/auth.model.js';
import Category from '../modules/category/category.model.js';
import Product from '../modules/product/product.model.js';
import InventoryTransaction from '../modules/inventory/inventory.model.js';
import Production from '../modules/production/production.model.js';
import Combo from '../modules/combo/combo.model.js';
import ComboProduct from '../modules/combo/comboProduct.model.js';
import Token from '../modules/token/token.model.js';
import Order from '../modules/order/order.model.js';
import OrderItem from '../modules/order/orderItem.model.js';
import Payment from '../modules/payment/payment.model.js';
import Notification from '../modules/notification/notification.model.js';
import Chef from '../modules/chef/chef.model.js';
import Customer from '../modules/customer/customer.model.js';
import Cart from '../modules/cart/cart.model.js';
import CartItem from '../modules/cart/cartItem.model.js';
import KitchenAlert from '../modules/kitchen/kitchenAlert.model.js';

const initModels = (sequelize) => {
  // TODO: Import models here and initialize them
  // Auth models are initialized when they are imported

  User.hasOne(Chef, { foreignKey: 'userId', as: 'chefProfile' });
  Chef.belongsTo(User, { foreignKey: 'userId', as: 'user' });

  User.hasOne(Customer, { foreignKey: 'userId', as: 'customerProfile' });
  Customer.belongsTo(User, { foreignKey: 'userId', as: 'user' });

  // Cart Associations
  Customer.hasOne(Cart, { foreignKey: 'customerId', as: 'cart' });
  Cart.belongsTo(Customer, { foreignKey: 'customerId', as: 'customer' });

  Cart.hasMany(CartItem, { foreignKey: 'cartId', as: 'items' });
  CartItem.belongsTo(Cart, { foreignKey: 'cartId', as: 'cart' });

  Product.hasMany(CartItem, { foreignKey: 'productId', as: 'cartItems' });
  CartItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

  Combo.hasMany(CartItem, { foreignKey: 'comboId', as: 'comboCartItems' });
  CartItem.belongsTo(Combo, { foreignKey: 'comboId', as: 'combo' });

  // TODO: Define associations here
  User.hasMany(Category, { foreignKey: 'createdBy', as: 'createdCategories' });
  Category.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

  User.hasMany(Category, { foreignKey: 'updatedBy', as: 'updatedCategories' });
  Category.belongsTo(User, { foreignKey: 'updatedBy', as: 'updater' });

  Category.hasMany(Product, { foreignKey: 'categoryId', as: 'products' });
  Product.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

  User.hasMany(Product, { foreignKey: 'createdBy', as: 'createdProducts' });
  Product.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

  User.hasMany(Product, { foreignKey: 'updatedBy', as: 'updatedProducts' });
  Product.belongsTo(User, { foreignKey: 'updatedBy', as: 'productUpdater' });

  Product.hasMany(InventoryTransaction, { foreignKey: 'productId', as: 'inventoryHistory' });
  InventoryTransaction.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

  User.hasMany(InventoryTransaction, { foreignKey: 'updatedBy', as: 'inventoryUpdates' });
  InventoryTransaction.belongsTo(User, { foreignKey: 'updatedBy', as: 'updater' });

  Product.hasMany(Production, { foreignKey: 'productId', as: 'productions' });
  Production.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

  User.hasMany(Production, { foreignKey: 'createdBy', as: 'createdProductions' });
  Production.belongsTo(User, { foreignKey: 'createdBy', as: 'productionCreator' });

  User.hasMany(Production, { foreignKey: 'updatedBy', as: 'updatedProductions' });
  Production.belongsTo(User, { foreignKey: 'updatedBy', as: 'productionUpdater' });

  // Many-to-Many Combo and Product
  Combo.belongsToMany(Product, { through: ComboProduct, foreignKey: 'comboId', as: 'products' });
  Product.belongsToMany(Combo, { through: ComboProduct, foreignKey: 'productId', as: 'combos' });

  // Combo and Category
  Category.hasMany(Combo, { foreignKey: 'categoryId', as: 'combos' });
  Combo.belongsTo(Category, { foreignKey: 'categoryId', as: 'category' });

  User.hasMany(Combo, { foreignKey: 'createdBy', as: 'createdCombos' });
  Combo.belongsTo(User, { foreignKey: 'createdBy', as: 'comboCreator' });

  User.hasMany(Combo, { foreignKey: 'updatedBy', as: 'updatedCombos' });
  Combo.belongsTo(User, { foreignKey: 'updatedBy', as: 'comboUpdater' });

  // Order Associations
  User.hasMany(Order, { foreignKey: 'createdBy', as: 'orders' });
  Order.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });

  Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
  OrderItem.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

  Product.hasMany(OrderItem, { foreignKey: 'productId', as: 'orderItems' });
  OrderItem.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

  Combo.hasMany(OrderItem, { foreignKey: 'comboId', as: 'comboOrderItems' });
  OrderItem.belongsTo(Combo, { foreignKey: 'comboId', as: 'combo' });

  // Token and Order Association
  Order.hasOne(Token, { foreignKey: 'orderId', as: 'token' });
  Token.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

  // Payment Associations
  Order.hasOne(Payment, { foreignKey: 'orderId', as: 'payment' });
  Payment.belongsTo(Order, { foreignKey: 'orderId', as: 'order' });

  User.hasMany(Payment, { foreignKey: 'processedBy', as: 'processedPayments' });
  Payment.belongsTo(User, { foreignKey: 'processedBy', as: 'paymentProcessor' });

  // Kitchen Alert Associations
  Product.hasMany(KitchenAlert, { foreignKey: 'productId', as: 'kitchenAlerts' });
  KitchenAlert.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

  Chef.hasMany(KitchenAlert, { foreignKey: 'chefId', as: 'kitchenAlerts' });
  KitchenAlert.belongsTo(Chef, { foreignKey: 'chefId', as: 'chef' });

  return {
    User,
    Category,
    Product,
    InventoryTransaction,
    Production,
    Combo,
    ComboProduct,
    Token,
    Order,
    OrderItem,
    Payment,
    Notification,
    Chef,
    Customer,
    Cart,
    CartItem,
    KitchenAlert
  };
};

export default initModels;
