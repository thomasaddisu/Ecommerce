import { User } from './User.js';
import { Product } from './Product.js';
import { DeliveryOption } from './DeliveryOption.js';
import { CartItem } from './CartItem.js';
import { Order } from './Order.js';

let initialized = false;

export function initAssociations() {
  if (initialized) {
    return;
  }

  User.hasMany(CartItem, { foreignKey: 'userId', onDelete: 'CASCADE' });
  CartItem.belongsTo(User, { foreignKey: 'userId' });

  Product.hasMany(CartItem, { foreignKey: 'productId' });
  CartItem.belongsTo(Product, { foreignKey: 'productId' });

  DeliveryOption.hasMany(CartItem, { foreignKey: 'deliveryOptionId' });
  CartItem.belongsTo(DeliveryOption, { foreignKey: 'deliveryOptionId' });

  User.hasMany(Order, { foreignKey: 'userId', onDelete: 'CASCADE' });
  Order.belongsTo(User, { foreignKey: 'userId' });

  initialized = true;
}

export { User, Product, DeliveryOption, CartItem, Order };

