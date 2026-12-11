import { DataTypes } from 'sequelize';

export const name = '001_initial_schema';

async function tableExists(queryInterface, tableName) {
  const tables = await queryInterface.showAllTables();
  const normalized = tables.map((t) => (typeof t === 'string' ? t : t.tableName).toLowerCase());
  return normalized.includes(tableName.toLowerCase());
}

export async function up(queryInterface) {
  if (!(await tableExists(queryInterface, 'Products'))) {
    await queryInterface.createTable('Products', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      image: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      rating: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      priceCents: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      keywords: {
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

  if (!(await tableExists(queryInterface, 'DeliveryOptions'))) {
    await queryInterface.createTable('DeliveryOptions', {
      id: {
        type: DataTypes.STRING,
        primaryKey: true,
      },
      deliveryDays: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      priceCents: {
        type: DataTypes.INTEGER,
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

  if (!(await tableExists(queryInterface, 'CartItems'))) {
    await queryInterface.createTable('CartItems', {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      productId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
          model: 'Products',
          key: 'id',
        },
      },
      quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      deliveryOptionId: {
        type: DataTypes.STRING,
        allowNull: false,
        references: {
          model: 'DeliveryOptions',
          key: 'id',
        },
      },
      createdAt: {
        type: DataTypes.DATE(3),
      },
      updatedAt: {
        type: DataTypes.DATE(3),
      },
    });
  }

  if (!(await tableExists(queryInterface, 'Orders'))) {
    await queryInterface.createTable('Orders', {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      orderTimeMs: {
        type: DataTypes.BIGINT,
        allowNull: false,
      },
      totalCostCents: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      products: {
        type: DataTypes.JSON,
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
}

