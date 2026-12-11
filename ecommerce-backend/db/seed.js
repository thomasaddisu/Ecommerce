import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';
import { sequelize, saveDatabaseToFile } from '../models/index.js';
import { Product } from '../models/Product.js';
import { DeliveryOption } from '../models/DeliveryOption.js';
import { defaultProducts } from '../defaultData/defaultProducts.js';
import { defaultDeliveryOptions } from '../defaultData/defaultDeliveryOptions.js';

export async function seedDefaults() {
  const timestamp = Date.now();

  const existingProducts = await Product.count();
  if (existingProducts === 0) {
    const productsWithTimestamps = defaultProducts.map((product, index) => ({
      ...product,
      createdAt: new Date(timestamp + index),
      updatedAt: new Date(timestamp + index),
    }));
    await Product.bulkCreate(productsWithTimestamps, { ignoreDuplicates: true });
    if (process.env.NODE_ENV !== 'test') {
      console.log(`Seeded ${productsWithTimestamps.length} products.`);
    }
  }

  const existingDeliveryOptions = await DeliveryOption.count();
  if (existingDeliveryOptions === 0) {
    const deliveryOptionsWithTimestamps = defaultDeliveryOptions.map((option, index) => ({
      ...option,
      createdAt: new Date(timestamp + index),
      updatedAt: new Date(timestamp + index),
    }));
    await DeliveryOption.bulkCreate(deliveryOptionsWithTimestamps, { ignoreDuplicates: true });
    if (process.env.NODE_ENV !== 'test') {
      console.log(`Seeded ${deliveryOptionsWithTimestamps.length} delivery options.`);
    }
  }

  await saveDatabaseToFile();
}

const isDirectRun = process.argv[1] && path.resolve(fileURLToPath(import.meta.url)) === path.resolve(process.argv[1]);
if (isDirectRun) {
  seedDefaults()
    .then(async () => {
      await sequelize.close();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('Seeding failed:', err);
      await sequelize.close();
      process.exit(1);
    });
}
