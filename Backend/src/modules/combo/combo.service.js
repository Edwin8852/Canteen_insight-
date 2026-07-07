import Combo from './combo.model.js';
import ComboProduct from './comboProduct.model.js';
import Product from '../product/product.model.js';
import Category from '../category/category.model.js';
import { sequelize } from '../../config/db.js';
import { AppError } from '../../shared/middlewares/error.middleware.js';

class ComboService {
  async createCombo(data, userId) {
    const transaction = await sequelize.transaction();
    try {
      const existingCombo = await Combo.findOne({ where: { comboName: data.comboName } });
      if (existingCombo) {
        throw new AppError('Combo with this name already exists', 400);
      }

      // Verify all products exist
      const products = await Product.findAll({ where: { id: data.productIds } });
      if (products.length !== data.productIds.length) {
        throw new AppError('One or more products do not exist', 404);
      }

      // Create Combo
      const combo = await Combo.create({
        comboName: data.comboName,
        description: data.description,
        categoryId: data.categoryId,
        price: data.price,
        originalPrice: data.originalPrice,
        discount: data.discount,
        image: data.image,
        availableQuantity: data.availableQuantity,
        preparationTime: data.preparationTime,
        status: data.status,
        createdBy: userId,
        updatedBy: userId
      }, { transaction });

      // Create Many-to-Many links
      const comboProductsData = data.productIds.map(productId => ({
        comboId: combo.id,
        productId
      }));

      await ComboProduct.bulkCreate(comboProductsData, { transaction });

      await transaction.commit();
      
      // Fetch the full combo with its products
      return this.getComboById(combo.id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async getAllCombos() {
    return await Combo.findAll({
      include: [
        {
          model: Product,
          as: 'products',
          through: { attributes: [] }, // don't include junction table fields
          attributes: ['id', 'productName', 'sellingPrice', 'image']
        },
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'categoryName']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  async getComboById(id) {
    const combo = await Combo.findByPk(id, {
      include: [
        {
          model: Product,
          as: 'products',
          through: { attributes: [] },
          attributes: ['id', 'productName', 'sellingPrice', 'image']
        },
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'categoryName']
        }
      ]
    });

    if (!combo) {
      throw new AppError('Combo not found', 404);
    }
    return combo;
  }

  async updateCombo(id, data, userId) {
    const transaction = await sequelize.transaction();
    try {
      const combo = await Combo.findByPk(id, { transaction });
      if (!combo) {
        throw new AppError('Combo not found', 404);
      }

      if (data.comboName && data.comboName !== combo.comboName) {
        const existingCombo = await Combo.findOne({ where: { comboName: data.comboName } });
        if (existingCombo) {
          throw new AppError('Combo with this name already exists', 400);
        }
      }

      await combo.update({
        ...data,
        updatedBy: userId
      }, { transaction });

      if (data.productIds) {
        // Verify products
        const products = await Product.findAll({ where: { id: data.productIds } });
        if (products.length !== data.productIds.length) {
          throw new AppError('One or more products do not exist', 404);
        }

        // Delete old links
        await ComboProduct.destroy({ where: { comboId: id }, transaction });

        // Create new links
        const comboProductsData = data.productIds.map(productId => ({
          comboId: id,
          productId
        }));
        await ComboProduct.bulkCreate(comboProductsData, { transaction });
      }

      await transaction.commit();
      return this.getComboById(id);
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async deleteCombo(id) {
    const transaction = await sequelize.transaction();
    try {
      const combo = await Combo.findByPk(id, { transaction });
      if (!combo) {
        throw new AppError('Combo not found', 404);
      }

      await ComboProduct.destroy({ where: { comboId: id }, transaction });
      await combo.destroy({ transaction });

      await transaction.commit();
      return true;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
}

export default new ComboService();
