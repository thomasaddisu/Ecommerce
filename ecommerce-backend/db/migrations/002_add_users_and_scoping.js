import { DataTypes } from 'sequelize';

export const name = '002_add_users_and_scoping';

async function tableExists(queryInterface, tableName) {
  const tables = await queryInterface.showAllTables();
  const normalized = tables.map((t) => (typeof t === 'string' ? t : t.tableName).toLowerCase());
  return normalized.includes(tableName.toLowerCase());
}

export async function up(queryInterface) {
  if (!(await tableExists(queryInterface, 'Users'))) {
    await queryInterface.createTable('Users', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      passwordHash: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      createdAt: {
        type: DataTypes.DATE(3),
      },
      updatedAt: {
        type: DataTypes.DATE(3),
      },
    });
  }

  const cartColumns = await queryInterface.describeTable('CartItems');
  if (!cartColumns.userId) {
    // Clear any legacy unowned rows before enforcing NOT NULL userId.
    await queryInterface.bulkDelete('CartItems', null, {});
    await queryInterface.addColumn('CartItems', 'userId', {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    });
  }

  const cartIndexes = await queryInterface.showIndex('CartItems');
  const hasUserProductIndex = cartIndexes.some(
    (idx) => idx.name === 'cart_items_user_id_product_id' || (
      idx.unique &&
      idx.fields?.map((f) => f.attribute).join(',') === 'userId,productId'
    )
  );
  if (!hasUserProductIndex) {
    await queryInterface.addIndex('CartItems', ['userId', 'productId'], {
      unique: true,
      name: 'cart_items_user_id_product_id',
    });
  }

  const orderColumns = await queryInterface.describeTable('Orders');
  if (!orderColumns.userId) {
    await queryInterface.bulkDelete('Orders', null, {});
    await queryInterface.addColumn('Orders', 'userId', {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    });
  }
}

